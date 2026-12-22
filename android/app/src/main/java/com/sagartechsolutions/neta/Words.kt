package com.sagartechsolutions.neta

import android.content.Context

/** One text in the app's three languages, as T(en, mr, hi) in shared/library/types.ts on the website. */
class Words(private val en: String, private val mr: String, private val hi: String) {
    fun of(lang: String) = when (lang) { "mr" -> mr; "hi" -> hi; else -> en }
    /** In the language chosen in the app (not the phone's own language). */
    fun of(context: Context) = of(Store(context).lang)
}

/** Every text the Android side shows. The screens themselves come from the website with their own words. */
object W {
    // Opening without network
    val offlineTitle = Words("No network", "नेटवर्क नाही", "नेटवर्क नहीं है")
    val offlineText = Words(
        "The app needs the network the first time it opens on this phone. After that it opens without network too.",
        "या फोनवर पहिल्यांदा उघडताना ॲपला नेटवर्क लागते. त्यानंतर ते नेटवर्कशिवायही उघडते.",
        "इस फ़ोन पर पहली बार खुलते समय ऐप को नेटवर्क चाहिए। उसके बाद यह बिना नेटवर्क के भी खुलता है।",
    )
    val fullTitle = Words("This phone is full", "फोनमधील जागा संपली", "फ़ोन की जगह भर गई")
    val fullText = Words(
        "Delete a few videos or unused apps, then try again. What you entered is still on the phone.",
        "काही व्हिडिओ किंवा न वापरलेले ॲप काढा आणि पुन्हा प्रयत्न करा. तुम्ही केलेल्या नोंदी फोनवर तशाच आहेत.",
        "कुछ वीडियो या बेकार ऐप हटाएँ और फिर कोशिश करें। आपकी की हुई प्रविष्टियाँ फ़ोन पर सुरक्षित हैं।",
    )
    val tryAgain = Words("Try again", "पुन्हा प्रयत्न करा", "फिर से कोशिश करें")
    val oldWebTitle = Words("Update needed", "अपडेट हवे", "अपडेट चाहिए")
    val oldWebText = Words(
        "This app needs a newer \"Android System WebView\". Update it from the Play Store, then open the app again.",
        "या ॲपला नवीन \"Android System WebView\" लागते. Play Store मधून ते अपडेट करा आणि ॲप पुन्हा उघडा.",
        "इस ऐप को नया \"Android System WebView\" चाहिए। Play Store से उसे अपडेट करें और ऐप फिर से खोलें।",
    )
    val update = Words("Update", "अपडेट करा", "अपडेट करें")

    // Page messages
    val ok = Words("OK", "ठीक आहे", "ठीक है")
    val cancel = Words("Cancel", "रद्द करा", "रद्द करें")

    // Files
    val saved = Words("Saved in Downloads", "Downloads मध्ये जतन केले", "Downloads में सहेजा गया")
    val open = Words("Open", "उघडा", "खोलें")
    val settings = Words("Settings", "सेटिंग्ज", "सेटिंग्स")
    val fileFailed = Words("The file could not be opened. Check the network and try again.", "फाईल उघडता आली नाही. नेटवर्क तपासा आणि पुन्हा प्रयत्न करा.", "फ़ाइल नहीं खुल सकी। नेटवर्क देखें और फिर से कोशिश करें।")
    val notSaved = Words("The file could not be saved on this phone.", "फाईल या फोनवर जतन करता आली नाही.", "फ़ाइल इस फ़ोन पर सहेजी नहीं जा सकी।")
    val noApp = Words("There is no app on this phone that can open this.", "हे उघडणारे ॲप या फोनवर नाही.", "इसे खोलने वाला ऐप इस फ़ोन पर नहीं है।")
    val micOff = Words("Allow the microphone for this app in the phone's settings to speak.", "बोलण्यासाठी फोनच्या सेटिंग्जमध्ये या ॲपला मायक्रोफोनची परवानगी द्या.", "बोलने के लिए फ़ोन की सेटिंग्स में इस ऐप को माइक्रोफ़ोन की अनुमति दें।")

