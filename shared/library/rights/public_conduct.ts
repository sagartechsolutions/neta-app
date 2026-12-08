// Public conduct: corruption law, assets and interests, gifts, office of profit, Lokayukta and RTI.
// Checked on 2026-12-08 against: Prevention of Corruption Act 1988 (India Code, as on 21 May 2025),
// Maharashtra Lokayukta Act, 2023 (Mah. XLVI of 2025, India Code), Constitution extract (Legislative Department),
// Representation of the People Act 1951 (India Code), Form 26, Home Ministry Code of Conduct for Ministers,
// RTI Act 2005, and reports of the Supreme Court judgment of 4 March 2024.
import { T, type RightsDoc } from '../types';
import { PUBLIC_CONDUCT_MORE } from './public_conduct_more';

export const PUBLIC_CONDUCT: RightsDoc = {
  id: 'public_conduct',
  levels: ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer'],
  kind: 'party',
  title: T(
    'Honesty in public office: corruption law, assets, gifts, Lokayukta and RTI',
    'सार्वजनिक पदावरील प्रामाणिकपणा: भ्रष्टाचार कायदा, मालमत्ता, भेटवस्तू, लोकायुक्त आणि माहितीचा अधिकार',
    'सार्वजनिक पद पर ईमानदारी: भ्रष्टाचार कानून, संपत्ति, उपहार, लोकायुक्त और सूचना का अधिकार',
  ),
  law: T(
    'Prevention of Corruption Act, 1988; Maharashtra Lokayukta Act, 2023; Constitution of India (Articles 102, 191, 192); Representation of the People Act, 1951; Right to Information Act, 2005; Code of Conduct for Ministers',
    'भ्रष्टाचार प्रतिबंधक अधिनियम, 1988; महाराष्ट्र लोकायुक्त अधिनियम, 2023; भारताचे संविधान (अनुच्छेद 102, 191, 192); लोकप्रतिनिधित्व अधिनियम, 1951; माहितीचा अधिकार अधिनियम, 2005; मंत्र्यांसाठी आचारसंहिता',
    'भ्रष्टाचार निवारण अधिनियम, 1988; महाराष्ट्र लोकायुक्त अधिनियम, 2023; भारत का संविधान (अनुच्छेद 102, 191, 192); लोक प्रतिनिधित्व अधिनियम, 1951; सूचना का अधिकार अधिनियम, 2005; मंत्रियों के लिए आचार संहिता',
  ),
  sections: [
    {
      heading: T('Why these rules apply to you', 'हे नियम तुम्हाला का लागू होतात', 'ये नियम आप पर क्यों लागू होते हैं'),
      points: [
        T('The corruption law covers any person who holds an office that requires public duties. Elected representatives hold such an office. (Prevention of Corruption Act, Section 2(c)(viii))',
          'सार्वजनिक कर्तव्ये पार पाडावी लागणारे पद धारण करणाऱ्या प्रत्येक व्यक्तीला भ्रष्टाचार प्रतिबंधक कायदा लागू होतो. लोकप्रतिनिधी असेच पद धारण करतात. (भ्रष्टाचार प्रतिबंधक अधिनियम, कलम 2(c)(viii))',
          'भ्रष्टाचार कानून हर उस व्यक्ति पर लागू है जो सार्वजनिक कर्तव्य वाले पद पर है। जनप्रतिनिधि ऐसे ही पद पर होते हैं। (भ्रष्टाचार निवारण अधिनियम, धारा 2(c)(viii))'),
        T('The Maharashtra Lokayukta Act covers ministers, MLAs and MLCs, and members and office bearers of every local body, including the Mayor, President, Chairman, Sarpanch and Upa-Sarpanch. It covers the Chief Minister too, but an inquiry needs the prior approval of the Assembly. It does not cover MPs. (Section 12(1))',
          'महाराष्ट्र लोकायुक्त अधिनियम मंत्री, विधानसभा व विधान परिषद सदस्य, तसेच महापौर, अध्यक्ष, सभापती, सरपंच, उपसरपंच यांच्यासह सर्व स्थानिक स्वराज्य संस्थांचे सदस्य व पदाधिकारी यांना लागू आहे. मुख्यमंत्र्यांनाही तो लागू आहे, पण चौकशीसाठी विधानसभेची पूर्वमान्यता लागते. खासदारांना तो लागू नाही. (कलम 12(1))',
          'महाराष्ट्र लोकायुक्त अधिनियम मंत्रियों, विधायकों और विधान परिषद सदस्यों, तथा महापौर, अध्यक्ष, सभापति, सरपंच और उपसरपंच सहित सभी स्थानीय निकायों के सदस्यों व पदाधिकारियों पर लागू है। मुख्यमंत्री पर भी लागू है, पर जाँच के लिए विधानसभा की पूर्व स्वीकृति चाहिए। सांसदों पर यह लागू नहीं है। (धारा 12(1))'),
        T('Gram Panchayats, Panchayat Samitis, Zilla Parishads and municipal bodies are set up by State law, so they are public authorities under the Right to Information Act. (Section 2)',
          'ग्रामपंचायत, पंचायत समिती, जिल्हा परिषद आणि नगरपालिका-महानगरपालिका राज्याच्या कायद्याने स्थापन झालेल्या असल्याने माहितीच्या अधिकार अधिनियमाखाली त्या सार्वजनिक प्राधिकरणे आहेत. (कलम 2)',
          'ग्राम पंचायत, पंचायत समिति, जिला परिषद और नगर निकाय राज्य कानून से बने हैं, इसलिए सूचना का अधिकार अधिनियम के तहत वे लोक प्राधिकरण हैं। (धारा 2)'),
        T('A party office bearer who is not elected is still covered by the bribery offences for anyone who takes or gives money to influence a public servant. (Prevention of Corruption Act, Sections 7A and 8)',
          'निवडून न आलेला पक्ष पदाधिकारीसुद्धा लोकसेवकावर प्रभाव टाकण्यासाठी पैसे घेणे किंवा देणे या गुन्ह्यांच्या कक्षेत येतो. (भ्रष्टाचार प्रतिबंधक अधिनियम, कलम 7A व 8)',
          'जो दल पदाधिकारी निर्वाचित नहीं है, वह भी लोक सेवक को प्रभावित करने के लिए पैसा लेने या देने के अपराधों के दायरे में आता है। (भ्रष्टाचार निवारण अधिनियम, धारा 7A और 8)'),
      ],
    },
    {
      heading: T('Bribery and corruption', 'लाच आणि भ्रष्टाचार', 'रिश्वत और भ्रष्टाचार'),
      points: [
        T('Taking, or trying to get, an undue advantage in order to do your public duty improperly or dishonestly, or to hold it back, is punishable with 3 to 7 years in prison and a fine. (Section 7)',
          'सार्वजनिक कर्तव्य अयोग्य किंवा अप्रामाणिकपणे पार पाडण्यासाठी किंवा ते टाळण्यासाठी गैरवाजवी लाभ घेणे किंवा मिळवण्याचा प्रयत्न करणे यासाठी 3 ते 7 वर्षे कारावास आणि दंड होऊ शकतो. (कलम 7)',
          'सार्वजनिक कर्तव्य अनुचित या बेईमानी से करने या उसे रोकने के लिए अनुचित लाभ लेना या लेने का प्रयास करना, इसकी सजा 3 से 7 वर्ष की कैद और जुर्माना है। (धारा 7)'),
        T('The offence is complete when you take or ask for the bribe, even if the promised work is never done (Section 7, Explanation 1; Supreme Court, 4 March 2024).',
          'लाच घेतली किंवा मागितली की गुन्हा पूर्ण होतो, आश्वासन दिलेले काम झाले नाही तरीही (कलम 7, स्पष्टीकरण 1; सर्वोच्च न्यायालय, 4 मार्च 2024).',
          'रिश्वत लेने या माँगने पर ही अपराध पूरा हो जाता है, भले वादा किया काम कभी न हो (धारा 7, स्पष्टीकरण 1; सर्वोच्च न्यायालय, 4 मार्च 2024)।'),
        T('MPs and MLAs have no immunity for taking a bribe to vote or speak in the House. A seven-judge bench of the Supreme Court held this on 4 March 2024.',
          'सभागृहात मतदान करण्यासाठी किंवा बोलण्यासाठी लाच घेतल्यास खासदार आणि आमदारांना कोणतेही संरक्षण (विशेषाधिकार) नाही, असे सर्वोच्च न्यायालयाच्या 7 न्यायमूर्तींच्या पीठाने 4 मार्च 2024 रोजी ठरवले.',
          'सदन में वोट देने या बोलने के लिए रिश्वत लेने पर सांसदों और विधायकों को कोई छूट (विशेषाधिकार) नहीं है, यह सर्वोच्च न्यायालय की 7 न्यायाधीशों की पीठ ने 4 मार्च 2024 को कहा।'),
        T('Giving or offering a bribe is also an offence, with up to 7 years in prison, a fine or both. A person forced to pay is protected if he or she reports it within 7 days. (Section 8)',
          'लाच देणे किंवा देऊ करणे हाही गुन्हा आहे. त्यासाठी 7 वर्षांपर्यंत कारावास, दंड किंवा दोन्ही होऊ शकतात. ज्याला भाग पाडले, त्याने 7 दिवसांत तक्रार केल्यास त्याला संरक्षण मिळते. (कलम 8)',
          'रिश्वत देना या पेश करना भी अपराध है, जिसमें 7 वर्ष तक की कैद, जुर्माना या दोनों हो सकते हैं। जिसे मजबूर किया गया, वह 7 दिन में शिकायत करे तो उसे संरक्षण मिलता है। (धारा 8)'),
        T('Having money or property beyond your known lawful income that you cannot explain is criminal misconduct, punishable with 4 to 10 years in prison and a fine. (Section 13)',
          'ज्ञात कायदेशीर उत्पन्नापेक्षा जास्त पैसा किंवा मालमत्ता असून तिचा समाधानकारक खुलासा करता आला नाही, तर ते फौजदारी गैरवर्तन ठरते. त्यासाठी 4 ते 10 वर्षे कारावास आणि दंड होऊ शकतो. (कलम 13)',
          'ज्ञात वैध आय से अधिक पैसा या संपत्ति हो और उसका संतोषजनक हिसाब न दे सकें, तो यह आपराधिक कदाचार है, जिसकी सजा 4 से 10 वर्ष की कैद और जुर्माना है। (धारा 13)'),
        T('A conviction under this law, even with only a fine, bars a person from contesting elections for 6 years. (Representation of the People Act, Section 8(1))',
          'या कायद्याखाली दोषी ठरल्यास, फक्त दंड झाला तरी, 6 वर्षे निवडणूक लढवता येत नाही. (लोकप्रतिनिधित्व अधिनियम, कलम 8(1))',
          'इस कानून में दोषी ठहरने पर, केवल जुर्माना होने पर भी, 6 वर्ष तक चुनाव नहीं लड़ सकते। (लोक प्रतिनिधित्व अधिनियम, धारा 8(1))'),
        T('Police need prior approval of the Government or the authority competent to remove you before inquiring into a recommendation or decision you made in your official work. No approval is needed if you are caught on the spot taking a bribe. (Section 17A)',
          'तुमच्या शासकीय कामातील शिफारशीची किंवा निर्णयाची चौकशी करण्यापूर्वी पोलिसांना शासनाची किंवा तुम्हाला पदावरून दूर करण्यास सक्षम प्राधिकाऱ्याची पूर्वमान्यता घ्यावी लागते. लाच घेताना जागेवर पकडले गेल्यास अशी मान्यता लागत नाही. (कलम 17A)',
          'आपके सरकारी काम की किसी सिफारिश या निर्णय की जाँच से पहले पुलिस को सरकार या आपको पद से हटाने में सक्षम प्राधिकारी की पूर्व स्वीकृति लेनी होती है। रिश्वत लेते मौके पर पकड़े जाने पर ऐसी स्वीकृति जरूरी नहीं। (धारा 17A)'),
        T('This protection does not cover a demand for a bribe (Supreme Court, January 2026). On 13 January 2026 two Supreme Court judges differed on whether Section 17A is valid, and the question has gone to a larger bench.',
          'लाच मागण्याच्या प्रकरणांना हे संरक्षण लागू होत नाही (सर्वोच्च न्यायालय, जानेवारी 2026). कलम 17A वैध आहे की नाही, यावर 13 जानेवारी 2026 रोजी सर्वोच्च न्यायालयाच्या दोन न्यायमूर्तींची मते भिन्न आली, आणि हा प्रश्न मोठ्या पीठाकडे गेला आहे.',
          'रिश्वत माँगने के मामलों पर यह संरक्षण लागू नहीं होता (सर्वोच्च न्यायालय, जनवरी 2026)। धारा 17A वैध है या नहीं, इस पर 13 जनवरी 2026 को सर्वोच्च न्यायालय के दो न्यायाधीशों की राय अलग रही, और यह प्रश्न बड़ी पीठ के पास गया है।'),
      ],
    },
    ...PUBLIC_CONDUCT_MORE.sections,
  ],
  sources: PUBLIC_CONDUCT_MORE.sources,
  checkedOn: '2026-12-04',
};
