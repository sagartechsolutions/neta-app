// Checks the scheme finder (shared/library/finder.ts) against requests the way people really type them.
// Run with: npm run check:finder   (add --forms to list keyword forms shared by several work types, -v to print every case)
//
// The funds below are a TEST FIXTURE: realistic in shape, but not the real list and never shipped with the app.
import { T, type AreaType, type Community, type FundKind, type FundScheme, type L3, type Level } from '../shared/library/types';
import { WORK_TYPES } from '../shared/library/workTypes';
import { FUND_SCHEMES } from '../shared/library/fundSchemes';
import { SCHEMES, SCHEME_CATS } from '../shared/library/citizenSchemes';
import { findSchemes, fundShareText, sharedForms, understand, type FinderInput, type FinderResult } from '../shared/library/finder';

// ---------------------------------------------------------------------------------------------------------------------
// Fixture: 33 funds and schemes
// ---------------------------------------------------------------------------------------------------------------------

type FxOpt = { short?: L3; area?: AreaType[]; community?: Community[]; own?: Level[]; scope?: 'central' | 'maharashtra'; notFor?: L3; limit?: L3; dept?: L3; rec?: L3; ok?: L3 };

const STEPS: L3[] = [
  T('Write the work, the place and a rough cost on the letterhead.', 'कामाचे नाव, ठिकाण आणि अंदाजे खर्च लेटरहेडवर लिहा.', 'काम का नाम, जगह और अनुमानित खर्च लेटरहेड पर लिखें.'),
  T('Give the letter to the office that handles this fund.', 'पत्र या निधीचे काम पाहणाऱ्या कार्यालयात द्या.', 'पत्र इस निधि का काम देखने वाले कार्यालय में दें.'),
  T('The engineer visits the place and makes the estimate.', 'अभियंता जागा पाहून अंदाजपत्रक तयार करतात.', 'इंजीनियर जगह देखकर अनुमान पत्रक बनाते हैं.'),
  T('After approval the work order is given and the work starts.', 'मंजुरीनंतर कार्यादेश दिला जातो आणि काम सुरू होते.', 'मंजूरी के बाद कार्यादेश दिया जाता है और काम शुरू होता है.'),
];
const PAPERS: L3[] = [
  T('Recommendation letter', 'शिफारस पत्र', 'सिफारिश पत्र'),
  T('Resolution of the Gram Sabha or the general body', 'ग्रामसभा किंवा सर्वसाधारण सभेचा ठराव', 'ग्राम सभा या आम सभा का प्रस्ताव'),
  T('Paper showing the land is public (7/12 or property card)', 'जागा सार्वजनिक असल्याचा कागद (७/१२ किंवा मिळकत पत्रिका)', 'जगह सार्वजनिक होने का कागज़ (7/12 या प्रॉपर्टी कार्ड)'),
  T('Estimate and photos of the place', 'अंदाजपत्रक आणि जागेचे फोटो', 'अनुमान पत्रक और जगह के फोटो'),
];
const COLLECTOR = T('District Collector', 'जिल्हाधिकारी', 'जिलाधिकारी');
const DPC = T('District Planning Committee', 'जिल्हा नियोजन समिती', 'जिला नियोजन समिति');
const RDD = T('Rural Development Department', 'ग्रामविकास विभाग', 'ग्राम विकास विभाग');
const UDD = T('Urban Development Department', 'नगरविकास विभाग', 'नगर विकास विभाग');
const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');

const fx = (id: string, kind: FundKind, name: L3, works: string, about: L3, o: FxOpt = {}): FundScheme => ({
  id: 'fx_' + id, name, short: o.short, kind, scope: o.scope ?? 'maharashtra', department: o.dept ?? PLAN,
  area: o.area ?? ['rural', 'urban'], community: o.community, works: works.trim().split(/\s+/), about, notFor: o.notFor,
  ownFundOf: o.own ?? [], whoRecommends: o.rec ?? T('The local body or the people\'s representative', 'स्थानिक स्वराज्य संस्था किंवा लोकप्रतिनिधी', 'स्थानीय निकाय या जनप्रतिनिधि'),
  sanctionedBy: o.ok ?? COLLECTOR, limit: o.limit, steps: STEPS, papers: PAPERS,
  sourceUrl: 'https://example.org/test-fixture/' + id, sourceNote: 'Test fixture: not an official source', checkedOn: '2026-01-15',
});