    // Files shared into the app
    val shareTitle = Words("What should be done with this?", "याचे काय करायचे?", "इसका क्या करना है?")
    val shareScan = Words("Scan as a paper (PDF and text)", "कागद म्हणून स्कॅन करा (PDF व मजकूर)", "कागज़ की तरह स्कैन करें (PDF और टेक्स्ट)")
    val shareInward = Words("Add to the inward / outward register", "आवक / जावक नोंदवहीत जोडा", "आवक / जावक रजिस्टर में जोड़ें")
    val shareKinds = Words("Only photos and PDF files can be added here.", "इथे फक्त फोटो आणि PDF फाईल जोडता येतात.", "यहाँ सिर्फ़ फ़ोटो और PDF फ़ाइलें जोड़ी जा सकती हैं।")
    val shareBig = Words("This file is larger than 25 MB. Please choose a smaller one.", "ही फाईल 25 MB पेक्षा मोठी आहे. कृपया लहान फाईल निवडा.", "यह फ़ाइल 25 MB से बड़ी है। कृपया छोटी फ़ाइल चुनें।")
    val shareLogin = Words("Log in first, then share the file again.", "आधी लॉग इन करा, मग फाईल पुन्हा शेअर करा.", "पहले लॉग इन करें, फिर फ़ाइल दोबारा शेयर करें।")
    val shareLost = Words("The file could not be added. Please choose it on the screen.", "फाईल जोडता आली नाही. कृपया स्क्रीनवर ती निवडा.", "फ़ाइल जोड़ी नहीं जा सकी। कृपया स्क्रीन पर उसे चुनें।")

    // App lock
    val lockTitle = Words("Locked", "लॉक आहे", "लॉक है")
    val lockText = Words("Use your fingerprint, face or phone lock to open the office.", "कार्यालय उघडण्यासाठी बोटाचा ठसा, चेहरा किंवा फोनचे लॉक वापरा.", "कार्यालय खोलने के लिए फ़िंगरप्रिंट, चेहरा या फ़ोन का लॉक इस्तेमाल करें।")
    val unlock = Words("Unlock", "उघडा", "खोलें")
    val lockNone = Words("First set a screen lock (PIN, pattern or fingerprint) in the phone's settings.", "आधी फोनच्या सेटिंग्जमध्ये स्क्रीन लॉक (पिन, पॅटर्न किंवा बोटाचा ठसा) लावा.", "पहले फ़ोन की सेटिंग्स में स्क्रीन लॉक (पिन, पैटर्न या फ़िंगरप्रिंट) लगाएँ।")

    // The app's own settings
    val setTitle = Words("This phone", "हा फोन", "यह फ़ोन")
    val setReminders = Words("Reminders", "आठवणी", "याद दिलाना")
    val setBrief = Words("Morning summary", "सकाळचा आढावा", "सुबह का सारांश")
    val setBriefSub = Words("Meetings and follow-ups of the day, at %s", "दिवसाचे कार्यक्रम व पाठपुरावे, %s वाजता", "दिन के कार्यक्रम और अनुवर्तन, %s बजे")
    val setBriefTime = Words("Change the time", "वेळ बदला", "समय बदलें")
    val setEvents = Words("Before a programme", "कार्यक्रमाआधी", "कार्यक्रम से पहले")
    val setEventsSub = Words("One hour before each programme in the diary", "डायरीतील प्रत्येक कार्यक्रमाच्या एक तास आधी", "डायरी के हर कार्यक्रम से एक घंटा पहले")
    val setIssues = Words("New complaints from citizens", "नागरिकांच्या नवीन तक्रारी", "नागरिकों की नई शिकायतें")
    val setIssuesSub = Words("When someone writes through your public link", "तुमच्या सार्वजनिक लिंकवरून कोणी लिहिल्यावर", "जब कोई आपके सार्वजनिक लिंक से लिखे")
    val setBlocked = Words("Notifications are off for this app. Tap to turn them on.", "या ॲपच्या सूचना बंद आहेत. चालू करण्यासाठी टॅप करा.", "इस ऐप की सूचनाएँ बंद हैं। चालू करने के लिए टैप करें।")
    val setSafety = Words("Safety", "सुरक्षा", "सुरक्षा")
    val setLock = Words("Lock the app", "ॲपला लॉक लावा", "ऐप को लॉक करें")
    val setLockSub = Words("Asks for your fingerprint, face or phone lock when the app is opened", "ॲप उघडताना बोटाचा ठसा, चेहरा किंवा फोनचे लॉक विचारते", "ऐप खोलते समय फ़िंगरप्रिंट, चेहरा या फ़ोन का लॉक पूछता है")
    val setWidget = Words("Home screen widget", "होम स्क्रीन विजेट", "होम स्क्रीन विजेट")
    val setWidgetSub = Words("Today's work on the phone's home screen", "आजची कामे फोनच्या होम स्क्रीनवर", "आज का काम फ़ोन की होम स्क्रीन पर")
    val setAdd = Words("Add", "जोडा", "जोड़ें")
    val setVersion = Words("App version %s", "ॲप आवृत्ती %s", "ऐप संस्करण %s")
    val back = Words("Back", "मागे", "वापस")

    // Asking for reminders after the first log-in
    val askTitle = Words("Remind you on this phone?", "या फोनवर आठवण करून द्यायची?", "इस फ़ोन पर याद दिलाएँ?")
    val askText = Words(
        "A short summary every morning, one hour before each programme, and when a citizen sends a complaint. You can change this later in the app's settings.",
        "रोज सकाळी थोडक्यात आढावा, प्रत्येक कार्यक्रमाच्या एक तास आधी, आणि नागरिकाने तक्रार पाठवल्यावर. हे नंतर ॲपच्या सेटिंग्जमध्ये बदलता येते.",
        "रोज़ सुबह छोटा सारांश, हर कार्यक्रम से एक घंटा पहले, और जब कोई नागरिक शिकायत भेजे। इसे बाद में ऐप की सेटिंग्स में बदल सकते हैं।",
    )
    val askYes = Words("Yes, remind me", "हो, आठवण करा", "हाँ, याद दिलाएँ")
    val askNo = Words("Not now", "आता नको", "अभी नहीं")

    // Notifications
    val chBrief = Words("Morning summary", "सकाळचा आढावा", "सुबह का सारांश")
    val chEvents = Words("Programmes", "कार्यक्रम", "कार्यक्रम")
    val chIssues = Words("New complaints", "नवीन तक्रारी", "नई शिकायतें")
    val almostFull = Words("This phone is almost full", "फोनमधील जागा संपत आली आहे", "फ़ोन की जगह लगभग भर गई है")
    val almostFullText = Words(
        "Entries made without network are kept on this phone until they upload. Make some room, or new ones cannot be kept.",
        "नेटवर्कशिवाय केलेल्या नोंदी अपलोड होईपर्यंत या फोनवर राहतात. थोडी जागा करा, नाहीतर नवीन नोंदी ठेवता येणार नाहीत.",
        "बिना नेटवर्क की प्रविष्टियाँ अपलोड होने तक इसी फ़ोन पर रहती हैं। थोड़ी जगह बनाएँ, नहीं तो नई प्रविष्टियाँ रखी नहीं जा सकेंगी।",
    )
    val makeRoom = Words("Make room", "जागा करा", "जगह बनाएँ")
    val chUploads = Words("Entries made without network", "नेटवर्कशिवाय केलेल्या नोंदी", "बिना नेटवर्क की गई प्रविष्टियाँ")
    val nSentText = Words("They were made without network and are now in the office.", "त्या नेटवर्कशिवाय केल्या होत्या; आता कार्यालयात पोहोचल्या.", "वे बिना नेटवर्क के की गई थीं; अब कार्यालय में पहुँच गईं।")
    val nStuckText = Words("Open the app to see what is needed.", "काय हवे ते पाहण्यासाठी ॲप उघडा.", "क्या चाहिए यह देखने के लिए ऐप खोलें।")
    val nLogin = Words("Please log in again", "कृपया पुन्हा लॉग इन करा", "कृपया फिर से लॉग इन करें")
    private val waitOne = Words("%d entry on this phone waits to upload.", "या फोनवरील %d नोंद अपलोड व्हायची आहे.", "इस फ़ोन पर %d प्रविष्टि अपलोड होनी बाकी है।")
    private val waitMany = Words("%d entries on this phone wait to upload.", "या फोनवरील %d नोंदी अपलोड व्हायच्या आहेत.", "इस फ़ोन पर %d प्रविष्टियाँ अपलोड होनी बाकी हैं।")
    fun waiting(n: Int, l: String) = (if (n == 1) waitOne else waitMany).of(l).format(n)
    private val sentOne = Words("%d entry uploaded", "%d नोंद अपलोड झाली", "%d प्रविष्टि अपलोड हुई")
    private val sentMany = Words("%d entries uploaded", "%d नोंदी अपलोड झाल्या", "%d प्रविष्टियाँ अपलोड हुईं")
    private val stuckOne = Words("%d entry needs you", "%d नोंदीसाठी तुमची गरज आहे", "%d प्रविष्टि के लिए आपकी ज़रूरत है")
    private val stuckMany = Words("%d entries need you", "%d नोंदींसाठी तुमची गरज आहे", "%d प्रविष्टियों के लिए आपकी ज़रूरत है")
    fun sent(n: Int, l: String) = (if (n == 1) sentOne else sentMany).of(l).format(n)
    fun stuck(n: Int, l: String) = (if (n == 1) stuckOne else stuckMany).of(l).format(n)
    val nBrief = Words("Today's work", "आजची कामे", "आज का काम")
    val nBriefFree = Words("No programmes or follow-ups today.", "आज कार्यक्रम किंवा पाठपुरावे नाहीत.", "आज कोई कार्यक्रम या अनुवर्तन नहीं।")
    val nPrivate = Words("Open the app to see this", "पाहण्यासाठी ॲप उघडा", "देखने के लिए ऐप खोलें")
    private val programme = Words("%d programme", "%d कार्यक्रम", "%d कार्यक्रम")
    private val programmes = Words("%d programmes", "%d कार्यक्रम", "%d कार्यक्रम")
    private val followUp = Words("%d follow-up due", "%d पाठपुरावा बाकी", "%d अनुवर्तन बाकी")
    private val followUps = Words("%d follow-ups due", "%d पाठपुरावे बाकी", "%d अनुवर्तन बाकी")
    private val late = Words("%d complaint late", "%d तक्रार उशिरा", "%d शिकायत देर से")
    private val lates = Words("%d complaints late", "%d तक्रारी उशिरा", "%d शिकायतें देर से")
    private val newOne = Words("New complaint from a citizen", "नागरिकाची नवीन तक्रार", "नागरिक की नई शिकायत")
    private val newMany = Words("%d new complaints from citizens", "नागरिकांच्या %d नवीन तक्रारी", "नागरिकों की %d नई शिकायतें")
    fun programmes(n: Int, l: String) = (if (n == 1) programme else programmes).of(l).format(n)
    fun followUps(n: Int, l: String) = (if (n == 1) followUp else followUps).of(l).format(n)
    fun late(n: Int, l: String) = (if (n == 1) late else lates).of(l).format(n)
    fun newIssues(n: Int, l: String) = if (n == 1) newOne.of(l) else newMany.of(l).format(n)

    // Widget and home-screen shortcuts
    val wToday = Words("Today", "आज", "आज")
    val wProgrammes = Words("Programmes", "कार्यक्रम", "कार्यक्रम")
    val wFollow = Words("Follow-ups", "पाठपुरावे", "अनुवर्तन")
    val wLate = Words("Late complaints", "उशीर तक्रारी", "देर शिकायतें")
    val wLogin = Words("Open the app and log in", "ॲप उघडा आणि लॉग इन करा", "ऐप खोलें और लॉग इन करें")
    val sIssue = Words("New complaint", "नवीन तक्रार", "नई शिकायत")
    val sDarbar = Words("Janata Darbar", "जनता दरबार", "जनता दरबार")
    val sTasks = Words("Tasks", "कामे", "कार्य")
    val sScan = Words("Scan", "स्कॅन", "स्कैन")
}