export const FIXTURE_FUNDS: FundScheme[] = [
  fx('mla_lad', 'own_fund', T('MLA Local Area Development Programme', 'आमदार स्थानिक विकास कार्यक्रम', 'विधायक स्थानीय विकास कार्यक्रम'),
    'internal_road approach_road bridge_culvert footpath drinking_water water_tank borewell_handpump water_purifier drainage public_toilet street_light solar_project community_hall crematorium compound_wall bus_shelter market_shed school_building school_facilities anganwadi library_study health_centre ambulance_equipment playground gym garden_park cctv',
    T('Small public works in the constituency on the MLA\'s recommendation.', 'आमदारांच्या शिफारशीवर मतदारसंघातील लहान सार्वजनिक कामे.', 'विधायक की सिफारिश पर निर्वाचन क्षेत्र के छोटे सार्वजनिक काम.'),
    { short: T('MLA fund', 'आमदार निधी', 'विधायक निधि'), own: ['mla', 'mlc'], rec: T('The MLA or MLC, by letter to the Collector', 'आमदार, जिल्हाधिकाऱ्यांना पत्र देऊन', 'विधायक, जिलाधिकारी को पत्र देकर'),
      notFor: T('Works on private land, religious buildings, running costs.', 'खासगी जागेवरील कामे, धार्मिक इमारती, चालू खर्च.', 'निजी ज़मीन के काम, धार्मिक भवन, चालू खर्च.'),
      limit: T('A fixed amount for each constituency every year.', 'प्रत्येक मतदारसंघाला दरवर्षी ठरावीक रक्कम.', 'हर निर्वाचन क्षेत्र को हर साल तय राशि.') }),
  fx('mplads', 'own_fund', T('Member of Parliament Local Area Development Scheme', 'खासदार स्थानिक क्षेत्र विकास योजना', 'सांसद स्थानीय क्षेत्र विकास योजना'),
    'internal_road approach_road bridge_culvert drinking_water water_tank borewell_handpump drainage public_toilet street_light solar_project community_hall crematorium bus_shelter school_building school_facilities library_study health_centre ambulance_equipment playground gym irrigation_canal bandhara',
    T('Durable public assets on the MP\'s recommendation.', 'खासदारांच्या शिफारशीवर टिकाऊ सार्वजनिक कामे.', 'सांसद की सिफारिश पर टिकाऊ सार्वजनिक काम.'),
    { short: T('MPLADS', 'खासदार निधी', 'सांसद निधि'), scope: 'central', own: ['mp'], rec: T('The MP, on the scheme portal', 'खासदार, योजनेच्या पोर्टलवरून', 'सांसद, योजना के पोर्टल से'), dept: T('Ministry of Statistics and Programme Implementation', 'सांख्यिकी व कार्यक्रम अंमलबजावणी मंत्रालय', 'सांख्यिकी और कार्यक्रम कार्यान्वयन मंत्रालय') }),
  fx('dpdc_general', 'district_plan', T('District Annual Plan (General)', 'जिल्हा वार्षिक योजना (सर्वसाधारण)', 'जिला वार्षिक योजना (सामान्य)'),
    'internal_road approach_road bridge_culvert drinking_water school_building anganwadi health_centre veterinary electric_supply bandhara irrigation_canal playground tourism pilgrimage library_study fire_disaster solar_project',
    T('District plan money given through the departments for local needs.', 'स्थानिक गरजांसाठी विभागांमार्फत दिला जाणारा जिल्हा नियोजनाचा निधी.', 'स्थानीय ज़रूरतों के लिए विभागों के माध्यम से दी जाने वाली जिला योजना की राशि.'),
    { short: T('DPDC', 'जिल्हा नियोजन', 'जिला नियोजन'), ok: DPC }),
  fx('dpdc_scp', 'district_plan', T('District Annual Plan (Scheduled Caste Component)', 'जिल्हा वार्षिक योजना (अनुसूचित जाती उपयोजना)', 'जिला वार्षिक योजना (अनुसूचित जाति उपयोजना)'),
    'sc_vasti_amenities internal_road drinking_water drainage street_light community_hall public_toilet',
    T('District plan money kept for Scheduled Caste localities.', 'अनुसूचित जाती वस्त्यांसाठी राखीव जिल्हा नियोजनाचा निधी.', 'अनुसूचित जाति बस्तियों के लिए रखी गई जिला योजना की राशि.'),
    { community: ['sc'], ok: DPC, dept: T('Social Justice Department', 'सामाजिक न्याय विभाग', 'सामाजिक न्याय विभाग') }),
  fx('dpdc_tsp', 'district_plan', T('District Annual Plan (Tribal Component)', 'जिल्हा वार्षिक योजना (आदिवासी उपयोजना)', 'जिला वार्षिक योजना (आदिवासी उपयोजना)'),
    'tribal_amenities internal_road approach_road drinking_water school_building health_centre community_hall electric_supply',
    T('District plan money kept for tribal areas.', 'आदिवासी भागासाठी राखीव जिल्हा नियोजनाचा निधी.', 'आदिवासी क्षेत्र के लिए रखी गई जिला योजना की राशि.'),
    { community: ['st'], ok: DPC, dept: T('Tribal Development Department', 'आदिवासी विकास विभाग', 'आदिवासी विकास विभाग') }),
  fx('2515', 'state_scheme', T('Basic amenities in villages on the suggestion of people\'s representatives (head 2515)', 'लोकप्रतिनिधींनी सुचविलेल्या गावांतर्गत मूलभूत सुविधा (लेखाशीर्ष २५१५)', 'जनप्रतिनिधियों के सुझाव पर गाँवों में बुनियादी सुविधाएँ (लेखाशीर्ष 2515)'),
    'internal_road approach_road drainage community_hall crematorium compound_wall gp_office street_light bus_shelter playground market_shed drinking_water',
    T('State money for small village works suggested by MLAs and other representatives.', 'आमदार व इतर लोकप्रतिनिधींनी सुचविलेल्या गावातील लहान कामांसाठी राज्याचा निधी.', 'विधायक और अन्य जनप्रतिनिधियों के सुझाए गाँव के छोटे कामों के लिए राज्य की राशि.'),
    { short: T('2515', '२५१५', '2515'), area: ['rural'], dept: RDD, ok: RDD }),
  fx('15fc', 'local_body_fund', T('15th Finance Commission grant to the Gram Panchayat', '१५ वा वित्त आयोग: ग्रामपंचायत अनुदान', '15वाँ वित्त आयोग: ग्राम पंचायत अनुदान'),
    'drinking_water water_tank borewell_handpump water_purifier drainage public_toilet solid_waste internal_road street_light anganwadi school_facilities tree_plantation',
    T('Central grant that comes straight to the Gram Panchayat, with a part tied to water and sanitation.', 'थेट ग्रामपंचायतीला मिळणारे केंद्राचे अनुदान; काही भाग पाणी व स्वच्छतेसाठी बंधनकारक.', 'सीधे ग्राम पंचायत को मिलने वाला केंद्र का अनुदान; कुछ हिस्सा पानी और स्वच्छता के लिए बँधा हुआ.'),
    { short: T('15th Finance Commission', '१५ वा वित्त आयोग', '15वाँ वित्त आयोग'), scope: 'central', area: ['rural'], own: ['sarpanch', 'gram_panchayat_member'], dept: RDD,
      rec: T('The Gram Sabha, in the village development plan', 'ग्रामसभा, ग्रामपंचायत विकास आराखड्यात', 'ग्राम सभा, ग्राम पंचायत विकास योजना में'), ok: T('Gram Panchayat', 'ग्रामपंचायत', 'ग्राम पंचायत') }),
  fx('gp_own', 'local_body_fund', T('Gram Panchayat own fund (village fund)', 'ग्रामपंचायत स्वनिधी (ग्रामनिधी)', 'ग्राम पंचायत की अपनी निधि (ग्रामनिधि)'),
    'internal_road drainage street_light solid_waste gp_office compound_wall market_shed garden_park cctv public_toilet crematorium',
    T('Money the Gram Panchayat collects from taxes and fees.', 'कर व शुल्कातून ग्रामपंचायतीकडे जमा होणारा निधी.', 'कर और शुल्क से ग्राम पंचायत में जमा होने वाली राशि.'),
    { short: T('Village fund', 'ग्रामनिधी', 'ग्रामनिधि'), area: ['rural'], own: ['sarpanch', 'gram_panchayat_member'], dept: RDD, ok: T('Gram Panchayat monthly meeting', 'ग्रामपंचायत मासिक सभा', 'ग्राम पंचायत मासिक सभा') }),
  fx('zp_cess', 'local_body_fund', T('Zilla Parishad own fund (cess)', 'जिल्हा परिषद स्वनिधी (सेस फंड)', 'जिला परिषद की अपनी निधि (सेस फंड)'),
    'internal_road approach_road school_building school_facilities health_centre veterinary anganwadi drinking_water bandhara divyang_senior',
    T('The Zilla Parishad\'s own money, spread over its members\' areas.', 'जिल्हा परिषदेचा स्वतःचा निधी; सदस्यांच्या गटांत कामे घेतली जातात.', 'जिला परिषद की अपनी राशि; सदस्यों के क्षेत्रों में काम लिए जाते हैं.'),
    { short: T('ZP cess fund', 'जि.प. सेस फंड', 'जि.प. सेस फंड'), area: ['rural'], own: ['zilla_parishad'], dept: RDD, ok: T('Zilla Parishad', 'जिल्हा परिषद', 'जिला परिषद') }),
  fx('ps_cess', 'local_body_fund', T('Panchayat Samiti own fund (cess)', 'पंचायत समिती स्वनिधी (सेस फंड)', 'पंचायत समिति की अपनी निधि (सेस फंड)'),
    'internal_road drinking_water school_facilities anganwadi divyang_senior veterinary',
    T('The Panchayat Samiti\'s own money for small works in the block.', 'तालुक्यातील लहान कामांसाठी पंचायत समितीचा स्वतःचा निधी.', 'तालुका के छोटे कामों के लिए पंचायत समिति की अपनी राशि.'),
    { area: ['rural'], own: ['panchayat_samiti'], dept: RDD, ok: T('Panchayat Samiti', 'पंचायत समिती', 'पंचायत समिति') }),
  fx('janasuvidha', 'district_plan', T('Special grant for public amenities to Gram Panchayats (Jan Suvidha)', 'ग्रामपंचायतींना जनसुविधांसाठी विशेष अनुदान', 'ग्राम पंचायतों को जनसुविधा के लिए विशेष अनुदान'),
    'crematorium gp_office',
    T('For crematorium and burial ground works and for the Gram Panchayat building.', 'स्मशानभूमी / दफनभूमीची कामे आणि ग्रामपंचायत भवनासाठी.', 'श्मशान / कब्रिस्तान के काम और ग्राम पंचायत भवन के लिए.'),
    { short: T('Jan Suvidha', 'जनसुविधा', 'जनसुविधा'), area: ['rural'], dept: RDD, ok: DPC }),
  fx('nagari_suvidha', 'district_plan', T('Special grant for civic amenities to large Gram Panchayats', 'मोठ्या ग्रामपंचायतींना नागरी सुविधांसाठी विशेष अनुदान', 'बड़ी ग्राम पंचायतों को नागरी सुविधा के लिए विशेष अनुदान'),
    'internal_road drainage street_light solid_waste market_shed garden_park drinking_water',
    T('For town-like amenities in Gram Panchayats with a large population.', 'मोठ्या लोकसंख्येच्या ग्रामपंचायतींमध्ये शहरासारख्या सुविधांसाठी.', 'बड़ी आबादी वाली ग्राम पंचायतों में शहर जैसी सुविधाओं के लिए.'),
    { area: ['rural'], dept: RDD, ok: DPC }),
  fx('sc_vasti', 'state_scheme', T('Development of Scheduled Caste and Nav-Bauddha localities', 'अनुसूचित जाती व नवबौद्ध घटकांच्या वस्त्यांचा विकास', 'अनुसूचित जाति और नवबौद्ध बस्तियों का विकास'),
    'sc_vasti_amenities internal_road drainage drinking_water street_light community_hall public_toilet',
    T('Roads, drains, water, lights and a samaj mandir in Scheduled Caste localities of villages.', 'गावातील अनुसूचित जाती वस्त्यांमध्ये रस्ते, गटारे, पाणी, दिवे व समाज मंदिर.', 'गाँव की अनुसूचित जाति बस्तियों में सड़क, नाली, पानी, बत्ती और समाज मंदिर.'),
    { short: T('Dalit Vasti scheme', 'दलित वस्ती सुधार योजना', 'दलित बस्ती सुधार योजना'), area: ['rural'], community: ['sc'], dept: T('Social Justice Department', 'सामाजिक न्याय विभाग', 'सामाजिक न्याय विभाग'), ok: T('Zilla Parishad', 'जिल्हा परिषद', 'जिला परिषद') }),
  fx('thakkar_bappa', 'state_scheme', T('Thakkar Bappa tribal locality improvement scheme', 'ठक्कर बाप्पा आदिवासी वस्ती सुधारणा योजना', 'ठक्कर बाप्पा आदिवासी बस्ती सुधार योजना'),
    'tribal_amenities internal_road approach_road drinking_water community_hall drainage street_light crematorium',
    T('Basic works in tribal villages, padas and wadis.', 'आदिवासी गावे, पाडे व वाड्यांमध्ये मूलभूत कामे.', 'आदिवासी गाँव, पाड़े और वाड़ियों में बुनियादी काम.'),
    { short: T('Thakkar Bappa', 'ठक्कर बाप्पा योजना', 'ठक्कर बाप्पा योजना'), community: ['st'], dept: T('Tribal Development Department', 'आदिवासी विकास विभाग', 'आदिवासी विकास विभाग'), ok: T('Project Officer, Tribal Development', 'प्रकल्प अधिकारी, आदिवासी विकास', 'परियोजना अधिकारी, आदिवासी विकास') }),
  fx('tanda', 'state_scheme', T('Vasantrao Naik Tanda and Vasti improvement scheme', 'वसंतराव नाईक तांडा / वस्ती सुधार योजना', 'वसंतराव नाईक तांडा / बस्ती सुधार योजना'),
    'tanda_amenities internal_road drinking_water drainage street_light community_hall',
    T('Basic works in tandas and nomadic tribe localities.', 'तांडे व भटक्या-विमुक्त वस्त्यांमध्ये मूलभूत कामे.', 'तांडों और घुमंतू-विमुक्त बस्तियों में बुनियादी काम.'),
    { short: T('Tanda scheme', 'तांडा सुधार योजना', 'तांडा सुधार योजना'), area: ['rural'], community: ['vjnt'], dept: T('Other Backward Bahujan Welfare Department', 'इतर मागास बहुजन कल्याण विभाग', 'अन्य पिछड़ा बहुजन कल्याण विभाग') }),
  fx('minority_area', 'state_scheme', T('Area development programme for minority-concentrated localities', 'अल्पसंख्याक बहुल क्षेत्र विकास कार्यक्रम', 'अल्पसंख्यक बहुल क्षेत्र विकास कार्यक्रम'),
    'minority_amenities internal_road drainage drinking_water street_light community_hall crematorium compound_wall public_toilet',
    T('Basic amenities, kabristan compound and community halls where minorities live in large numbers.', 'अल्पसंख्याक बहुल भागात मूलभूत सुविधा, कब्रस्तान संरक्षक भिंत व सभागृह.', 'अल्पसंख्यक बहुल क्षेत्रों में बुनियादी सुविधाएँ, कब्रिस्तान की चारदीवारी और सभागृह.'),
    { community: ['minority'], dept: T('Minorities Development Department', 'अल्पसंख्याक विकास विभाग', 'अल्पसंख्यक विकास विभाग') }),
  fx('corporator_fund', 'own_fund', T('Corporator\'s ward development fund', 'नगरसेवक स्वेच्छा निधी (प्रभाग विकास निधी)', 'पार्षद वार्ड विकास निधि'),
    'internal_road footpath drainage street_light public_toilet garden_park gym community_hall library_study cctv bus_shelter municipal_road_infra water_purifier playground tree_plantation slum_improvement',
    T('Money in the municipal budget that each corporator can suggest works for in the ward.', 'महापालिका / नगरपरिषदेच्या अंदाजपत्रकातील निधी; नगरसेवक आपल्या प्रभागातील कामे सुचवतात.', 'नगर निगम / नगर परिषद के बजट की राशि; पार्षद अपने वार्ड के काम सुझाते हैं.'),
    { short: T('Corporator fund', 'नगरसेवक निधी', 'पार्षद निधि'), area: ['urban'], own: ['corporator', 'mayor'], dept: UDD,
      rec: T('The corporator, by letter to the ward office', 'नगरसेवक, प्रभाग कार्यालयाला पत्र देऊन', 'पार्षद, वार्ड कार्यालय को पत्र देकर'), ok: T('Municipal Commissioner or Chief Officer', 'आयुक्त किंवा मुख्याधिकारी', 'आयुक्त या मुख्य अधिकारी') }),
  fx('municipal_budget', 'local_body_fund', T('Municipal budget (general fund)', 'महापालिका / नगरपरिषद अंदाजपत्रक (सर्वसाधारण निधी)', 'नगर निगम / नगर परिषद बजट (सामान्य निधि)'),
    'internal_road footpath drainage street_light solid_waste public_toilet garden_park market_shed crematorium drinking_water municipal_road_infra fire_disaster health_centre school_building lake_river divyang_senior',
    T('The city body\'s own budget for all civic works.', 'सर्व नागरी कामांसाठी शहराच्या संस्थेचे स्वतःचे अंदाजपत्रक.', 'सभी नागरी कामों के लिए शहर के निकाय का अपना बजट.'),
    { area: ['urban'], own: ['mayor'], dept: UDD, ok: T('General body and the Standing Committee', 'सर्वसाधारण सभा व स्थायी समिती', 'आम सभा और स्थायी समिति') }),
  fx('nagarotthan', 'state_scheme', T('Maharashtra Suvarna Jayanti Nagarotthan Mahabhiyan', 'महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियान', 'महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियान'),
    'municipal_road_infra internal_road drainage drinking_water footpath garden_park lake_river solid_waste',
    T('State help to cities for roads, water, drains and other large civic works.', 'शहरांना रस्ते, पाणी, गटारे व इतर मोठ्या नागरी कामांसाठी राज्याची मदत.', 'शहरों को सड़क, पानी, नाली और अन्य बड़े नागरी कामों के लिए राज्य की मदद.'),
    { short: T('Nagarotthan', 'नगरोत्थान', 'नगरोत्थान'), area: ['urban'], dept: UDD, ok: UDD }),
  fx('dalit_vasti_urban', 'state_scheme', T('Improvement of Scheduled Caste localities in towns', 'नागरी दलित वस्ती सुधारणा योजना', 'नागरी दलित बस्ती सुधार योजना'),
    'sc_vasti_amenities internal_road drainage drinking_water street_light community_hall public_toilet',
    T('Basic works in Scheduled Caste localities inside towns and cities.', 'शहरातील अनुसूचित जाती वस्त्यांमध्ये मूलभूत कामे.', 'शहर की अनुसूचित जाति बस्तियों में बुनियादी काम.'),
    { area: ['urban'], community: ['sc'], dept: T('Social Justice Department', 'सामाजिक न्याय विभाग', 'सामाजिक न्याय विभाग') }),
  fx('jjm', 'central_scheme', T('Jal Jeevan Mission', 'जल जीवन मिशन', 'जल जीवन मिशन'),
    'drinking_water water_tank borewell_handpump',
    T('Tap water to every rural home.', 'प्रत्येक ग्रामीण घराला नळाने पाणी.', 'हर ग्रामीण घर को नल से पानी.'),
    { scope: 'central', area: ['rural'], dept: T('Water Supply and Sanitation Department', 'पाणीपुरवठा व स्वच्छता विभाग', 'जलापूर्ति और स्वच्छता विभाग') }),
  fx('sbm', 'central_scheme', T('Swachh Bharat Mission', 'स्वच्छ भारत मिशन', 'स्वच्छ भारत मिशन'),
    'public_toilet solid_waste drainage',
    T('Toilets, waste handling and used-water management.', 'शौचालये, कचरा व सांडपाणी व्यवस्थापन.', 'शौचालय, कचरा और गंदे पानी का प्रबंधन.'),
    { scope: 'central', dept: T('Water Supply and Sanitation Department', 'पाणीपुरवठा व स्वच्छता विभाग', 'जलापूर्ति और स्वच्छता विभाग') }),
  fx('mgnrega', 'central_scheme', T('Mahatma Gandhi National Rural Employment Guarantee Scheme', 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी योजना', 'महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार गारंटी योजना'),
    'farm_road bandhara tree_plantation irrigation_canal playground godown_agri lake_river internal_road anganwadi',
    T('Works that give wage employment in villages.', 'गावात मजुरीचे काम देणारी कामे.', 'गाँव में मज़दूरी का काम देने वाले काम.'),
    { short: T('MGNREGA', 'रोहयो (मनरेगा)', 'मनरेगा'), scope: 'central', area: ['rural'], dept: T('Employment Guarantee Scheme Department', 'रोजगार हमी योजना विभाग', 'रोज़गार गारंटी योजना विभाग') }),
  fx('matoshri_panand', 'state_scheme', T('Matoshri Gram Samruddhi farm and panand roads scheme', 'मातोश्री ग्रामसमृद्धी शेत / पाणंद रस्ते योजना', 'मातोश्री ग्रामसमृद्धि खेत / पाणंद रास्ते योजना'),
    'farm_road',
    T('Opening and strengthening farm and panand roads.', 'शेत व पाणंद रस्ते खुले करणे व मजबूत करणे.', 'खेत और पाणंद रास्तों को खोलना और मज़बूत करना.'),
    { area: ['rural'], dept: T('Employment Guarantee Scheme Department', 'रोजगार हमी योजना विभाग', 'रोज़गार गारंटी योजना विभाग') }),
  fx('cmgsy', 'state_scheme', T('Chief Minister Gram Sadak Yojana', 'मुख्यमंत्री ग्राम सडक योजना', 'मुख्यमंत्री ग्राम सड़क योजना'),
    'approach_road bridge_culvert',
    T('Roads that join villages, with the bridges on them.', 'गावे जोडणारे रस्ते व त्यावरील पूल.', 'गाँवों को जोड़ने वाली सड़कें और उन पर पुल.'),
    { area: ['rural'], dept: RDD, ok: RDD }),
  fx('tirthkshetra', 'state_scheme', T('Rural pilgrimage place development programme', 'ग्रामीण तीर्थक्षेत्र विकास कार्यक्रम', 'ग्रामीण तीर्थ क्षेत्र विकास कार्यक्रम'),
    'pilgrimage',
    T('Facilities for devotees at pilgrimage places in villages.', 'गावातील तीर्थक्षेत्रांवर भाविकांसाठी सुविधा.', 'गाँव के तीर्थ स्थलों पर श्रद्धालुओं के लिए सुविधाएँ.'),
    { area: ['rural'], dept: RDD }),
  fx('tourism', 'state_scheme', T('Regional tourism development scheme', 'प्रादेशिक पर्यटन विकास योजना', 'प्रादेशिक पर्यटन विकास योजना'),
    'tourism pilgrimage memorial_statue',
    T('Facilities at tourist places, forts and memorials.', 'पर्यटन स्थळे, किल्ले व स्मारकांच्या ठिकाणी सुविधा.', 'पर्यटन स्थल, किले और स्मारकों पर सुविधाएँ.'),
    { dept: T('Tourism Department', 'पर्यटन विभाग', 'पर्यटन विभाग') }),
  fx('jalyukt', 'state_scheme', T('Jalyukt Shivar Abhiyan', 'जलयुक्त शिवार अभियान', 'जलयुक्त शिवार अभियान'),
    'bandhara lake_river irrigation_canal',
    T('Water conservation works so that villages do not face scarcity.', 'गावे टंचाईमुक्त करण्यासाठी जलसंधारणाची कामे.', 'गाँवों को पानी की कमी से मुक्त करने के लिए जल संरक्षण के काम.'),
    { area: ['rural'], dept: T('Soil and Water Conservation Department', 'मृद व जलसंधारण विभाग', 'मृदा और जल संरक्षण विभाग') }),
  fx('krida', 'state_scheme', T('Playground development and gymnasium grant', 'क्रीडांगण विकास व व्यायामशाळा विकास अनुदान', 'खेल मैदान विकास और व्यायामशाला विकास अनुदान'),
    'playground gym',
    T('Help to develop a playground or build and equip a gymnasium.', 'क्रीडांगण विकसित करण्यासाठी किंवा व्यायामशाळा बांधण्यासाठी व साहित्यासाठी मदत.', 'खेल मैदान विकसित करने या व्यायामशाला बनाने और सामान के लिए मदद.'),
    { dept: T('Sports Department', 'क्रीडा विभाग', 'खेल विभाग'), ok: T('District Sports Officer', 'जिल्हा क्रीडा अधिकारी', 'जिला खेल अधिकारी') }),
  fx('cm_relief', 'state_scheme', T('Chief Minister\'s Relief Fund (medical help)', 'मुख्यमंत्री सहाय्यता निधी (वैद्यकीय मदत)', 'मुख्यमंत्री सहायता निधि (चिकित्सा मदद)'),
    'medical_help',
    T('Money help for costly treatment of a patient from a poor family.', 'गरीब कुटुंबातील रुग्णाच्या खर्चिक उपचारासाठी आर्थिक मदत.', 'गरीब परिवार के मरीज़ के महँगे इलाज के लिए आर्थिक मदद.'),
    { dept: T('Chief Minister\'s Office', 'मुख्यमंत्री कार्यालय', 'मुख्यमंत्री कार्यालय'), ok: T('Chief Minister\'s Relief Fund cell', 'मुख्यमंत्री सहाय्यता निधी कक्ष', 'मुख्यमंत्री सहायता निधि कक्ष') }),
  fx('amrut', 'central_scheme', T('AMRUT 2.0', 'अमृत २.० अभियान', 'अमृत 2.0'),
    'drinking_water water_tank drainage garden_park lake_river',
    T('Water supply, sewerage, lakes and parks in cities.', 'शहरांत पाणीपुरवठा, मलनिःसारण, तलाव व उद्याने.', 'शहरों में जलापूर्ति, सीवरेज, तालाब और उद्यान.'),
    { scope: 'central', area: ['urban'], dept: UDD, ok: UDD }),
  fx('slum', 'state_scheme', T('Basic amenities in slum areas of towns', 'नागरी झोपडपट्टी भागात मूलभूत सुविधा', 'शहरी झुग्गी क्षेत्रों में बुनियादी सुविधाएँ'),
    'slum_improvement public_toilet drainage internal_road',
    T('Water, toilets, drains and paths in notified slum areas.', 'घोषित झोपडपट्ट्यांमध्ये पाणी, शौचालये, गटारे व रस्ते.', 'घोषित झुग्गी बस्तियों में पानी, शौचालय, नाली और रास्ते.'),
    { area: ['urban'], dept: UDD }),
  fx('gharkul', 'central_scheme', T('Rural housing scheme (fixture)', 'ग्रामीण घरकुल योजना (नमुना)', 'ग्रामीण आवास योजना (नमूना)'),
    'housing',
    T('A pucca house for a homeless or kutcha-house family in a village.', 'गावातील बेघर किंवा कच्चे घर असलेल्या कुटुंबाला पक्के घर.', 'गाँव के बेघर या कच्चे मकान वाले परिवार को पक्का मकान.'),
    { scope: 'central', area: ['rural'], dept: RDD, ok: T('Panchayat Samiti', 'पंचायत समिती', 'पंचायत समिति') }),
];

// ---------------------------------------------------------------------------------------------------------------------
// Requests and the kind of work expected on top
// [text, the first kind of work must be one of these (a|b), kinds that must also be in the answer (a b)]
// ---------------------------------------------------------------------------------------------------------------------

type Case = [text: string, top: string, also?: string];

const CASES: Case[] = [
  // --- roads ---
  ['गावात सिमेंट रस्ता करायचा आहे', 'internal_road'],
  ['गल्लीतील रस्त्याचे काँक्रिटीकरण करणे', 'internal_road'],
  ['वॉर्डातील अंतर्गत रस्ते डांबरीकरण', 'internal_road'],
  ['पेव्हर ब्लॉक बसवायचे आहेत', 'internal_road'],
  ['गांव में सीसी रोड बनवाना है', 'internal_road'],
  ['मोहल्ले की सड़क बहुत खराब है', 'internal_road'],
  ['हमारे मोहल्ले में गली पक्की करनी है', 'internal_road'],
  ['cement concrete road in our village', 'internal_road'],
  ['internal road repair in ward 12', 'internal_road'],
  ['rasta kharab zala ahe, durusti karaychi ahe', 'internal_road'],
  ['galli madhe paver block basvayche ahet', 'internal_road'],
  ['gavatil rastyache kam karayche', 'internal_road'],
  ['sadak banvani hai', 'internal_road'],
  ['रस्त्यांची दुरुस्ती', 'internal_road'],
  ['रस्त्याचे काम', 'internal_road'],
  ['सड़कें बनानी हैं', 'internal_road'],
  ['सड़क का काम', 'internal_road'],
  ['rastyasathi nidhi', 'internal_road'],
  ['raste ki halat kharab hai', 'internal_road'],
  ['रस्त्यावर खड्डे पडले आहेत', 'internal_road|municipal_road_infra'],
  ['potholes on the road', 'internal_road|municipal_road_infra'],
  ['गावाला जोडणारा रस्ता डांबरी करायचा आहे', 'approach_road'],
  ['जोडरस्ता मजबुतीकरण', 'approach_road'],
  ['मुख्य रस्त्यापासून गावापर्यंत जोड रस्ता', 'approach_road'],
  ['दोन गावांना जोडणारा रस्ता', 'approach_road'],
  ['approach road to our village from the highway', 'approach_road'],
  ['गाँव को जोड़ने वाली संपर्क सड़क', 'approach_road'],
  ['link road between two villages', 'approach_road'],
  ['jod rasta dambarikaran', 'approach_road'],
  ['पाणंद रस्ता खुला करायचा आहे', 'farm_road'],
  ['शेत रस्ता मुरमीकरण', 'farm_road'],
  ['शेताकडे जाणारा रस्ता', 'farm_road'],
  ['शिवार रस्ता', 'farm_road'],
  ['पांदण रस्ते', 'farm_road'],
  ['खेत तक जाने का रास्ता चाहिए', 'farm_road'],
  ['panand rasta mokla karaycha', 'farm_road'],
  ['shet rasta', 'farm_road'],
  ['farm road for farmers', 'farm_road'],
  ['road to the farm', 'farm_road'],
  ['नाल्यावर पूल बांधायचा आहे', 'bridge_culvert'],
  ['ओढ्यावर साकव', 'bridge_culvert'],
  ['रस्त्यावर मोरी टाकायची आहे', 'bridge_culvert'],
  ['नदी पर पुलिया बनवानी है', 'bridge_culvert'],
  ['नाले पर पुल चाहिए', 'bridge_culvert'],
  ['small bridge over the stream', 'bridge_culvert'],
  ['pipe culvert on village road', 'bridge_culvert'],
  ['nalyavar pul bandhaycha', 'bridge_culvert'],
  ['sakav bandhne', 'bridge_culvert'],
  ['पदपथ दुरुस्ती', 'footpath'],
  ['footpath along the main road', 'footpath'],
  ['फुटपाथ बनवाना है', 'footpath'],
  ['मंदिराकडे जाणाऱ्या पायऱ्या', 'footpath'],
  ['पादचारी मार्ग', 'footpath'],
  ['footpath repair near station', 'footpath'],
  // --- water ---
  ['गावात पिण्याच्या पाण्याची सोय नाही', 'drinking_water'],
  ['नळ पाणीपुरवठा योजना', 'drinking_water'],
  ['नवीन पाइपलाइन टाकायची आहे', 'drinking_water'],
  ['पीने के पानी की पाइपलाइन डालनी है', 'drinking_water'],
  ['घर घर नल से जल', 'drinking_water'],
  ['drinking water pipeline for the village', 'drinking_water'],
  ['pani purvatha yojana', 'drinking_water'],
  ['nal connection pahije', 'drinking_water'],
  ['water supply scheme', 'drinking_water'],
  ['pinyache pani nahi', 'drinking_water'],
  ['पाण्याची टाकी बांधणे', 'water_tank'],
  ['जलकुंभ', 'water_tank'],
  ['उंच पाण्याची टाकी बांधायची आहे', 'water_tank'],
  ['pani chi taki', 'water_tank'],
  ['पानी की टंकी बनवानी है', 'water_tank'],
  ['overhead water tank', 'water_tank'],
  ['paani ki tanki', 'water_tank'],
  ['बोअरवेल घ्यायची आहे', 'borewell_handpump'],
  ['विंधन विहीर', 'borewell_handpump'],
  ['हातपंप दुरुस्ती', 'borewell_handpump'],
  ['हैंडपंप लगवाना है', 'borewell_handpump'],
  ['सार्वजनिक विहीर खोलीकरण', 'borewell_handpump'],
  ['new borewell and handpump', 'borewell_handpump'],
  ['borvel marayche ahe', 'borewell_handpump'],
  ['boring karvana hai', 'borewell_handpump'],
  ['borwell', 'borewell_handpump'],
  ['आर.ओ. प्लांट बसवायचा आहे', 'water_purifier'],
  ['शुद्ध पाण्याचे एटीएम', 'water_purifier'],
  ['पाणी शुद्धीकरण प्रकल्प', 'water_purifier'],
  ['आरओ प्लांट लगवाना है', 'water_purifier'],
  ['RO plant for clean water', 'water_purifier'],
  ['water atm', 'water_purifier'],
  ['water filter plant in school', 'water_purifier'],
  // --- drains, toilets, waste ---
  ['ward madhe gutter', 'drainage'],
  ['गटार बांधकाम', 'drainage'],
  ['नाली बांधायची आहे', 'drainage'],
  ['भुयारी गटार योजना', 'drainage'],
  ['सांडपाणी रस्त्यावर येते', 'drainage'],
  ['वार्ड में नाली बनवानी है', 'drainage'],
  ['drainage line in our lane', 'drainage'],
  ['sewer line is choked', 'drainage'],
  ['gatar tumbli ahe', 'drainage'],
  ['nali safai aur nirman', 'drainage'],
  ['drainege line', 'drainage'],
  ['सार्वजनिक शौचालय बांधणे', 'public_toilet'],
  ['महिलांसाठी स्वच्छतागृह', 'public_toilet'],
  ['शौचालय बनवाना है', 'public_toilet'],
  ['public toilet near bus stand', 'public_toilet'],
  ['sulabh shauchalay', 'public_toilet'],
  ['mutari bandhne', 'public_toilet'],
  ['toylet block for ladies', 'public_toilet'],
  ['community toilet complex', 'public_toilet'],
  ['शाळेजवळ शौचालय', 'public_toilet'],
  ['घंटागाडी पाहिजे', 'solid_waste'],
  ['कचरा व्यवस्थापन', 'solid_waste'],
  ['कचराकुंड्या ठेवायच्या आहेत', 'solid_waste'],
  ['कचरा गाड़ी चाहिए', 'solid_waste'],
  ['garbage collection vehicle', 'solid_waste'],
  ['kachra uchalnyasathi gadi', 'solid_waste'],
  ['compost plant for wet waste', 'solid_waste'],
  ['dustbins in the market', 'solid_waste'],
  // --- lights and power ---
  ['पथदिवे बसवणे', 'street_light'],
  ['हायमास्ट दिवा', 'street_light'],
  ['गावात स्ट्रीट लाईट नाहीत', 'street_light'],
  ['खांबावर एलईडी दिवे', 'street_light'],
  ['स्ट्रीट लाइट लगवानी है', 'street_light'],
  ['street lights not working', 'street_light'],
  ['high mast lamp at the chowk', 'street_light'],
  ['solar street light', 'street_light|solar_project'],
  ['highmast basvaycha', 'street_light'],
  ['streetlihgt', 'street_light'],
  ['पुलावर पथदिवे', 'street_light'],
  ['नवीन डीपी बसवणे', 'electric_supply'],
  ['ट्रान्सफॉर्मर जळाला आहे', 'electric_supply'],
  ['विजेचे खांब टाकायचे', 'electric_supply'],
  ['वीज पुरवठा वारंवार खंडित', 'electric_supply'],
  ['बिजली का ट्रांसफार्मर चाहिए', 'electric_supply'],
  ['बिजली के खंभे', 'electric_supply'],
  ['new transformer for the village', 'electric_supply'],
  ['electric poles and line shifting', 'electric_supply'],
  ['vij purvatha', 'electric_supply'],
  ['ग्रामपंचायत इमारतीवर सोलर पॅनल', 'solar_project'],
  ['सौर ऊर्जा प्रकल्प', 'solar_project'],
  ['पाणी योजनेसाठी सौर पंप', 'solar_project'],
  ['सोलर प्लांट लगाना है', 'solar_project'],
  ['solar panels on school roof', 'solar_project'],
  ['solar pump for water supply', 'solar_project'],
  ['rooftop solar', 'solar_project'],
  ['saur urja', 'solar_project'],
  // --- buildings ---
  ['समाज मंदिर बांधायचे आहे', 'community_hall'],
  ['सभामंडप', 'community_hall'],
  ['सामाजिक सभागृह', 'community_hall'],
  ['बहुउद्देशीय सभागृह', 'community_hall'],
  ['मंगल कार्यालय', 'community_hall'],
  ['वॉर्डात हॉल', 'community_hall'],
  ['सामुदायिक भवन बनवाना है', 'community_hall'],
  ['community hall for our village', 'community_hall'],
  ['samaj mandir', 'community_hall'],
  ['sabhamandap bandhkam', 'community_hall'],
  ['multipurpose hall', 'community_hall'],
  ['mandir javal sabhamandap bandhaycha ahe', 'community_hall|pilgrimage', 'community_hall pilgrimage'],
  ['ग्रामपंचायत कार्यालय इमारत', 'gp_office'],
  ['नवीन ग्रामपंचायत भवन', 'gp_office'],
  ['ग्रामसचिवालय', 'gp_office'],
  ['ग्राम पंचायत भवन बनवाना है', 'gp_office'],
  ['gram panchayat office building', 'gp_office'],
  ['grampanchayat karyalay', 'gp_office'],
  ['panchayat bhavan', 'gp_office'],
  ['स्मशानभूमी शेड', 'crematorium'],
  ['दहनशेड बांधणे', 'crematorium'],
  ['दफनभूमी', 'crematorium'],
  ['मोक्षधाम', 'crematorium'],
  ['स्मशानभूमीकडे जाणारा रस्ता', 'crematorium|internal_road', 'crematorium'],
  ['श्मशान घाट का शेड', 'crematorium'],
  ['crematorium shed', 'crematorium'],
  ['smashan bhumi shed', 'crematorium'],
  ['smashanbhumi', 'crematorium'],
  ['shamshan ghat', 'crematorium'],
  ['cremetorium', 'crematorium'],
  ['कब्रस्तान संरक्षक भिंत', 'crematorium|compound_wall', 'crematorium'],
  ['संरक्षक भिंत बांधणे', 'compound_wall'],
  ['तार कुंपण', 'compound_wall'],
  ['चारदीवारी बनवानी है', 'compound_wall'],
  ['बाउंड्री वॉल', 'compound_wall'],
  ['compound wall', 'compound_wall'],
  ['sanrakshak bhint', 'compound_wall'],
  ['fencing around the open space', 'compound_wall'],
  ['compund wall', 'compound_wall'],
  ['बस थांबा निवारा', 'bus_shelter'],
  ['प्रवासी निवारा शेड', 'bus_shelter'],
  ['बस स्टॉप पर शेड चाहिए', 'bus_shelter'],
  ['bus stop shed', 'bus_shelter'],
  ['bus shelter', 'bus_shelter'],
  ['pravasi nivara', 'bus_shelter'],
  ['पिकअप शेड', 'bus_shelter'],
  ['आठवडी बाजार ओटे', 'market_shed'],
  ['बाजार शेड', 'market_shed'],
  ['व्यापारी संकुल', 'market_shed'],
  ['भाजी मंडई', 'market_shed'],
  ['साप्ताहिक बाजार के लिए चबूतरे', 'market_shed'],
  ['weekly market shed', 'market_shed'],
  ['shopping complex by gram panchayat', 'market_shed'],
  ['athavdi bazar ote', 'market_shed'],
  ['fish market', 'market_shed'],
  // --- education ---
  ['शाळेच्या वर्गखोल्या बांधायच्या आहेत', 'school_building'],
  ['जिल्हा परिषद शाळा इमारत दुरुस्ती', 'school_building'],
  ['शाळेचे छत गळते', 'school_building'],
  ['शाळेला संरक्षक भिंत', 'school_building|compound_wall'],
  ['स्कूल में नए कमरे बनवाने हैं', 'school_building'],
  ['new classrooms for ZP school', 'school_building'],
  ['school building repair', 'school_building'],
  ['shalechya varg kholya', 'school_building'],
  ['vargkholi bandhkam', 'school_building'],
  ['शाळेत डिजिटल क्लासरूम', 'school_facilities'],
  ['शाळेला संगणक हवेत', 'school_facilities'],
  ['शाळेसाठी बेंच', 'school_facilities'],
  ['ई-लर्निंग संच', 'school_facilities'],
  ['विज्ञान प्रयोगशाळा', 'school_facilities'],
  ['शाळेत मुलींसाठी शौचालय', 'school_facilities|public_toilet'],
  ['स्कूल में कंप्यूटर लैब', 'school_facilities'],
  ['smart class for school', 'school_facilities'],
  ['benches and desks for students', 'school_facilities'],
  ['shalela computer', 'school_facilities'],
  ['School la digital board ani computer lab pahije', 'school_facilities'],
  ['अंगणवाडी इमारत', 'anganwadi'],
  ['अंगणवाडी बांधकाम', 'anganwadi'],
  ['बालवाडी', 'anganwadi'],
  ['आंगनवाड़ी भवन बनवाना है', 'anganwadi'],
  ['anganwadi building', 'anganwadi'],
  ['anganvadi kendra', 'anganwadi'],
  ['aanganwadi', 'anganwadi'],
  ['अभ्यासिका सुरू करायची आहे', 'library_study'],
  ['सार्वजनिक वाचनालय', 'library_study'],
  ['ग्रंथालय इमारत', 'library_study'],
  ['स्पर्धा परीक्षा अभ्यास केंद्र', 'library_study'],
  ['पुस्तकालय बनवाना है', 'library_study'],
  ['public library', 'library_study'],
  ['study centre for students', 'library_study'],
  ['abhyasika', 'library_study'],
  ['vachanalay', 'library_study'],
  ['librery', 'library_study'],
  // --- health ---
  ['प्राथमिक आरोग्य केंद्र इमारत', 'health_centre'],
  ['उपकेंद्र दुरुस्ती', 'health_centre'],
  ['ग्रामीण रुग्णालय', 'health_centre'],
  ['आपला दवाखाना', 'health_centre'],
  ['अस्पताल भवन बनवाना है', 'health_centre'],
  ['primary health centre building', 'health_centre'],
  ['PHC repair', 'health_centre'],
  ['arogya kendra', 'health_centre'],
  ['davakhana bandhne', 'health_centre'],
  ['hospitel building', 'health_centre'],
  ['रुग्णवाहिका पाहिजे', 'ambulance_equipment'],
  ['शववाहिनी', 'ambulance_equipment'],
  ['एक्स-रे मशीन', 'ambulance_equipment'],
  ['एम्बुलेंस चाहिए', 'ambulance_equipment'],
  ['ambulance for the PHC', 'ambulance_equipment'],
  ['ambulence', 'ambulance_equipment'],
  ['rugnavahika', 'ambulance_equipment'],
  ['dialysis machine for hospital', 'ambulance_equipment'],
  ['पशुवैद्यकीय दवाखाना इमारत', 'veterinary'],
  ['जनावरांचा दवाखाना', 'veterinary'],
  ['गुरांचा दवाखाना', 'veterinary'],
  ['पशु चिकित्सालय भवन', 'veterinary'],
  ['veterinary dispensary', 'veterinary'],
  ['pashu davakhana', 'veterinary'],
  ['animal hospital in village', 'veterinary'],
  // --- sports and gardens ---
  ['क्रीडांगण विकास', 'playground'],
  ['खेळाचे मैदान', 'playground'],
  ['क्रिकेट मैदान', 'playground'],
  ['खेल का मैदान बनवाना है', 'playground'],
  ['playground for children', 'playground'],
  ['kridangan', 'playground'],
  ['khelache maidan', 'playground'],
  ['kabaddi and kho kho ground', 'playground'],
  ['volleyball court', 'playground'],
  ['playgroud', 'playground'],
  ['open gym chahiye', 'gym'],
  ['व्यायामशाळा बांधणे', 'gym'],
  ['ओपन जिम', 'gym'],
  ['ग्रीन जिम', 'gym'],
  ['कुस्ती आखाडा', 'gym|playground'],
  ['व्यायामशाला के लिए सामान', 'gym'],
  ['vyayamshala', 'gym'],
  ['gym equipment for youth', 'gym'],
  ['vyayam shala sahitya', 'gym'],
  ['gymnasuim', 'gym'],
  ['उद्यान विकसित करणे', 'garden_park'],
  ['बगीचा', 'garden_park'],
  ['मुलांसाठी खेळणी', 'garden_park'],
  ['जॉगिंग ट्रॅक', 'garden_park'],
  ['पार्क में झूले लगवाने हैं', 'garden_park'],
  ['garden in our colony', 'garden_park'],
  ['children park', 'garden_park'],
  ['bagicha', 'garden_park'],
  ['walking track', 'garden_park'],
  ['nana nani park', 'garden_park'],
  // --- pilgrimage, tourism, memorials ---
  ['तीर्थक्षेत्र विकास', 'pilgrimage'],
  ['यात्रास्थळ विकास', 'pilgrimage'],
  ['भक्त निवास बांधणे', 'pilgrimage'],
  ['मंदिर परिसर विकास', 'pilgrimage'],
  ['देवस्थान परिसरात सुविधा', 'pilgrimage'],
  ['तीर्थ स्थल पर सुविधाएं', 'pilgrimage'],
  ['pilgrimage place development', 'pilgrimage'],
  ['tirthkshetra vikas', 'pilgrimage'],
  ['bhakt nivas', 'pilgrimage'],
  ['पर्यटन स्थळ विकास', 'tourism'],
  ['किल्ल्याचे संवर्धन', 'tourism'],
  ['कृषी पर्यटन', 'tourism'],
  ['पर्यटन स्थल विकास', 'tourism'],
  ['tourist place development', 'tourism'],
  ['paryatan', 'tourism'],
  ['tourism spot near the waterfall', 'tourism'],
  ['स्मारक बांधणे', 'memorial_statue'],
  ['पुतळा परिसर सुशोभीकरण', 'memorial_statue'],
  ['चौक सुशोभीकरण', 'memorial_statue'],
  ['शिवाजी महाराज पुतळा', 'memorial_statue'],
  ['शहीद स्मारक', 'memorial_statue'],
  ['स्मारक निर्माण', 'memorial_statue'],
  ['statue beautification', 'memorial_statue'],
  ['memorial for martyrs', 'memorial_statue'],
  ['putla parisar', 'memorial_statue'],
  ['chauk sushobhikaran', 'memorial_statue'],
  // --- farming and water conservation ---
  ['बंधारा बांधणे', 'bandhara'],
  ['सिमेंट नाला बांध', 'bandhara'],
  ['नाला खोलीकरण', 'bandhara'],
  ['शेततळे', 'bandhara'],
  ['जलसंधारण कामे', 'bandhara'],
  ['चेक डैम बनवाना है', 'bandhara'],
  ['check dam on the nala', 'bandhara'],
  ['kolhapuri bandhara', 'bandhara'],
  ['nala kholikaran', 'bandhara'],
  ['farm pond', 'bandhara'],
  ['bandhra', 'bandhara'],
  ['नदीवर बंधारा बांधून पाणी अडवायचे आहे', 'bandhara'],
  ['कालवा दुरुस्ती', 'irrigation_canal'],
  ['उपसा सिंचन योजना', 'irrigation_canal'],
  ['पाट दुरुस्ती', 'irrigation_canal'],
  ['लघु पाटबंधारे तलाव', 'irrigation_canal|lake_river'],
  ['नहर की मरम्मत', 'irrigation_canal'],
  ['canal repair', 'irrigation_canal'],
  ['lift irrigation scheme', 'irrigation_canal'],
  ['kalva durusti', 'irrigation_canal'],
  ['sinchai', 'irrigation_canal'],
  ['गोदाम बांधणे', 'godown_agri'],
  ['शेतमाल साठवणूक', 'godown_agri'],
  ['खळे', 'godown_agri'],
  ['धान्य गोदाम', 'godown_agri'],
  ['अनाज गोदाम बनवाना है', 'godown_agri'],
  ['warehouse for farm produce', 'godown_agri'],
  ['godown', 'godown_agri'],
  ['cold storage', 'godown_agri'],
  // --- localities ---
  ['दलित वस्ती सुधारणा', 'sc_vasti_amenities'],
  ['बौद्ध वस्तीत मूलभूत सुविधा', 'sc_vasti_amenities'],
  ['अनुसूचित जाती वस्ती विकास', 'sc_vasti_amenities'],
  ['मागासवर्गीय वस्तीत कामे', 'sc_vasti_amenities'],
  ['दलित बस्ती में सुविधाएं', 'sc_vasti_amenities'],
  ['SC vasti development', 'sc_vasti_amenities'],
  ['dalit vasti sudharna', 'sc_vasti_amenities'],
  ['बौद्ध विहार', 'sc_vasti_amenities|community_hall'],
  ['दलित वस्तीत समाज मंदिर', 'community_hall', 'sc_vasti_amenities'],
  ['आदिवासी पाड्यात मूलभूत सुविधा', 'tribal_amenities'],
  ['आदिवासी गावाचा विकास', 'tribal_amenities'],
  ['ठक्कर बाप्पा योजना', 'tribal_amenities'],
  ['आदिवासी बस्ती में सुविधाएं', 'tribal_amenities'],
  ['tribal village development', 'tribal_amenities'],
  ['adivasi pada', 'tribal_amenities'],
  ['आदिवासी वस्तीत रस्ता', 'internal_road|tribal_amenities', 'tribal_amenities internal_road'],
  ['तांडा वस्ती सुधार', 'tanda_amenities'],
  ['तांड्यावर मूलभूत सुविधा', 'tanda_amenities'],
  ['वसंतराव नाईक तांडा सुधार योजना', 'tanda_amenities'],
  ['भटक्या विमुक्त वस्ती', 'tanda_amenities'],
  ['बंजारा तांडे में सुविधाएं', 'tanda_amenities'],
  ['tanda development', 'tanda_amenities'],
  ['banjara tanda', 'tanda_amenities'],
  ['धनगर वाड्यात रस्ता', 'internal_road|tanda_amenities', 'tanda_amenities internal_road'],
  // a plain work word next to a locality word is still the work
  ['आदिवासी पाड्यात पाणी', 'drinking_water', 'tribal_amenities'],
  ['दलित वस्तीत पाणी', 'drinking_water', 'sc_vasti_amenities'],
  ['tandyavar pani', 'drinking_water|tanda_amenities', 'drinking_water tanda_amenities'],
  ['अल्पसंख्याक बहुल भागात सुविधा', 'minority_amenities'],
  ['मुस्लिम वस्तीत मूलभूत सुविधा', 'minority_amenities'],
  ['ईदगाह मैदान', 'minority_amenities'],
  ['शादीखाना बांधणे', 'minority_amenities|community_hall'],
  ['अल्पसंख्यक क्षेत्र विकास', 'minority_amenities'],
  ['minority area development', 'minority_amenities'],
  ['alpsankhyak vasti', 'minority_amenities'],
  // --- social ---
  ['दिव्यांगांसाठी रॅम्प', 'divyang_senior'],
  ['ज्येष्ठ नागरिक विरंगुळा केंद्र', 'divyang_senior'],
  ['अपंगांना साहित्य वाटप', 'divyang_senior'],
  ['महिला बचत गट भवन', 'divyang_senior|community_hall'],
  ['दिव्यांगों के लिए व्हीलचेयर', 'divyang_senior'],
  ['ramp for disabled people', 'divyang_senior'],
  ['senior citizen centre', 'divyang_senior'],
  ['divyang sahitya vatap', 'divyang_senior'],
  ['tricycle for handicapped', 'divyang_senior'],
  ['घरकुल', 'housing'],
  ['गरीब कुटुंबाला घर', 'housing'],
  ['बेघरांना घरे', 'housing'],
  ['घरकुल मंजूर करायचे आहे', 'housing'],
  ['गरीब परिवार को मकान', 'housing'],
  ['house for a homeless family', 'housing'],
  ['gharkul yojana', 'housing'],
  ['pakka ghar', 'housing'],
  // --- safety and environment ---
  ['सीसीटीव्ही कॅमेरे बसवणे', 'cctv'],
  ['चौकात कॅमेरे', 'cctv'],
  ['सीसीटीवी कैमरे लगवाने हैं', 'cctv'],
  ['CCTV cameras in the market', 'cctv'],
  ['cctv camera', 'cctv'],
  ['CCTVकॅमेरा', 'cctv'],
  ['surveillance cameras at the chowk', 'cctv'],
  ['camere basvayche', 'cctv'],
  ['अग्निशमन केंद्र', 'fire_disaster'],
  ['अग्निशमन वाहन', 'fire_disaster'],
  ['आपत्ती व्यवस्थापन साहित्य', 'fire_disaster'],
  ['पूर संरक्षक भिंत', 'fire_disaster|compound_wall', 'fire_disaster'],
  ['दमकल गाड़ी चाहिए', 'fire_disaster'],
  ['fire station', 'fire_disaster'],
  ['fire brigade vehicle', 'fire_disaster'],
  ['flood protection wall along the river', 'fire_disaster'],
  ['agnishaman', 'fire_disaster'],
  ['तलाव सुशोभीकरण', 'lake_river'],
  ['नदीघाट बांधणे', 'lake_river'],
  ['घाट विकास', 'lake_river'],
  ['गणेश विसर्जन घाट', 'lake_river'],
  ['तलावातील गाळ काढणे', 'lake_river|bandhara'],
  ['तालाब का सौंदर्यीकरण', 'lake_river'],
  ['lake beautification', 'lake_river'],
  ['river front development', 'lake_river'],
  ['nadi ghat', 'lake_river'],
  ['वृक्षारोपण', 'tree_plantation'],
  ['झाडे लावायची आहेत', 'tree_plantation'],
  ['ट्री गार्ड', 'tree_plantation'],
  ['पौधारोपण', 'tree_plantation'],
  ['पेड़ लगाने हैं', 'tree_plantation'],
  ['tree plantation along the road', 'tree_plantation'],
  ['vruksharopan', 'tree_plantation'],
  ['zade lavne', 'tree_plantation'],
  // --- city ---
  ['उड्डाणपूल', 'municipal_road_infra'],
  ['शहरातील मुख्य रस्ता रुंदीकरण', 'municipal_road_infra'],
  ['नगरपरिषद इमारत', 'municipal_road_infra'],
  ['डीपी रस्ता', 'municipal_road_infra'],
  ['फ्लाईओवर चाहिए', 'municipal_road_infra'],
  ['flyover at the junction', 'municipal_road_infra'],
  ['town hall', 'municipal_road_infra'],
  ['ring road', 'municipal_road_infra'],
  ['traffic signal', 'municipal_road_infra'],
  ['nagar palika building', 'municipal_road_infra'],
  ['झोपडपट्टी सुधारणा', 'slum_improvement'],
  ['झोपडपट्टीत मूलभूत सुविधा', 'slum_improvement'],
  ['गलिच्छ वस्ती सुधार', 'slum_improvement'],
  ['झुग्गी बस्ती में सुविधाएं', 'slum_improvement'],
  ['slum area development', 'slum_improvement'],
  ['zopadpatti', 'slum_improvement'],
  // --- help for a patient ---
  ['रुग्णाला उपचारासाठी मदत', 'medical_help'],
  ['ऑपरेशनसाठी आर्थिक मदत', 'medical_help'],
  ['मुख्यमंत्री सहाय्यता निधी', 'medical_help'],
  ['कॅन्सर रुग्ण', 'medical_help'],
  ['इलाज के लिए मदद चाहिए', 'medical_help'],
  ['medical help for a cancer patient', 'medical_help'],
  ['help for heart operation', 'medical_help'],
  ['upcharasathi madat', 'medical_help'],
  ['hospital bill bharnyasathi madat', 'medical_help'],
  ['CM relief fund', 'medical_help'],
  // --- long sentences and mixed language ---
  ['साहेब, आमच्या गावात स्मशानभूमीला शेड नाही आणि पावसाळ्यात खूप त्रास होतो, कृपया निधी मिळावा', 'crematorium'],
  ['आमच्या वॉर्डात गेल्या दोन वर्षांपासून गटार तुंबलेले आहे, नवीन गटार बांधून द्यावे', 'drainage'],
  ['Sir our village school has no compound wall and children are not safe', 'school_building|compound_wall'],
  ['gavat pani nahi, navin borewell ani pani chi taki pahije', 'borewell_handpump|water_tank', 'borewell_handpump water_tank'],
  ['हमारे गांव में श्मशान घाट तक जाने के लिए सड़क नहीं है', 'crematorium|internal_road|approach_road', 'crematorium'],
  ['ward no 5 madhe street light band ahet ani gutter pan tumble ahe', 'street_light|drainage', 'street_light drainage'],
  ['युवकांसाठी व्यायामशाळा आणि अभ्यासिका हवी आहे', 'gym|library_study', 'gym library_study'],
  ['need CCTV and high mast light at the main chowk', 'cctv|street_light', 'cctv street_light'],
  ['गावातील अंगणवाडीची इमारत पडायला आली आहे, नवीन इमारत हवी', 'anganwadi'],
  ['बस स्टँड जवळ सार्वजनिक शौचालय बांधून मिळावे', 'public_toilet'],
  ['शेतकऱ्यांना शेतात जाण्यासाठी पाणंद रस्ता खुला करून मुरूम टाकावा', 'farm_road'],
  ['village madhe open gym ani garden pahije', 'gym|garden_park', 'gym garden_park'],
  ['smashan bhumi la compound wall ani pani chi soy', 'crematorium|compound_wall', 'crematorium'],
  ['हमारे वार्ड में पार्क और ओपन जिम बनवाना है', 'garden_park|gym', 'garden_park gym'],
  ['we want a library and study room for competitive exam students', 'library_study'],
  ['आमच्या तांड्यावर अजून वीज आणि रस्ता नाही', 'electric_supply|internal_road|tanda_amenities', 'tanda_amenities'],
  ['पिण्याच्या पाण्यासाठी आरओ प्लांट आणि टाकी', 'water_purifier|water_tank|drinking_water', 'water_purifier'],
  ['school ke paas nali', 'drainage'],
  ['toilet near school', 'public_toilet'],
  ['streetlights on the bridge', 'street_light'],
];

// Words that must NOT be read as a kind of work: the answer falls back to the usual routes.
const UNKNOWN: string[] = ['xyz abc qwerty', 'नमस्कार साहेब', 'kay chalu ahe', 'hello', 'धन्यवाद', 'please help', 'काहीतरी करायचे आहे', '12345'];

// ---------------------------------------------------------------------------------------------------------------------
// Help for a person or a family, and the schemes expected (real list of schemes in shared/library/schemes/*)
// [text, must be among the first 3 schemes, may also come first, office level]
//  - `want`: ids separated by spaces must each be among the first 3; "a|b" means one of them is enough. Empty: no scheme at all.
//  - `also`: other ids that may come first. "!id" means this scheme must not be shown at all.
//  - The first scheme is always one of `want` or `also` (nothing unrelated first).
// ---------------------------------------------------------------------------------------------------------------------

type CitCase = [text: string, want: string, also?: string, level?: Level];

const HEALTH_ALL = 'pmjay mjpjay cm_relief_fund ayushman_vay_vandana';
const OLD_AGE = 'shravanbal indira_gandhi_pensions';
const WIDOW = 'sgnay indira_gandhi_pensions';
const STUDY = 'post_matric girls_free_higher_education shahu_fee_reimbursement';
const HOUSE = 'pmay_g pmay_u';

const CITIZEN: CitCase[] = [
  // --- farmers ---
  ['शेतकऱ्याला वर्षाला सहा हजार रुपये', 'pm_kisan', 'namo_shetkari'],
  ['pm kisan ka paisa nahi aaya', 'pm_kisan', 'namo_shetkari'],
  ['किसान सम्मान निधि की किस्त नहीं आई', 'pm_kisan', 'namo_shetkari'],
  ['नमो शेतकरी योजनेचा हप्ता', 'namo_shetkari', 'pm_kisan'],
  ['pm kisan kyc karaychi ahe', 'pm_kisan'],
  ['pik vima bharaycha ahe', 'pmfby'],
  ['फसल बीमा का क्लेम नहीं मिला', 'pmfby'],
  ['अवकाळी पावसाने पिकाचे नुकसान झाले', 'crop_loss_relief|pmfby', 'crop_loss_relief pmfby'],
  ['गारपिटीमुळे शेतीचे नुकसान, भरपाई मिळावी', 'crop_loss_relief', 'pmfby'],
  ['ativrushti nuksan madat', 'crop_loss_relief', 'pmfby'],
  ['crop damaged due to heavy rain', 'crop_loss_relief|pmfby', 'crop_loss_relief pmfby'],
  ['शेतकरी अपघात', 'gopinath_munde_accident'],
  ['शेतकऱ्याचा सर्पदंशाने मृत्यू झाला', 'gopinath_munde_accident'],
  ['शेतात विजेचा धक्का लागून शेतकरी मेला', 'gopinath_munde_accident', 'nfbs pmsby'],
  ['shetkari apghat vima', 'gopinath_munde_accident', 'pmsby'],
  ['किसान की दुर्घटना में मौत', 'gopinath_munde_accident', 'pmsby nfbs'],
  ['शेतीसाठी सोलर पंप पाहिजे', 'magel_tyala_saur_pump'],
  ['magel tyala saur pump', 'magel_tyala_saur_pump'],
  ['शेती पंपाचे वीज बिल माफ', 'baliraja_free_power'],
  ['कृषी पंपाचे लाईट बिल', 'baliraja_free_power'],
  ['ट्रॅक्टर अनुदान', 'mahadbt_farmer'],
  ['tractor subsidy for farmer', 'mahadbt_farmer'],
  ['फळबाग लागवड अनुदान', 'mahadbt_farmer'],
  ['दलित शेतकऱ्याला विहीर अनुदान', 'ambedkar_krishi_swavalamban', 'birsa_munda_krishi_kranti'],
  ['आदिवासी शेतकऱ्याला नवीन विहीर', 'birsa_munda_krishi_kranti', 'ambedkar_krishi_swavalamban'],
  ['sc farmer well subsidy', 'ambedkar_krishi_swavalamban'],
  ['कर्जमाफी कधी मिळणार', 'ahilyadevi_karjmukti'],
  ['shetkari karj mafi yadi', 'ahilyadevi_karjmukti'],
  ['किसान कर्ज माफी', 'ahilyadevi_karjmukti'],
  ['पीक कर्ज बिनव्याजी', 'crop_loan_interest', 'ahilyadevi_karjmukti'],
  ['kisan credit card banvaycha ahe', 'crop_loan_interest'],
  ['शेतकऱ्याला म्हातारपणी पेन्शन', 'pm_kisan_maandhan'],
  ['किसान पेंशन योजना', 'pm_kisan_maandhan'],
  ['गावातील शेतकऱ्यांसाठी योजना', 'pm_kisan|namo_shetkari|pmfby|mahadbt_farmer', 'crop_loan_interest crop_loss_relief magel_tyala_saur_pump'],
  // --- housing ---
  ['gharkul pahije', 'pmay_g', 'pmay_u', 'sarpanch'],
  ['घरकुल पाहिजे', 'pmay_u', 'pmay_g', 'corporator'],
  ['बेघर कुटुंबाला घर', 'pmay_g|pmay_u', HOUSE],
  ['कच्चे घर आहे, पक्के घर हवे', 'pmay_g|pmay_u', HOUSE],
  ['गरीब परिवार को पक्का मकान', 'pmay_g|pmay_u', HOUSE],
  ['house for a poor family', 'pmay_g|pmay_u', HOUSE],
  ['प्रधानमंत्री आवास योजना ग्रामीण', 'pmay_g'],
  ['pm awas yojana urban', 'pmay_u'],
  ['गावातील गरीब लोकांना घरकुल', 'pmay_g', 'ramai shabari modi_awas', 'sarpanch'],
  ['दलित कुटुंबाला घरकुल', 'ramai'],
  ['बौद्ध समाजासाठी घरकुल योजना', 'ramai'],
  ['दलित वस्तीतील कुटुंबांना घरकुल', 'ramai', '', 'sarpanch'],
  ['आदिवासी कुटुंबाला घरकुल', 'shabari'],
  ['shabari gharkul yojana', 'shabari'],
  ['धनगर समाजासाठी घरकुल', 'ahilyadevi_holkar_gharkul'],
  ['ओबीसी कुटुंबांसाठी घरकुल', 'modi_awas'],
  ['मोदी आवास योजना', 'modi_awas'],
  ['भटक्या जमातीसाठी घरकुल', 'yashwantrao_mukta_vasahat'],
  ['banjara samajasathi gharkul', 'yashwantrao_mukta_vasahat'],
  ['घरकुलासाठी जागा नाही', 'pdu_jaga_kharedi'],
  ['gharkul sathi plot kharedi', 'pdu_jaga_kharedi'],
  ['घराच्या छतावर सोलर बसवायचे', 'pm_surya_ghar'],
  ['rooftop solar subsidy', 'pm_surya_ghar'],
  ['घरासाठी सोलर पॅनल अनुदान', 'pm_surya_ghar'],
  // --- health ---
  ['दवाखान्याचा खर्च', 'pmjay|mjpjay', HEALTH_ALL],
  ['आयुष्मान कार्ड कसे काढायचे', 'pmjay'],
  ['ayushman card banvaycha ahe', 'pmjay'],
  ['मोफत ऑपरेशन करायचे आहे', 'mjpjay|pmjay', HEALTH_ALL],
  ['साहेब माझ्या वडिलांचे ऑपरेशन आहे, पैसे नाहीत', 'mjpjay|pmjay|cm_relief_fund', HEALTH_ALL],
  ['कॅन्सरच्या उपचारासाठी पैसे', 'cm_relief_fund', 'pmjay mjpjay'],
  ['किडनी खराब आहे डायलिसिस करायचे', 'pmndp_dialysis', 'cm_relief_fund'],
  ['dialysis free kuthe milel', 'pmndp_dialysis'],
  ['70 वर्षांवरील आजोबांना आयुष्मान कार्ड', 'ayushman_vay_vandana', 'pmjay'],
  ['vay vandana card', 'ayushman_vay_vandana'],
  ['गरोदर महिलेला मदत', 'pmmvy|jsy_jssk', 'pmmvy jsy_jssk'],
  ['सरकारी दवाखान्यात मोफत डिलिव्हरी', 'jsy_jssk'],
  ['delivery ka kharcha', 'jsy_jssk|pmmvy', 'jsy_jssk pmmvy'],
  ['लहान मुलाच्या हृदयाचे ऑपरेशन', 'rbsk', 'mjpjay pmjay cm_relief_fund'],
  ['मुख्यमंत्री सहायता निधीसाठी अर्ज', 'cm_relief_fund'],
  ['इलाज के लिए पैसे नहीं हैं', 'pmjay|mjpjay|cm_relief_fund', HEALTH_ALL],
  ['गरीबों के लिए मुफ्त इलाज', 'pmjay|mjpjay', HEALTH_ALL],
  ['free treatment in hospital', 'pmjay|mjpjay', HEALTH_ALL],
  ['upcharasathi madat', 'pmjay|mjpjay|cm_relief_fund', HEALTH_ALL],
  // --- women and girls ---
  ['लाडकी बहीण केवायसी', 'ladki_bahin'],
  ['ladki bahin che paise aale nahi', 'ladki_bahin'],
  ['महिलांना दरमहा 1500 रुपये', 'ladki_bahin'],
  ['ladki bahin yojna', 'ladki_bahin'],
  ['मुलगी जन्मली तर कोणती योजना', 'lek_ladki', 'sukanya'],
  ['मुलीच्या जन्मानंतर पैसे मिळतात ती योजना', 'lek_ladki', 'sukanya'],
  ['lek ladki yojana form', 'lek_ladki'],
  ['मुलीसाठी बचत खाते', 'sukanya'],
  ['बेटी के लिए बचत खाता', 'sukanya'],
  ['मुलीच्या शिक्षणासाठी मदत', 'girls_free_higher_education', 'lek_ladki sukanya post_matric shahu_fee_reimbursement !rbsk'],
  ['मुलीच्या शिक्षणाचा खर्च', 'girls_free_higher_education', 'lek_ladki sukanya post_matric shahu_fee_reimbursement !rbsk'],
  ['लड़की की पढ़ाई के लिए मदद', 'girls_free_higher_education', 'lek_ladki sukanya post_matric !rbsk'],
  ['scholarship for girls', 'girls_free_higher_education', 'post_matric'],
  ['मुलींना मोफत उच्च शिक्षण', 'girls_free_higher_education'],
  ['गॅस कनेक्शन पाहिजे', 'ujjwala'],
  ['मोफत गॅस सिलेंडर', 'ujjwala'],
  ['ujwala gas', 'ujjwala'],
  ['महिलांना एसटी प्रवासात सवलत', 'st_mahila_sanman'],
  ['शाळेच्या मुलींना मोफत एसटी पास', 'st_mahila_sanman'],
  ['महिला बचत गटाला कर्ज', 'umed_shg'],
  ['lakhpati didi', 'umed_shg'],
  ['गरोदरपणात पैसे मिळणारी योजना', 'pmmvy', 'jsy_jssk'],
  ['मातृ वंदना', 'pmmvy'],
  ['pregnant woman money', 'pmmvy|jsy_jssk', 'pmmvy jsy_jssk'],
  ['विधवा महिलेला पेन्शन', 'sgnay', WIDOW],
  ['परित्यक्ता महिलेला मदत', 'sgnay'],
  ['गावातील विधवा महिलांसाठी', 'sgnay', WIDOW],
  ['विधवा पेंशन कैसे मिलेगी', 'sgnay|indira_gandhi_pensions', WIDOW],
  ['vidva pension', 'sgnay', WIDOW],
  ['pension for widow', 'sgnay', WIDOW],
  ['महिलेला व्यवसायासाठी कर्ज', 'stand_up_india|umed_shg', 'mudra stand_up_india umed_shg cmegp'],
  // --- pension and support ---
  ['वृद्ध आईला पेन्शन', 'shravanbal', OLD_AGE],
  ['आजोबांना पेन्शन चालू करायची आहे', 'shravanbal', OLD_AGE],
  ['म्हाताऱ्या माणसाला पेन्शन', 'shravanbal', OLD_AGE],
  ['बुजुर्ग को पेंशन', 'shravanbal|indira_gandhi_pensions', OLD_AGE],
  ['बुढ़ापा पेंशन', 'shravanbal|indira_gandhi_pensions', OLD_AGE],
  ['vrudh pension', 'shravanbal', OLD_AGE],
  ['old age pension for my father', 'shravanbal|indira_gandhi_pensions', OLD_AGE],
  ['shravan bal yojna', 'shravanbal'],
  ['sanjay gandi niradhar', 'sgnay'],
  ['निराधार महिलेला मानधन', 'sgnay', WIDOW],
  ['अनाथ मुलाला दरमहा मदत', 'bal_sangopan', 'sgnay'],
  ['bal sangopan yojana', 'bal_sangopan'],
  ['आई वडील नसलेल्या मुलासाठी योजना', 'bal_sangopan'],
  ['घरातील कमावता माणूस वारला', 'nfbs', '!pmay_g !pmay_u'],
  ['कुटुंब प्रमुखाचा मृत्यू झाला, मदत पाहिजे', 'nfbs'],
  ['atal pension yojana', 'apy'],
  ['साठ वर्षांनंतर पेन्शन मिळेल अशी बचत', 'apy|pm_sym|pm_kisan_maandhan', 'apy pm_sym pm_kisan_maandhan'],
  ['इंदिरा गांधी पेन्शन', 'indira_gandhi_pensions'],
  ['bpl widow pension', 'indira_gandhi_pensions|sgnay', WIDOW],
  ['apang pension', 'sgnay|indira_gandhi_pensions', WIDOW],
  ['दिव्यांग व्यक्तीला पेन्शन', 'sgnay|indira_gandhi_pensions', WIDOW],
  ['आमच्या आईला पेन्शन चालू करायची आहे', 'shravanbal|sgnay', OLD_AGE + ' sgnay'],
  // --- insurance ---
  ['20 रुपयांचा अपघात विमा', 'pmsby'],
  ['अपघात विमा', 'pmsby'],
  ['जीवन विमा 436 रुपये', 'pmjjby'],
  ['life insurance scheme', 'pmjjby'],
  ['बँक खात्यातून विम्याचे पैसे कापले', 'pmjjby|pmsby', 'pmjjby pmsby'],
  ['accident insurance claim after death', 'pmsby', 'pmjjby gopinath_munde_accident'],
  ['जीवन ज्योती विमा क्लेम', 'pmjjby'],
  // --- students ---
  ['मुलाला शिष्यवृत्ती', 'post_matric', STUDY],
  ['mulila scholarship', 'girls_free_higher_education|post_matric', STUDY],
  ['कॉलेजची फी माफ', 'girls_free_higher_education|shahu_fee_reimbursement|post_matric', STUDY],
  ['इंजिनिअरिंग फी परतावा', 'shahu_fee_reimbursement', STUDY],
  ['ओपन प्रवर्गातील विद्यार्थ्यांना शिष्यवृत्ती', 'shahu_fee_reimbursement'],
  ['होस्टेलसाठी भत्ता', 'punjabrao_hostel_allowance', 'swadhar'],
  ['वसतिगृहात प्रवेश मिळाला नाही', 'swadhar', 'punjabrao_hostel_allowance'],
  ['swadhar yojana', 'swadhar'],
  ['शिक्षणासाठी कर्ज', 'pm_vidyalaxmi'],
  ['education loan without guarantee', 'pm_vidyalaxmi'],
  ['आठवीच्या मुलांसाठी शिष्यवृत्ती परीक्षा', 'nmmss', 'post_matric'],
  ['nmms scholarship', 'nmmss'],
  ['एससी विद्यार्थ्यांना शिष्यवृत्ती', 'post_matric', 'swadhar'],
  ['आदिवासी पाड्यावरील मुलांना शिष्यवृत्ती', 'post_matric', ''],
  ['छात्रवृत्ति', 'post_matric', STUDY + ' nmmss'],
  ['scholarshp', 'post_matric', STUDY + ' nmmss'],
  // --- self-employment ---
  ['दुकानासाठी कर्ज', 'mudra'],
  ['बिना गारंटी लोन चाहिए', 'mudra', 'pm_vidyalaxmi stand_up_india svanidhi'],
  ['धंदा सुरू करायला कर्ज', 'mudra|cmegp', 'mudra cmegp stand_up_india annasaheb_patil'],
  ['छोटे व्यापार के लिए लोन', 'mudra', 'cmegp svanidhi'],
  ['loan for small business', 'mudra', 'cmegp stand_up_india'],
  ['mudra lon', 'mudra'],
  ['हातगाडीवाल्याला कर्ज', 'svanidhi'],
  ['फेरीवाल्यांसाठी योजना', 'svanidhi'],
  ['भाजीपाला विकणाऱ्यांना कर्ज', 'svanidhi'],
  ['sutar lohar yojana', 'vishwakarma'],
  ['शिंपी काम करणाऱ्याला मदत', 'vishwakarma'],
  ['कारागिरांसाठी योजना', 'vishwakarma'],
  ['उद्योग सुरू करण्यासाठी अनुदान', 'cmegp', 'mudra stand_up_india'],
  ['cmegp loan', 'cmegp'],
  ['मराठा तरुणांना कर्जाचे व्याज परत', 'annasaheb_patil'],
  ['अण्णासाहेब पाटील महामंडळ कर्ज', 'annasaheb_patil'],
  ['महिला उद्योजक कर्ज', 'stand_up_india', 'mudra umed_shg cmegp'],
  ['stand up india loan', 'stand_up_india'],
  ['स्वयंरोजगारासाठी कर्ज', 'mudra|cmegp', 'mudra cmegp annasaheb_patil stand_up_india'],
  // --- workers ---
  ['gavandi kamgar card', 'bocw'],
  ['labour card banvana hai', 'bocw|eshram', 'bocw eshram'],
  ['मजदूर कार्ड बनवाना है', 'bocw|eshram', 'bocw eshram'],
  ['ई श्रम कार्ड', 'eshram'],
  ['घरकाम करणाऱ्या महिलांसाठी योजना', 'eshram'],
  ['मजुरांना पेन्शन', 'pm_sym'],
  ['shram yogi mandhan', 'pm_sym'],
  ['रोजगार हमीचे काम पाहिजे', 'vb_g_ram_g'],
  ['जॉब कार्ड काढायचे आहे', 'vb_g_ram_g'],
  ['मनरेगाची मजुरी मिळाली नाही', 'vb_g_ram_g'],
  ['शेतमजुरांसाठी योजना', 'eshram', 'vb_g_ram_g gopinath_munde_accident pm_sym'],
  ['बांधकाम कामगारांना भांडी संच', 'bocw'],
  // --- persons with disability ---
  ['अपंग व्यक्तीला मदत', 'udid|adip|sgnay', 'udid adip sgnay indira_gandhi_pensions !divyang_vivah'],
  ['अपंग प्रमाणपत्र काढायचे', 'udid'],
  ['udid card kase kadhave', 'udid'],
  ['अपंग व्यक्तीला तीनचाकी सायकल', 'adip'],
  ['कर्णबधिर मुलासाठी कानाचे मशीन', 'adip'],
  ['divyang vivah anudan', 'divyang_vivah'],
  ['अपंग मुलाचे लग्न', 'divyang_vivah'],
  ['विकलांग को व्हीलचेयर', 'adip', 'rashtriya_vayoshri'],
  ['help for disabled person', 'udid|adip|sgnay', 'udid adip sgnay indira_gandhi_pensions !divyang_vivah'],
  // --- senior citizens ---
  ['ज्येष्ठ नागरिकांना एसटी मोफत प्रवास', 'st_senior_concession'],
  ['75 वर्षांवरील लोकांना एसटी प्रवास', 'st_senior_concession'],
  ['आजीला काठी आणि श्रवणयंत्र', 'rashtriya_vayoshri'],
  ['walker and hearing aid for old people', 'rashtriya_vayoshri'],
  ['ज्येष्ठ नागरिकांसाठी योजना', 'shravanbal|rashtriya_vayoshri|st_senior_concession|ayushman_vay_vandana', OLD_AGE + ' rashtriya_vayoshri st_senior_concession ayushman_vay_vandana'],
  // --- youth and skills ---
  ['बेरोजगार तरुणांना नोकरी', 'pm_internship|pmkvy', 'pm_internship pmkvy'],
  ['मोफत कौशल्य प्रशिक्षण', 'pmkvy'],
  ['internship yojana', 'pm_internship'],
  ['ITI pass mulala training', 'pmkvy|pm_internship', 'pmkvy pm_internship'],
  ['skill training for youth', 'pmkvy', 'pm_internship'],
  // --- ration and documents ---
  ['रेशन कार्ड नवीन काढायचे', 'ration_card'],
  ['रेशन कार्डमध्ये नाव वाढवणे', 'ration_card'],
  ['rashan card me naam jodna', 'ration_card'],
  ['राशन कार्ड बनवाना है', 'ration_card'],
  ['मोफत धान्य मिळत नाही', 'pmgkay'],
  ['free ration', 'pmgkay'],
  ['अंत्योदय कार्ड', 'pmgkay', 'ration_card'],
  // --- long spoken sentences, typing mistakes, Marathi and Hindi in English letters ---
  ['साहेब आमच्या गावातील एका विधवा बाईला पेन्शन मिळत नाही', 'sgnay', WIDOW],
  ['माझ्या आईचे वय 70 वर्ष आहे, तिला उपचारासाठी कार्ड पाहिजे', 'ayushman_vay_vandana', 'pmjay mjpjay'],
  ['वडिलांचा अपघातात मृत्यू झाला, घरात कमावणारे कोणी नाही', 'nfbs', 'pmsby pmjjby gopinath_munde_accident'],
  ['मुलगा बारावी पास आहे, कॉलेजसाठी शिष्यवृत्ती पाहिजे', 'post_matric', STUDY + ' punjabrao_hostel_allowance'],
  ['बारावी नंतर शिष्यवृत्ती', 'post_matric', STUDY],
  ['आमच्या वस्तीतील महिलांना गॅस मिळाला नाही', 'ujjwala'],
  ['पतीचे निधन झाले, मुलांना शिकवायचे आहे', 'sgnay', WIDOW + ' bal_sangopan'],
  ['नवरा वारला, घर चालवायला पैसे नाहीत', 'sgnay', WIDOW + ' nfbs'],
  ['पीएम किसानचे पैसे बंद झाले', 'pm_kisan', 'namo_shetkari'],
  ['डिलिव्हरीनंतर पैसे मिळतात का', 'pmmvy|jsy_jssk', 'pmmvy jsy_jssk'],
  ['बाळंतपणासाठी सरकारी मदत', 'jsy_jssk|pmmvy', 'jsy_jssk pmmvy'],
  ['गरीब कुटुंबाला मोफत धान्य', 'pmgkay'],
  ['मोफत रेशन बंद झाले', 'pmgkay'],
  ['सौर पंपासाठी अर्ज', 'magel_tyala_saur_pump'],
  ['कर्णबधिर', 'udid', 'adip'],
  ['अंध व्यक्तीसाठी योजना', 'udid|adip|sgnay', 'udid adip sgnay indira_gandhi_pensions'],
  ['मतिमंद मुलासाठी योजना', 'udid|adip', 'udid adip sgnay indira_gandhi_pensions'],
  ['नाभिक समाजासाठी योजना', 'vishwakarma'],
  ['दूध डेअरीसाठी कर्ज', 'mudra', 'cmegp annasaheb_patil stand_up_india'],
  ['मेरी माँ को वृद्धा पेंशन चाहिए', 'shravanbal|indira_gandhi_pensions', OLD_AGE],
  ['गांव की गरीब महिलाओं के लिए गैस कनेक्शन', 'ujjwala'],
  ['किसान को ट्रैक्टर पर सब्सिडी', 'mahadbt_farmer'],
  ['बेटी की पढ़ाई का खर्च', 'girls_free_higher_education', 'lek_ladki sukanya post_matric !rbsk'],
  ['विकलांग प्रमाण पत्र बनवाना है', 'udid'],
  ['दिव्यांग बच्चों के लिए योजना', 'udid|adip', 'udid adip sgnay indira_gandhi_pensions rbsk'],
  ['mazya aaila pension pahije', 'shravanbal|sgnay', OLD_AGE + ' sgnay'],
  ['shetkari pension yojana', 'pm_kisan_maandhan'],
  ['mulgi zali tar kahi yojana ahe ka', 'lek_ladki', 'sukanya'],
  ['gas connection pahije', 'ujjwala'],
  ['apang praman patra', 'udid'],
  ['kamgar nondani kashi karaychi', 'bocw', 'eshram'],
  ['ration card madhe nav add karayche', 'ration_card'],
  ['free operation yojana', 'mjpjay|pmjay', HEALTH_ALL],
  ['vidhwa mahila yojana', 'sgnay', WIDOW],
  ['jeshtha nagrik yojna', 'shravanbal|rashtriya_vayoshri|st_senior_concession|ayushman_vay_vandana', OLD_AGE + ' rashtriya_vayoshri st_senior_concession ayushman_vay_vandana'],
  ['pik vima yadi', 'pmfby'],
  ['gharkul yadit nav nahi', 'pmay_g', 'pmay_u ramai shabari modi_awas', 'sarpanch'],
  ['ayushyaman card', 'pmjay'],
  ['ladaki bahin', 'ladki_bahin'],
  ['sanjay gandhi yojana form', 'sgnay'],
  ['shetkaryala solar pump', 'magel_tyala_saur_pump'],
  ['vij bill maaf shetkari', 'baliraja_free_power'],
  ['karjmafi yadi madhe nav nahi', 'ahilyadevi_karjmukti'],
  ['bachat gat loan', 'umed_shg'],
  ['tailor la shilai machine', 'vishwakarma'],
  ['berojgar mulana naukri', 'pm_internship|pmkvy', 'pm_internship pmkvy'],
  ['ITI zalelya mulana apprentice', 'pm_internship', 'pmkvy'],
  ['घर पाहिजे', 'pmay_g', 'ramai shabari modi_awas', 'sarpanch'],
  ['माझ्या आजीला पेन्शन मिळत नाही', 'shravanbal', OLD_AGE],
  ['वडील 72 वर्षांचे आहेत, दवाखान्यासाठी मदत', 'ayushman_vay_vandana', HEALTH_ALL],
  ['आदिवासी विद्यार्थ्यांना वसतिगृह', 'post_matric', ''],
  ['मुलाला इंजिनिअरिंगसाठी कर्ज', 'pm_vidyalaxmi'],
  ['शेतकऱ्याच्या मुलाला शिष्यवृत्ती', 'punjabrao_hostel_allowance', STUDY],
  ['गरीब महिलेला शिलाई मशीन', 'vishwakarma'],
  ['पीक विम्याचे पैसे आले नाहीत', 'pmfby'],
  ['विजेचा शॉक लागून मृत्यू', 'gopinath_munde_accident', 'pmsby nfbs'],
  ['कुक्कुटपालन व्यवसाय कर्ज', 'mudra'],
  ['बेरोजगार भत्ता', 'vb_g_ram_g', 'pm_internship pmkvy'],
  ['कोरोनामध्ये आई वडील गेले', 'bal_sangopan'],
  ['कर्करोगाचा उपचार', 'cm_relief_fund'],
  ['हृदयरोग उपचार मोफत', 'pmjay|mjpjay', HEALTH_ALL],
  ['गर्भवती महिलांना पोषण आहार', 'pmmvy', 'jsy_jssk'],
  ['lahan mulanna mofat upchar', 'rbsk', HEALTH_ALL],
  ['aajobanna pension', 'shravanbal', OLD_AGE],
  ['mulinsathi yojana', 'lek_ladki', 'sukanya girls_free_higher_education'],
  ['widow ko pension kaise milegi', 'sgnay', WIDOW],
  ['महिलाओं के लिए योजना', 'ladki_bahin|lek_ladki|pmmvy|ujjwala', 'ladki_bahin lek_ladki pmmvy ujjwala sukanya st_mahila_sanman umed_shg'],
  ['मजदूरों के लिए योजना', 'bocw|eshram|pm_sym', 'bocw eshram pm_sym vb_g_ram_g'],
  ['pension scheme for old parents', 'shravanbal|indira_gandhi_pensions', OLD_AGE + ' sgnay !bal_sangopan'],
  ['loan for girls education', 'girls_free_higher_education|pm_vidyalaxmi', 'girls_free_higher_education pm_vidyalaxmi'],
  ['free gas for poor women', 'ujjwala'],
  ['my father died in accident', 'nfbs|pmsby', 'nfbs pmsby'],
  ['ration card name delete', 'ration_card'],
  // --- a public work for some people: the work, not a scheme for a person ---
  ['शेतकऱ्यांसाठी शेत रस्ता', ''], ['महिलांसाठी सार्वजनिक शौचालय', ''], ['विद्यार्थ्यांसाठी अभ्यासिका', ''], ['ज्येष्ठ नागरिकांसाठी विरंगुळा केंद्र', ''],
  ['दिव्यांगांसाठी रॅम्प', ''], ['दलित वस्तीत रस्ता', ''], ['आदिवासी पाड्यात पाणी', ''], ['तांड्यावर रस्ता', ''], ['प्राथमिक आरोग्य केंद्राची इमारत', ''],
  ['सरकारी दवाखान्याची इमारत', ''], ['दुकान गाळे बांधकाम', ''], ['गावात सोलर पथदिवे', ''], ['स्मशानभूमीत पाणी', ''], ['गावात बोअरवेल', ''],
  ['मुलीचं लग्न आहे, मदत पाहिजे', ''], ['शेतकऱ्यांना शेतात जाण्यासाठी पाणंद रस्ता', ''], ['we want a library and study room for students', ''],
  ['ग्रामपंचायत इमारतीवर सोलर पॅनल', ''], ['आपत्ती व्यवस्थापन साहित्य', ''], ['जिल्हा परिषद शाळा इमारत दुरुस्ती', ''], ['internal road repair in ward 12', ''],
  ['घर घर नल से जल', ''], ['नवबौद्ध समाजासाठी सभागृह', ''], ['धनगर वाड्यात रस्ता', ''],
  // places and statues named after leaders are not the schemes named after them
  ['संजय गांधी नगरात रस्ता', ''], ['इंदिरा नगर मध्ये गटार', ''], ['महात्मा फुले उद्यान', ''], ['शिवाजी महाराज पुतळा', ''], ['छत्रपती शिवाजी महाराज', ''],
  ['डॉ. बाबासाहेब आंबेडकर पुतळा', ''], ['अहिल्यादेवी होळकर स्मारक', ''], ['राम मंदिर', ''], ['गावात सार्वजनिक विहीर', ''], ['पालक सभा', ''],
  // a work and a person in one request: both
  ['गावात रस्ता आणि घरकुल', 'pmay_g', 'ramai shabari modi_awas', 'sarpanch'],
  // --- public works only, greetings and plain requests: no scheme for a person ---
  ['गावात रस्ता', ''], ['स्मशानभूमी शेड', ''], ['please help', ''], ['नमस्कार साहेब', ''], ['मदत पाहिजे', ''], ['साहेब काम आहे', ''],
  ['hello sir', ''], ['ग्रामपंचायत इमारत', ''], ['अंगणवाडी इमारत दुरुस्ती', ''], ['शाळेची संरक्षक भिंत', ''], ['हायमास्ट दिवा', ''],
  ['सौर पथदिवे', ''], ['शेत रस्ता', ''], ['जिल्हा रुग्णालयाची इमारत', ''], ['सामाजिक सभागृह', ''], ['बस स्टॉप शेड', ''],
  ['व्यायामशाळा', ''], ['धन्यवाद', ''], ['काय चालू आहे', ''], ['कृपया मदत करा', ''],
  // === second pass: fresh questions written without looking at the table above (village speech, Hinglish, voice mistakes, two needs) ===
  // --- farmers ---
  ['आमच्या भावाचे पीएम किसानचे दोन हप्ते आले नाहीत', 'pm_kisan', 'namo_shetkari'],
  ['kisan samman nidhi ka ekyc kaise kare', 'pm_kisan', 'namo_shetkari'],
  ['खरीप हंगामाचा पीक विमा कुठे भरायचा', 'pmfby'],
  ['पुरात शेत वाहून गेले, पंचनामा झाला पण मदत नाही', 'crop_loss_relief', 'pmfby'],
  ['शेतकऱ्याला साप चावला आणि तो वारला', 'gopinath_munde_accident', 'nfbs pmsby !pmgkay !ration_card'],
  ['thibak sinchan sathi anudan pahije', 'mahadbt_farmer'],
  ['विहिरीवर सोलर मोटर बसवायची आहे शेतासाठी', 'magel_tyala_saur_pump'],
  ['kisan credit card ka loan byaj mafi', 'crop_loan_interest', 'ahilyadevi_karjmukti'],
  ['थकीत पीक कर्ज माफ होईल का', 'ahilyadevi_karjmukti', 'crop_loan_interest'],
  ['शेतकऱ्याला 60 वर्षानंतर पेन्शन', 'pm_kisan_maandhan', 'apy pm_sym'],
  // --- housing ---
  ['आमचे घर कुडाचे आहे, पक्के घर बांधायला मदत', 'pmay_g', 'ramai shabari modi_awas yashwantrao_mukta_vasahat ahilyadevi_holkar_gharkul', 'sarpanch'],
  ['शहरात भाड्याने राहतो, स्वतःचे घर नाही', 'pmay_u', 'pmay_g !pm_surya_ghar', 'corporator'],
  ['मातंग समाजाच्या कुटुंबाला घरकुल', 'ramai'],
  ['कातकरी कुटुंबांसाठी घरकुल योजना', 'shabari'],
  ['पारधी समाजाला घर', 'yashwantrao_mukta_vasahat'],
  ['घरकुल मंजूर झाले पण जागा नाही', 'pdu_jaga_kharedi', 'pmay_g'],
  ['वीज बिल जास्त येते, छतावर सौर पॅनल लावायचे', 'pm_surya_ghar'],
  ['pm awas ka paisa kab aayega', 'pmay_g|pmay_u', HOUSE + ' ramai shabari modi_awas'],
  // --- health ---
  ['आईच्या गुडघ्याचे ऑपरेशन करायचे आहे, खर्च परवडत नाही', 'mjpjay|pmjay', HEALTH_ALL],
  ['पेशंट ICU मध्ये आहे, बिल लाखात आहे', 'pmjay|mjpjay|cm_relief_fund', HEALTH_ALL],
  ['golden card kaise banaye', 'pmjay'],
  ['वडिलांना आठवड्यातून दोनदा डायलिसिस करावे लागते', 'pmndp_dialysis', 'cm_relief_fund'],
  ['कॅन्सर पेशंटला मुख्यमंत्री निधीतून मदत', 'cm_relief_fund'],
  ['बाळाला जन्मतः हृदयाला छिद्र आहे', 'rbsk', 'mjpjay pmjay cm_relief_fund'],
  ['गरोदर बाईला मोफत बाळंतपण आणि दवाखान्यात नेण्यासाठी गाडी', 'jsy_jssk', 'pmmvy'],
  ['mahatma phule yojana madhe konte hospital ahe', 'mjpjay', 'pmjay'],
  ['aajichya dolyache operation', 'mjpjay|pmjay', HEALTH_ALL + ' !shravanbal'],
  // --- women ---
  ['लाडकी बहीण योजनेचा हप्ता बंद झाला', 'ladki_bahin'],
  ['बहिणींना महिन्याला पंधराशे रुपये', 'ladki_bahin'],
  ['चुलीवर स्वयंपाक करते, गॅस नाही', 'ujjwala'],
  ['मुलीच्या नावाने पोस्टात खाते उघडायचे', 'sukanya'],
  ['शाळेत जाणाऱ्या मुलींना बसचा पास', 'st_mahila_sanman'],
  ['बचत गटातील महिलांना व्यवसाय प्रशिक्षण', 'umed_shg', 'pmkvy'],
  ['दुसरी मुलगी झाली, सरकारी पैसे मिळतात का', 'lek_ladki|pmmvy', 'lek_ladki pmmvy sukanya !umed_shg'],
  ['नवऱ्याने सोडून दिलेल्या बाईला दरमहा मदत', 'sgnay', 'indira_gandhi_pensions'],
  // --- pension ---
  ['आजोबा 68 वर्षांचे आहेत, महिन्याला पैसे मिळतील का', 'shravanbal', OLD_AGE],
  ['बूढ़े पिताजी के लिए पेंशन', 'shravanbal|indira_gandhi_pensions', OLD_AGE],
  ['घटस्फोटित महिलेला संजय गांधी योजना', 'sgnay'],
  ['अनाथ मुलांना महिन्याला 2250 रुपये', 'bal_sangopan'],
  ['घरचा कर्ता माणूस आजारपणात गेला, बीपीएल कार्ड आहे', 'nfbs', 'indira_gandhi_pensions sgnay !pmay_g !pmay_u'],
  ['nirdhar anudan yojana form', 'sgnay', OLD_AGE],
  ['atal pension me kitna jama karna padta hai', 'apy'],
  // --- insurance ---
  ['वर्षाला वीस रुपयांचा विमा', 'pmsby', 'pmjjby !pmfby'],
  ['bank khatyatun 436 rupaye kapale', 'pmjjby'],
  ['नवरा अपघातात गेला, बँकेत सुरक्षा विमा होता', 'pmsby', 'nfbs pmjjby sgnay'],
  ['jeevan jyoti bima claim kaise kare', 'pmjjby'],
  ['मुलाचा रस्ता अपघातात मृत्यू झाला, विमा मिळेल का', 'pmsby', 'pmjjby nfbs gopinath_munde_accident'],
  // --- students ---
  ['बीए करणाऱ्या मुलाला स्कॉलरशिप', 'post_matric', STUDY],
  ['मेडिकल कॉलेजची फी जास्त आहे, मुलीला सवलत', 'girls_free_higher_education', STUDY + ' !st_senior_concession'],
  ['ओबीसी विद्यार्थ्यांना फ्रीशिप', 'post_matric', STUDY],
  ['शेतकऱ्याच्या मुलाला हॉस्टेलचा खर्च', 'punjabrao_hostel_allowance', 'swadhar ' + STUDY],
  ['बौद्ध विद्यार्थ्याला वसतिगृह मिळाले नाही', 'swadhar', 'punjabrao_hostel_allowance'],
  ['nmms exam pass hone ke baad paise', 'nmmss'],
  ['इंजिनिअरिंगला ॲडमिशन झाले, बँक कर्ज देत नाही', 'pm_vidyalaxmi', STUDY + ' !mudra'],
  ['mahadbt scholarship form bharaycha ahe', 'post_matric|shahu_fee_reimbursement|girls_free_higher_education', STUDY + ' punjabrao_hostel_allowance swadhar nmmss pm_vidyalaxmi'],
  // --- business ---
  ['वडापावची गाडी लावायची आहे, भांडवल पाहिजे', 'svanidhi|mudra', 'svanidhi mudra'],
  ['किराणा दुकान टाकायला लोन', 'mudra'],
  ['kumbhar kam karnaryana toolkit', 'vishwakarma'],
  ['शेळीपालन व्यवसायासाठी कर्ज', 'mudra', 'cmegp annasaheb_patil stand_up_india'],
  ['तरुणाला उद्योग सुरू करायला 35 टक्के अनुदान', 'cmegp', '!mudra'],
  ['मराठा समाजाच्या मुलाला व्यवसाय कर्ज', 'annasaheb_patil', 'mudra'],
  ['सलून टाकायचे आहे, न्हावी समाजाचा आहे', 'vishwakarma', 'mudra'],
  // --- workers ---
  ['गवंडी काम करतो, कामगार कल्याण मंडळात नोंदणी', 'bocw'],
  ['घरकामगार बाईला ई श्रम कार्ड', 'eshram'],
  ['शेतमजुराला म्हातारपणी पेन्शन', 'pm_sym', 'apy pm_kisan_maandhan shravanbal'],
  ['गावात हाताला काम नाही, रोहयोचे काम सुरू करा', 'vb_g_ram_g'],
  ['delivery boy ka sarkari registration', 'eshram'],
  // --- disability ---
  ['पायाने अपंग आहे, कृत्रिम पाय पाहिजे', 'adip'],
  ['मूकबधिर मुलाचे प्रमाणपत्र', 'udid'],
  ['दोघेही अपंग आहेत, लग्नासाठी अनुदान', 'divyang_vivah'],
  ['अंध व्यक्तीला दरमहा पेन्शन', 'sgnay|indira_gandhi_pensions', WIDOW],
  ['viklang ko tricycle', 'adip'],
  // --- seniors ---
  ['आजोबांना ऐकू येत नाही, कानाचे यंत्र', 'rashtriya_vayoshri', 'adip !mahadbt_farmer'],
  ['ज्येष्ठांना एसटी तिकीट माफ', 'st_senior_concession'],
  ['बुजुर्गों को मुफ्त बस यात्रा', 'st_senior_concession'],
  ['आजीला दात बसवायचे आहेत, कवळी', 'rashtriya_vayoshri'],
  // --- youth ---
  ['बारावी झालेल्या मुलांना कंपनीत इंटर्नशिप', 'pm_internship'],
  ['शिलाई आणि ब्युटी पार्लरचा मोफत कोर्स', 'pmkvy', 'vishwakarma'],
  ['naukri ke liye training chahiye', 'pmkvy|pm_internship', 'pmkvy pm_internship'],
  ['आयटीआय नंतर अप्रेंटिसशिप', 'pm_internship', 'pmkvy'],
  // --- documents ---
  ['रेशन दुकानदार धान्य कमी देतो', 'pmgkay', 'ration_card'],
  ['लग्नानंतर सुनेचे नाव रेशन कार्डवर टाकायचे', 'ration_card'],
  ['पिवळे रेशन कार्ड कसे मिळेल', 'ration_card|pmgkay', 'ration_card pmgkay'],
  ['ration card hargaya duplicate chahiye', 'ration_card'],
  // --- two needs, long and rambling ---
  ['आईला पेन्शन आणि वडिलांना आयुष्मान कार्ड', 'shravanbal|sgnay pmjay|ayushman_vay_vandana', OLD_AGE + ' sgnay mjpjay ayushman_vay_vandana pmjay'],
  ['विधवा बाईला पेन्शन आणि मुलीला शिष्यवृत्ती', 'sgnay girls_free_higher_education|post_matric', WIDOW + ' ' + STUDY],
  ['गावात रस्ता करा आणि गरीब कुटुंबांना रेशन कार्ड', 'ration_card', 'pmgkay', 'sarpanch'],
  ['वस्तीत गटार आणि विधवांना पेन्शन', 'sgnay', WIDOW],
  ['साहेब नमस्कार, मी गावाकडून आलो आहे, माझे वडील शेतकरी होते ते मागच्या महिन्यात विहिरीत पडून वारले, आता घरी आई आणि आम्ही दोघे भाऊ, काही मदत मिळेल का', 'gopinath_munde_accident|nfbs', 'gopinath_munde_accident nfbs pmsby sgnay'],
  ['sir majhi mulgi 12 vi pass zali ahe tila engineering la admission ghyaycha ahe pan fee khup ahe kahi yojana ahe ka', 'girls_free_higher_education', STUDY + ' pm_vidyalaxmi !ladki_bahin'],
  // --- voice mistakes and Hinglish ---
  ['लाडकी बहिन योजना पैसे', 'ladki_bahin'],
  ['श्रावण बाल योजना', 'shravanbal'],
  ['आयुष्यमान भारत कार्ड', 'pmjay'],
  ['पी एम किसान', 'pm_kisan', 'namo_shetkari'],
  ['senior citizen ke liye free bus pass', 'st_senior_concession'],
  ['meri wife pregnant hai koi scheme', 'pmmvy|jsy_jssk', 'pmmvy jsy_jssk'],
  ['mere bhai ka accident ho gaya hospital me hai paise nahi', 'pmjay|mjpjay|cm_relief_fund', HEALTH_ALL],
  // --- no scheme ---
  // no scheme for a person
  ['बचत गटासाठी इमारत', ''], ['ज्येष्ठ नागरिक संघासाठी हॉल', ''], ['शेतकरी भवन बांधायचे आहे', ''], ['बस स्थानकावर महिलांसाठी हिरकणी कक्ष', ''],
  ['साहेब फोन उचला', ''], ['उद्या भेटायला येतो', ''], ['आरोग्य उपकेंद्राला संरक्षक भिंत', ''], ['रमाई नगर मध्ये पाण्याची पाईपलाईन', ''],
  ['दिव्यांगांसाठी शाळेत शौचालय', ''], ['रेशन दुकानासाठी गोडाऊन', ''],
  // === second pass, held out: written after the first fixes, to see that they carry over to other wording ===
  ['majhya vadilanna dialysis lagte paise nahit', 'pmndp_dialysis', 'cm_relief_fund'],
  ['सासूबाईंना पेन्शन चालू करायची आहे', 'shravanbal|sgnay', OLD_AGE + ' sgnay'],
  ['navra varla ata ghar kasa chalvaycha', 'sgnay', WIDOW + ' nfbs'],
  ['बाबांचे हार्टचे ऑपरेशन आहे', 'pmjay|mjpjay|cm_relief_fund', HEALTH_ALL],
  ['gharat koni kamavta nahi vadil gele', 'nfbs', 'sgnay'],
  ['mere pass ghar nahi hai, kachcha makan hai', 'pmay_g|pmay_u', HOUSE + ' ramai shabari modi_awas'],
  ['भाऊ ट्रक ड्रायव्हर होता, अपघातात गेला', 'pmsby|nfbs', 'pmsby nfbs pmjjby'],
  ['मुलाला दहावीनंतर आयटीआयला प्रवेश, फी भरायला पैसे नाहीत', 'post_matric|shahu_fee_reimbursement', STUDY + ' pmkvy pm_vidyalaxmi'],
  ['SC mulansathi hostel', 'swadhar', 'post_matric'],
  ['आदिवासी मुलांसाठी शिष्यवृत्ती', 'post_matric', STUDY],
  ['pregnant hai, sarkari hospital me delivery karni hai', 'jsy_jssk', 'pmmvy'],
  ['gaay mhashi ghenyasathi karj', 'mudra', 'cmegp annasaheb_patil stand_up_india'],
  ['पिठाची गिरणी टाकायची आहे, अनुदान आहे का', 'cmegp|mudra', 'cmegp mudra stand_up_india'],
  ['शिलाई मशीन मोफत मिळेल का', 'vishwakarma'],
  ['ऊसतोड कामगारांसाठी योजना', 'eshram|bocw', 'eshram bocw pm_sym'],
  ['majuranna kam pahije', 'vb_g_ram_g', 'eshram'],
  ['mazya bhavala nokri nahi, kahi training', 'pmkvy|pm_internship', 'pmkvy pm_internship'],
  ['अपंगांना मोटर तीनचाकी सायकल', 'adip'],
  ['अपंग असल्याचा दाखला कुठे मिळतो', 'udid'],
  ['old lady ko walker chahiye', 'rashtriya_vayoshri', 'adip'],
  ['75 वर्षांच्या आजोबांना एसटी मोफत', 'st_senior_concession'],
  ['ladki bahin yojnet nav nahi aale', 'ladki_bahin'],
  ['सिलेंडर कनेक्शन मोफत', 'ujjwala'],
  ['शेतात विहीर खोदायला अनुदान', 'ambedkar_krishi_swavalamban|birsa_munda_krishi_kranti', 'ambedkar_krishi_swavalamban birsa_munda_krishi_kranti mahadbt_farmer'],
  ['कांदा चाळीसाठी अनुदान', 'mahadbt_farmer'],
  ['ओला दुष्काळ जाहीर झाला, शेतकऱ्यांना मदत कधी', 'crop_loss_relief', 'pmfby'],
  ['pik karj bharle tari karjmafi milali nahi', 'ahilyadevi_karjmukti', 'crop_loan_interest'],
  ['घरावर सोलर लावायला सबसिडी', 'pm_surya_ghar'],
  ['घरकुलाचा पहिला हप्ता मिळाला नाही', 'pmay_g', HOUSE + ' ramai shabari modi_awas !pm_kisan', 'sarpanch'],
  ['रेशन कार्ड ऑनलाइन कसे काढायचे', 'ration_card'],
  ['राशन में गेहूं चावल नहीं मिल रहा', 'pmgkay', 'ration_card'],
  ['मुलीचा जन्म झाला, लेक लाडकी फॉर्म', 'lek_ladki'],
  ['गरोदर बायकोसाठी पैसे', 'pmmvy|jsy_jssk', 'pmmvy jsy_jssk'],
  ['बेघर आहोत, राहायला जागा नाही', 'pmay_g|pmay_u|pdu_jaga_kharedi', HOUSE + ' pdu_jaga_kharedi ramai shabari modi_awas'],
  ['विधवा महिलेला शिलाई मशीन', 'vishwakarma|sgnay', 'vishwakarma sgnay ' + WIDOW],
  ['दिव्यांग मुलाला शाळेत जायला सायकल', 'adip', 'udid'],
  // no scheme for a person
  ['मुलीच्या लग्नासाठी पैसे', ''], ['mulichya lagnasathi madat', ''], ['पालकमंत्र्यांचा कार्यक्रम', ''], ['ग्रामसभेत ठराव करायचा आहे', ''],
  ['सर, आमच्या भागात पाणी येत नाही', ''], ['अंगणवाडी सेविकांचे मानधन वाढवा', ''], ['महिला बचत गट भवन', ''], ['शेतकरी बचत गटासाठी गोदाम', ''],
  ['आठवडी बाजारात फेरीवाल्यांसाठी ओटे', ''],
];

// ---------------------------------------------------------------------------------------------------------------------
// Running
// ---------------------------------------------------------------------------------------------------------------------

const args = typeof process !== 'undefined' ? process.argv.slice(2) : [];
const verbose = args.includes('-v');
let fails = 0, checks = 0;
const fail = (msg: string) => { fails++; console.log('  FAIL ' + msg); };
const ok = (name: string, cond: boolean, detail = '') => { checks++; if (!cond) fail(name + (detail ? '  →  ' + detail : '')); else if (verbose) console.log('  ok   ' + name); };

const run = (text: string, o: Partial<FinderInput> = {}): FinderResult => findSchemes({ text, ...o }, { funds: FIXTURE_FUNDS });
const fids = (r: FinderResult) => r.funds.map((h) => h.fund.id);
const wids = (r: FinderResult) => r.works.map((w) => w.id);
const hit = (r: FinderResult, id: string) => r.funds.find((h) => h.fund.id === id);
const pos = (r: FinderResult, id: string) => fids(r).indexOf(id);
const RURAL_ONLY = FIXTURE_FUNDS.filter((f) => f.area.length === 1 && f.area[0] === 'rural').map((f) => f.id);
const URBAN_ONLY = FIXTURE_FUNDS.filter((f) => f.area.length === 1 && f.area[0] === 'urban').map((f) => f.id);
const none = (r: FinderResult, list: string[]) => !fids(r).some((id) => list.includes(id));
/** Own funds come before every fund that is not the office's own. */
const ownFirst = (r: FinderResult) => { const firstOther = r.funds.findIndex((h) => !h.own); return firstOther < 0 || r.funds.slice(firstOther).every((h) => !h.own); };

function main() {
  const known = new Set(WORK_TYPES.map((w) => w.id));

  console.log(`Scheme finder: ${CASES.length} requests, ${WORK_TYPES.length} kinds of work, ${FIXTURE_FUNDS.length} fixture funds`);

  // 0. The fixture and the cases are themselves in order
  for (const f of FIXTURE_FUNDS) for (const w of f.works) ok(`fixture ${f.id}: work id ${w} exists`, known.has(w));
  const covered = new Set(FIXTURE_FUNDS.flatMap((f) => f.works));
  for (const w of WORK_TYPES) ok(`fixture has a fund for ${w.id}`, covered.has(w.id));
  const perType = new Map<string, number>();
  for (const [text, top, also] of CASES) {
    for (const id of [...top.split('|'), ...(also ? also.split(' ') : [])]) ok(`case "${text}": id ${id} exists`, known.has(id));
    const first = top.split('|')[0];
    perType.set(first, (perType.get(first) ?? 0) + 1);
  }
  for (const w of WORK_TYPES) ok(`at least 4 requests for ${w.id}`, (perType.get(w.id) ?? 0) >= 4, `has ${perType.get(w.id) ?? 0}`);
  ok('at least 200 requests', CASES.length >= 200, String(CASES.length));

  // 1. Every request is understood
  let good = 0;
  for (const [text, top, also] of CASES) {
    const r = run(text);
    const got = wids(r);
    const tops = top.split('|');
    const need = also ? also.split(' ') : [];
    const fine = tops.includes(got[0]) && need.every((id) => got.includes(id)) && !r.general && r.funds.length > 0;
    checks++;
    if (fine) { good++; if (verbose) console.log(`  ok   ${text}  →  ${got.join(', ')}`); }
    else fail(`"${text}"  expected ${top}${also ? ' (+ ' + also + ')' : ''}  got ${got.join(', ') || 'nothing'}${r.funds.length ? '' : '  (no funds)'}   [${understand(text).map((u) => u.work.id + ':' + u.score.toFixed(1)).join(' ')}]`);
  }
  console.log(`  requests understood: ${good} of ${CASES.length}`);

  // 2. Words that are not a work: the usual routes, never an empty answer
  for (const text of UNKNOWN) {
    const r = run(text, { level: 'sarpanch' });
    ok(`"${text}" falls back to the usual routes`, r.general && r.works.length === 0 && r.funds.length >= 3, `general=${r.general} works=${wids(r)} funds=${r.funds.length}`);
    ok(`"${text}": usual routes are local and district routes only`, r.funds.every((h) => h.fund.kind !== 'state_scheme' && h.fund.kind !== 'central_scheme'));
    ok(`"${text}": own fund first in the usual routes`, r.funds[0]?.own === true && ownFirst(r));
  }
  {
    const r = run('', { level: 'mla' });
    ok('empty text still answers with the usual routes', r.general && r.funds.length > 0 && r.funds[0].fund.id === 'fx_mla_lad');
    const c = run('xyz abc', { level: 'corporator' });
    ok('usual routes for a corporator are city routes', c.general && c.funds[0]?.fund.id === 'fx_corporator_fund' && none(c, RURAL_ONLY));
    const n = run('xyz abc', {});
    ok('usual routes without an office level', n.general && n.funds.length >= 3 && n.funds.every((h) => !h.own));
    ok('usual routes leave out locality-only funds until a locality is chosen', n.funds.every((h) => !h.fund.community?.length));
    const s = run('xyz abc', { level: 'sarpanch', community: 'sc' });
    ok('usual routes with a chosen locality include its fund', !!hit(s, 'fx_sc_vasti') || !!hit(s, 'fx_dpdc_scp'), fids(s).join(' '));
  }

  // 3. Own fund first, for every office level
  const OWN: [Level, string, string[]][] = [
    ['sarpanch', 'गावात सिमेंट रस्ता करायचा आहे', ['fx_gp_own', 'fx_15fc']],
    ['gram_panchayat_member', 'पाण्याची टाकी', ['fx_15fc']],
    ['panchayat_samiti', 'अंगणवाडी इमारत', ['fx_ps_cess']],
    ['zilla_parishad', 'शाळेच्या वर्गखोल्या', ['fx_zp_cess']],
    ['corporator', 'ward madhe gutter', ['fx_corporator_fund']],
    ['mayor', 'footpath', ['fx_corporator_fund', 'fx_municipal_budget']],
    ['mla', 'open gym chahiye', ['fx_mla_lad']],
    ['mlc', 'public library', ['fx_mla_lad']],
    ['mp', 'bus stop shed', ['fx_mplads']],
  ];
  for (const [level, text, own] of OWN) {
    const r = run(text, { level });
    ok(`${level}: own fund first for "${text}"`, own.includes(r.funds[0]?.fund.id) && r.funds[0].own && ownFirst(r), fids(r).slice(0, 4).join(' '));
    ok(`${level}: every own fund that allows the work is marked`, own.every((id) => hit(r, id)?.own === true));
    ok(`${level}: own fund says so in its reasons`, r.funds[0]?.reasons.some((x) => /your own fund/i.test(x.en) && x.mr.length > 5 && x.hi.length > 5) === true);
  }
  {
    const r = run('गावात सिमेंट रस्ता', { level: 'mla' });
    ok('MLA: the district plan before a Gram Panchayat\'s own fund', pos(r, 'fx_dpdc_general') >= 0 && pos(r, 'fx_dpdc_general') < pos(r, 'fx_gp_own'), fids(r).join(' '));
    const s = run('गावात सिमेंट रस्ता', { level: 'sarpanch' });
    ok('Sarpanch: own Gram Panchayat fund still first', s.funds[0]?.fund.id === 'fx_gp_own' || s.funds[0]?.fund.id === 'fx_15fc');
  }
  for (const level of ['minister', 'party_office_bearer', 'other'] as Level[]) {
    const r = run('गावात सिमेंट रस्ता', { level });
    ok(`${level}: no own fund, still an answer`, r.funds.length > 3 && r.funds.every((h) => !h.own));
    ok(`${level}: local and district routes before large programmes`, ['local_body_fund', 'own_fund', 'district_plan'].includes(r.funds[0]?.fund.kind ?? ''), r.funds[0]?.fund.id);
  }

  // 4. A fund of another position is kept, with whom to ask
  {
    const r = run('गावात सिमेंट रस्ता करायचा आहे', { level: 'sarpanch' });
    const mla = hit(r, 'fx_mla_lad');
    ok('sarpanch sees the MLA fund', !!mla && !mla.own && mla.via === 'mla');
    ok('sarpanch is told to ask the MLA', !!mla?.reasons.some((x) => x.en === 'Ask your MLA to recommend it' && x.mr.includes('आमदारांना') && x.hi.includes('विधायक')));
    ok('sarpanch sees the MP fund through the MP', hit(r, 'fx_mplads')?.via === 'mp');
    ok('district plan before the big state programme for a small road', pos(r, 'fx_dpdc_general') >= 0 && pos(r, 'fx_dpdc_general') < pos(r, 'fx_2515'), fids(r).join(' '));
    ok('big programmes come after local routes', pos(r, 'fx_mgnrega') > pos(r, 'fx_nagari_suvidha'));
    ok('every fund has a reason in three languages', r.funds.every((h) => h.reasons.length > 0 && h.reasons.every((x) => x.en && x.mr && x.hi)));
    ok('reasons name the work', r.funds.some((h) => h.reasons.some((x) => /Internal village/.test(x.en))));
    ok('no long dashes in reasons', r.funds.every((h) => h.reasons.every((x) => !/[—–]/.test(x.en + x.mr + x.hi))));
    ok('citizen schemes stay out of a road request', r.citizen.length === 0, r.citizen.map((c) => c.scheme.id).join(' '));
  }

  // 5. Village and city
  {
    const s = run('रस्ता', { level: 'sarpanch' });
    ok('sarpanch: no city-only funds', none(s, URBAN_ONLY) && s.used?.area === 'rural', fids(s).join(' '));
    const c = run('रस्ता', { level: 'corporator' });
    ok('corporator: no village-only funds', none(c, RURAL_ONLY) && c.used?.area === 'urban', fids(c).join(' '));
    const m = run('रस्ता', { level: 'mla' });
    ok('MLA with no place chosen: both village and city funds', !none(m, RURAL_ONLY) && !none(m, URBAN_ONLY) && !m.used?.area);
    ok('MLA with no place chosen: one-place funds say so', hit(m, 'fx_2515')?.reasons.some((x) => /Only for villages/.test(x.en)) === true && hit(m, 'fx_nagarotthan')?.reasons.some((x) => /Only for towns/.test(x.en)) === true);
    const d = run('वॉर्डात रस्ता', { level: 'mla' });
    ok('"वॉर्डात" is read as city', d.detected?.area === 'urban' && none(d, RURAL_ONLY));
    const g = run('गावात रस्ता', { level: 'mla' });
    ok('"गावात" is read as village', g.detected?.area === 'rural' && none(g, URBAN_ONLY));
    const e = run('गावात रस्ता', { level: 'mla', area: 'urban' });
    ok('a chosen place wins over the words', e.used?.area === 'urban' && none(e, RURAL_ONLY));
    const a = run('रस्ता', { level: 'sarpanch', anyArea: true });
    ok('"village and city both" keeps every fund', !none(a, URBAN_ONLY) && !none(a, RURAL_ONLY) && !a.used?.area);
    const w = run('ward madhe gutter', { level: 'sarpanch' });
    ok('words win over the office level', w.used?.area === 'urban' && none(w, RURAL_ONLY));
    for (const [text, area] of [['village road', 'rural'], ['municipal garden', 'urban'], ['gram panchayat building', 'rural'], ['नगरपरिषद हद्दीत गटार', 'urban'], ['प्रभाग 4 मध्ये पथदिवे', 'urban'], ['शहर में पार्क', 'urban'], ['gaon me nali', 'rural'], ['वाडीवर पाणी', 'rural']] as [string, AreaType][]) {
      ok(`"${text}" is read as ${area}`, run(text).detected?.area === area, JSON.stringify(run(text).detected));
    }
  }

  // 6. Localities
  {
    const LOCAL = ['fx_sc_vasti', 'fx_dpdc_scp', 'fx_dalit_vasti_urban', 'fx_thakkar_bappa', 'fx_dpdc_tsp', 'fx_tanda', 'fx_minority_area'];
    const n = run('गावात रस्ता', { level: 'sarpanch' });
    const sc = hit(n, 'fx_sc_vasti');
    ok('no locality chosen: SC fund is shown, marked "only for"', !!sc && sc.onlyFor?.[0] === 'sc' && sc.reasons.some((x) => /^Only for: Scheduled Caste/.test(x.en) && x.mr.startsWith('फक्त यासाठी')));
    ok('no locality chosen: locality funds come after the general ones', LOCAL.every((id) => pos(n, id) < 0 || pos(n, id) > pos(n, 'fx_2515')), fids(n).join(' '));
    const s = run('गावात रस्ता', { level: 'sarpanch', community: 'sc' });
    ok('SC chosen: SC funds stay, without "only for"', !!hit(s, 'fx_sc_vasti') && !hit(s, 'fx_sc_vasti')?.onlyFor && !!hit(s, 'fx_dpdc_scp'));
    ok('SC chosen: funds of other localities are dropped', ['fx_thakkar_bappa', 'fx_dpdc_tsp', 'fx_tanda', 'fx_minority_area'].every((id) => !hit(s, id)));
    ok('SC chosen: SC funds come right after own funds', pos(s, 'fx_sc_vasti') < pos(s, 'fx_2515') && pos(s, 'fx_sc_vasti') < pos(s, 'fx_mla_lad') && s.funds[0].own, fids(s).join(' '));
    ok('SC chosen: reason says it is made for them', hit(s, 'fx_sc_vasti')?.reasons.some((x) => /^Made for: Scheduled Caste/.test(x.en)) === true);
    ok('SC chosen in a village: the city SC fund is dropped', !hit(s, 'fx_dalit_vasti_urban'));
    const d = run('दलित वस्तीत रस्ता', { level: 'sarpanch' });
    ok('"दलित वस्ती" is read as SC', d.detected?.community === 'sc' && !!hit(d, 'fx_sc_vasti') && !hit(d, 'fx_tanda') && wids(d)[0] === 'internal_road');
    const g = run('दलित वस्तीत रस्ता', { level: 'sarpanch', community: 'general' });
    ok('"General" chosen wins over the words: locality funds are dropped', g.used?.community === 'general' && !hit(g, 'fx_sc_vasti') && g.detected?.community === 'sc' && wids(g)[0] === 'internal_road');
    const o = run('दलित वस्तीत रस्ता', { level: 'sarpanch', community: 'st' });
    ok('another locality chosen wins over the words', !hit(o, 'fx_sc_vasti') && !!hit(o, 'fx_thakkar_bappa'));
    for (const [text, comm, fund] of [
      ['बौद्ध वस्तीत गटार', 'sc', 'fx_sc_vasti'], ['SC vasti road', 'sc', 'fx_sc_vasti'], ['आदिवासी पाड्यात पाणी', 'st', 'fx_thakkar_bappa'], ['tribal pada road', 'st', 'fx_thakkar_bappa'],
      ['तांड्यावर रस्ता', 'vjnt', 'fx_tanda'], ['banjara tanda madhe pani', 'vjnt', 'fx_tanda'], ['कब्रस्तान संरक्षक भिंत', 'minority', 'fx_minority_area'], ['मुस्लिम मोहल्ले में नाली', 'minority', 'fx_minority_area'],
      ['अल्पसंख्याक वस्तीत सभागृह', 'minority', 'fx_minority_area'],
    ] as [string, Community, string][]) {
      const r = run(text);
      ok(`"${text}" is read as ${comm} and brings ${fund}`, r.detected?.community === comm && !!hit(r, fund) && !hit(r, fund)?.onlyFor, JSON.stringify(r.detected) + ' ' + fids(r).slice(0, 5).join(' '));
    }
    const u = run('दलित वस्तीत गटार', { level: 'corporator' });
    ok('corporator, SC locality: the city SC fund, not the village one', !!hit(u, 'fx_dalit_vasti_urban') && !hit(u, 'fx_sc_vasti') && u.funds[0].fund.id === 'fx_corporator_fund');
    const p = run('', { level: 'sarpanch', community: 'vjnt', works: [] });
    ok('only a locality chosen (no words): its funds are offered', !!hit(p, 'fx_tanda'), fids(p).join(' '));
  }

  // 7. Picked by hand and removed by hand
  {
    const p = run('', { level: 'mla', works: ['gym'] });
    ok('a kind of work picked by hand is answered', !p.general && wids(p)[0] === 'gym' && p.funds[0].fund.id === 'fx_mla_lad' && !!hit(p, 'fx_krida'));
    const b = run('रस्ता', { level: 'mla', works: ['cctv'] });
    ok('picked work is added to what was typed', wids(b).includes('cctv') && wids(b).includes('internal_road'));
    const x = run('gavat pani nahi, navin borewell ani pani chi taki pahije', { skip: ['water_tank'] });
    ok('a removed kind of work stays out', !wids(x).includes('water_tank') && wids(x).includes('borewell_handpump'));
    const y = run('open gym', { skip: ['gym'] });
    ok('removing the only kind of work gives the usual routes', y.works.length === 0 && y.general && y.funds.length > 0);
  }

  // 8. A fund named in the words
  {
    const a = run('आमदार निधी', { level: 'sarpanch' });
    ok('"आमदार निधी" finds the MLA fund', !a.general && a.funds[0]?.fund.id === 'fx_mla_lad' && a.funds[0].named === true, fids(a).slice(0, 3).join(' '));
    const b = run('2515 मधून रस्ता', { level: 'sarpanch' });
    ok('"2515 मधून रस्ता" puts 2515 first', b.funds[0]?.fund.id === 'fx_2515' && wids(b)[0] === 'internal_road', fids(b).slice(0, 3).join(' '));
    const c = run('MPLADS', { level: 'mp' });
    ok('"MPLADS" finds the MP fund', c.funds[0]?.fund.id === 'fx_mplads' && c.funds[0].own);
    const d = run('15 व्या वित्त आयोगातून पाण्याची टाकी', { level: 'sarpanch' });
    ok('"15 व्या वित्त आयोगातून" names the Finance Commission grant', d.funds[0]?.fund.id === 'fx_15fc' && d.funds[0].named === true && wids(d)[0] === 'water_tank', fids(d).slice(0, 3).join(' '));
    const e = run('jal jeevan mission');
    ok('"jal jeevan mission" finds it', e.funds[0]?.fund.id === 'fx_jjm' && !e.general);
    const f = run('khasdar nidhi madhun open gym', { level: 'sarpanch' });
    ok('no false fund names from ordinary words', !f.funds.some((h) => h.named && h.fund.id !== 'fx_mplads'));
    const g = run('गावात सिमेंट रस्ता', { level: 'sarpanch' });
    ok('an ordinary request names no fund', g.funds.every((h) => !h.named));
    const h = run('nagarotthan madhun garden', { level: 'sarpanch' });
    ok('a named fund is shown even when the office is in a village, with a caution about the place', !!hit(h, 'fx_nagarotthan')?.named);
  }

  // 9. Schemes for a person or a family
  {
    const C: [string, string][] = [
      ['widow pension for a lady', 'sgnay'], ['विधवा पेन्शन', 'sgnay'], ['विधवा महिलेला मदत', 'sgnay'], ['vidhva pension', 'sgnay'], ['निराधार योजना', 'sgnay'],
      ['ladki bahin', 'ladki_bahin'], ['लाडकी बहीण योजनेचा फॉर्म', 'ladki_bahin'], ['old age pension', 'shravanbal'], ['वृद्धापकाळ पेन्शन', 'shravanbal'], ['श्रावणबाळ', 'shravanbal'],
      ['पीक विमा', 'pmfby'], ['crop insurance claim', 'pmfby'], ['pm kisan cha hapta', 'pm_kisan'], ['पीएम किसान', 'pm_kisan'], ['mudra loan', 'mudra'], ['व्यवसायासाठी कर्ज', 'mudra'],
      ['ujjwala gas connection', 'ujjwala'], ['आयुष्मान कार्ड', 'pmjay'], ['ayushman card', 'pmjay'], ['महात्मा फुले जन आरोग्य योजना', 'mjpjay'], ['scholarship for college student', 'post_matric'],
      ['शिष्यवृत्ती', 'post_matric'], ['बांधकाम कामगार नोंदणी', 'bocw'], ['sukanya samriddhi', 'sukanya'], ['street vendor loan', 'svanidhi'], ['pm vishwakarma', 'vishwakarma'],
      ['ठिबक सिंचन अनुदान', 'mahadbt_farmer'], ['अटल पेन्शन', 'apy'], ['रमाई आवास', 'ramai'],
    ];
    for (const [text, id] of C) {
      const r = run(text);
      ok(`"${text}" finds the scheme ${id}`, r.citizen[0]?.scheme.id === id && !r.general, r.citizen.map((c) => c.scheme.id + ':' + c.score.toFixed(1)).join(' ') || 'nothing');
    }
    const g = run('घरकुल', { level: 'sarpanch' });
    ok('"घरकुल" in a village: the rural housing scheme first, and the housing work', g.citizen[0]?.scheme.id === 'pmay_g' && wids(g)[0] === 'housing' && !!hit(g, 'fx_gharkul'), g.citizen.map((c) => c.scheme.id).join(' '));
    const u = run('घरकुल', { level: 'corporator' });
    ok('"घरकुल" in a city: the urban housing scheme first', u.citizen[0]?.scheme.id === 'pmay_u', u.citizen.map((c) => c.scheme.id).join(' '));
    const m = run('medical help', { level: 'mla' });
    ok('"medical help": health schemes and the relief fund', m.citizen.some((c) => c.scheme.id === 'pmjay' || c.scheme.id === 'mjpjay') && !!hit(m, 'fx_cm_relief') && wids(m)[0] === 'medical_help');
    ok('at most four schemes for a person', run('pension').citizen.length <= 4 && run('pension').citizen.length >= 2);
    for (const text of ['गावात सिमेंट रस्ता करायचा आहे', 'open gym chahiye', 'स्मशानभूमी शेड', 'ward madhe gutter', 'पाण्याची टाकी', 'street light', 'school building repair', 'समाज मंदिर']) {
      ok(`"${text}" brings no scheme for a person`, run(text).citizen.length === 0, run(text).citizen.map((c) => c.scheme.id).join(' '));
    }
  }

  // 9b. Questions for a person or a family, against the real list of schemes
  {
    const ids = new Set(SCHEMES.map((s) => s.id));
    const catOf = new Map(SCHEMES.map((s) => [s.id, s.cat as string]));
    const perCat = new Map<string, number>();
    let good = 0;
    for (const [text, want, also = '', level] of CITIZEN) {
      const named = [...want.split(/[\s|]+/), ...also.split(/\s+/).map((x) => x.replace(/^!/, ''))].filter(Boolean);
      for (const id of named) ok(`citizen case "${text}": id ${id} exists`, ids.has(id));
      const first = want.split(/[\s|]+/)[0];
      if (first) perCat.set(catOf.get(first) ?? '?', (perCat.get(catOf.get(first) ?? '?') ?? 0) + 1);
      const r = run(text, level ? { level } : {});
      const got = r.citizen.map((c) => c.scheme.id);
      const top3 = got.slice(0, 3);
      const allowed = new Set([...want.split(/[\s|]+/), ...also.split(/\s+/)].filter((x) => x && !x.startsWith('!')));
      const banned = also.split(/\s+/).filter((x) => x.startsWith('!')).map((x) => x.slice(1));
      const fine = !want
        ? got.length === 0
        : want.split(/\s+/).every((g) => g.split('|').some((id) => top3.includes(id))) && allowed.has(got[0]) && !banned.some((id) => got.includes(id));
      checks++;
      if (fine) { good++; if (verbose) console.log(`  ok   ${text}  →  ${got.join(' ') || 'no scheme'}`); }
      else fail(`"${text}"${level ? ' (' + level + ')' : ''}  expected ${want || 'no scheme'}${also ? ' [' + also + ']' : ''}  got ${r.citizen.map((c) => c.scheme.id + ':' + c.score.toFixed(1)).join(' ') || 'no scheme'}`);
    }
    console.log(`  questions for a person or family answered: ${good} of ${CITIZEN.length}`);
    ok('at least 150 questions for a person or family', CITIZEN.length >= 150, String(CITIZEN.length));
    for (const c of SCHEME_CATS) ok(`at least 4 questions for the scheme group ${c.k}`, (perCat.get(c.k) ?? 0) >= 4, `has ${perCat.get(c.k) ?? 0}`);
    ok('at least 15 questions that must bring no scheme', CITIZEN.filter((c) => !c[1]).length >= 15);
  }

  // 10. Odd input never breaks it
  {
    const odd = ['', '   ', '!!!???', 'रस्ता '.repeat(400), 'a'.repeat(5000), '🙏🙏🙏', 'रस्ता\n\n\tगटार', '१२३', 'ROAD ROAD ROAD', 'र', 'x',
      'near water', 'in house', 'at river', 'in study'];
    for (const text of odd) {
      let fine = true;
      try { const r = run(text, { level: 'sarpanch' }); fine = Array.isArray(r.funds) && r.funds.length > 0; } catch { fine = false; }
      ok(`odd input (${JSON.stringify(text.slice(0, 12))}) still answers`, fine);
    }
    let fine = true;
    try { findSchemes({ text: undefined as unknown as string }, { funds: [] }); findSchemes({ text: 'रस्ता' }, { funds: [], schemes: [] }); } catch { fine = false; }
    ok('empty lists do not break it', fine);
    ok('empty fund list gives no funds', findSchemes({ text: 'रस्ता' }, { funds: [] }).funds.length === 0);
    const t = fundShareText(FIXTURE_FUNDS[0], 'mr', { work: 'ओपन जिम' });
    ok('share text is in Marathi with steps and papers', t.includes('आमदार') && t.includes('1. ') && t.includes('शिफारस') && !/[—–]/.test(t) && t.includes('ओपन जिम'));
    ok('share text in Hindi and English', fundShareText(FIXTURE_FUNDS[0], 'hi').includes('विधायक') && fundShareText(FIXTURE_FUNDS[0], 'en').includes('Who recommends'));
  }

  // 11. Fast enough for typing on a cheap phone
  {
    const texts = CASES.map((c) => c[0]);
    const t0 = performance.now();
    for (let k = 0; k < 3; k++) for (const text of texts) run(text, { level: 'sarpanch' });
    const each = (performance.now() - t0) / (3 * texts.length);
    console.log(`  speed: ${each.toFixed(2)} ms for one request`);
    ok('one request takes under 5 ms here', each < 5, each.toFixed(2) + ' ms');
  }

  // 12. The real list that ships with the app (the fixture above only tunes the ranking)
  {
    const levels: Level[] = ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other'];
    const real = (text: string, o: Partial<FinderInput> = {}): FinderResult => findSchemes({ text, ...o });
    ok('real list: ids are unique', new Set(FUND_SCHEMES.map((f) => f.id)).size === FUND_SCHEMES.length);
    for (const f of FUND_SCHEMES) {
      ok(`real ${f.id}: every work id exists`, f.works.every((w) => known.has(w)), f.works.filter((w) => !known.has(w)).join(' '));
      ok(`real ${f.id}: every owner is a known level`, f.ownFundOf.every((l) => levels.includes(l)));
      const t = fundShareText(f, 'mr');
      ok(`real ${f.id}: share text is whole`, !t.includes('undefined') && t.length > 80);
    }
    const hasOwn = (l: Level) => FUND_SCHEMES.some((f) => f.ownFundOf.includes(l));
    for (const level of levels) {
      const g = real('xyz abc', { level });
      ok(`real, ${level}: the usual routes when nothing is understood`, g.general && g.funds.length >= 3 && g.funds.every((h) => h.fund.kind !== 'state_scheme' && h.fund.kind !== 'central_scheme'), fids(g).join(' '));
      if (hasOwn(level)) ok(`real, ${level}: own fund first in the usual routes`, g.funds[0]?.own === true && ownFirst(g), fids(g).slice(0, 3).join(' '));
      // Every kind of work, picked by hand, gets an answer
      const empty = WORK_TYPES.filter((w) => !real('', { level, works: [w.id] }).funds.length).map((w) => w.id);
      ok(`real, ${level}: every kind of work picked by hand gets an answer`, empty.length === 0, empty.join(' '));
    }
    for (const [level, text, own] of [
      ['sarpanch', 'गावात सिमेंट रस्ता करायचा आहे', ['gram_nidhi_own_fund', 'finance_commission_16_rural']],
      ['zilla_parishad', 'शाळा खोली बांधकाम', ['zp_ps_own_fund_cess']],
      ['corporator', 'ward madhe gutter', ['finance_commission_ulb']],
      ['mla', 'गाँव में सामुदायिक भवन', ['mla_lad']],
      ['mlc', 'public library', ['mla_lad']],
      ['mp', 'community hall in village', ['mplads']],
    ] as [Level, string, string[]][]) {
      const r = real(text, { level });
      ok(`real, ${level}: own fund first for "${text}"`, own.includes(r.funds[0]?.fund.id) && r.funds[0].own && ownFirst(r), fids(r).slice(0, 4).join(' '));
    }
    // A kind of work no fund allows here: the usual routes, with a mark so the screen can say why
    const orphan = WORK_TYPES.find((w) => !FUND_SCHEMES.some((f) => f.works.includes(w.id)));
    if (orphan) {
      const r = real('', { level: 'corporator', works: [orphan.id] });
      ok(`real: "${orphan.id}" (no fund lists it) falls back to the usual routes and says so`, r.general && r.noMatch === true && r.funds.length > 0 && wids(r)[0] === orphan.id);
    }
    ok('real: a request that is understood is not marked "no fund"', real('गावात सिमेंट रस्ता', { level: 'sarpanch' }).noMatch === undefined);
    ok('real: words that are not a work are not marked "no fund"', real('xyz abc', { level: 'sarpanch' }).noMatch === undefined);
  }

  const shared = sharedForms();
  console.log(`  keyword forms shared by more than one kind of work: ${shared.length}${args.includes('--forms') ? '' : ' (list them with --forms)'}`);
  if (args.includes('--forms')) for (const s of shared) console.log(`    ${s.form}: ${s.works.join(', ')}`);

  console.log(fails ? `\n${fails} of ${checks} checks FAILED` : `\nAll ${checks} checks passed`);
  if (typeof process !== 'undefined') process.exit(fails ? 1 : 0);
}

// Runs under Node; when the fixture is imported in a browser test build, nothing runs.
if (typeof window === 'undefined') main();
