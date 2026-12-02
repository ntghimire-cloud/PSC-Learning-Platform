PSC STUDY DASHBOARD — PWA + SUPABASE CLOUD SYNC KIT
==================================================

तपाईंको छनोट:
- मुख्य स्रोत/सम्पादन: आफ्नो कम्प्युटरमा (local master copy)
- प्रकाशित App: GitHub Pages (HTTPS)
- उपकरण: Apple Mobile + Desktop
- Cloud: Supabase (व्यक्तिगत login र cloud backup/sync)

फाइलहरू
-------
index.html             मूल Dashboard + PWA + Cloud Sync panel
manifest.webmanifest   Installable App metadata
sw.js                  Offline app shell र version update
cloud-sync.js          Supabase login, upload, compare र restore
public-config.js       Supabase Project URL र public anon/publishable key
supabase-schema.sql    Database, RLS र private file bucket सिर्जना गर्ने SQL
icons/                 App icons

महत्त्वपूर्ण सुरक्षा
-------------------
1. public-config.js मा Supabase Project URL र anon/publishable key मात्र राख्नुहोस्.
2. service_role / secret key कहिल्यै HTML, JavaScript, GitHub repository वा browser मा नराख्नुहोस्.
3. SQL मा Row Level Security (RLS) enable छ; authenticated user ले आफ्नै snapshot र आफ्नै Storage folder मात्र पढ्न/लेख्न पाउँछ.
4. GitHub repository Public भए पनि anon key सार्वजनिक हुन सक्छ; वास्तविक सुरक्षा RLS र Auth policy ले दिन्छ.
5. Supabase Auth मा Email OTP/Magic Link प्रयोग हुन्छ. Supabase Dashboard → Authentication → URL Configuration मा GitHub Pages को exact URL Redirect URL का रूपमा थप्नुहोस्.
6. आफ्नो GitHub repository मा public-config.js राख्नुअघि त्यहाँ anon/publishable key बाहेक अरू secret नभएको सुनिश्चित गर्नुहोस्.

A. पहिले स्थानीय डाटा सुरक्षित गर्नुहोस्
-----------------------------------
1. हाल प्रयोग गरिरहेको Dashboard खोल्नुहोस्.
2. माथिको Backup बटन थिच्नुहोस्.
3. फाइलसहित Backup चाहिन्छ भने पुष्टि गर्नुहोस्; attachments धेरै भए फाइल ठूलो हुन सक्छ.
4. JSON backup कम्तीमा दुई सुरक्षित स्थानमा राख्नुहोस् (कम्प्युटर र बाह्य drive/विश्वसनीय निजी cloud).
5. नयाँ PWA मा पहिलो पटक चलाउँदा उही browser profile मा पुरानो IndexedDB स्वतः उपलब्ध नहुन सक्छ. त्यसैले नयाँ App मा Backup → Import बाट JSON backup आयात गर्नुहोस्.
6. आयातपछि विषय, नोट, पात्रो, लक्ष्य र attachments केही नमुना खोलेर जाँच्नुहोस्.

B. Supabase Project तयार पार्नुहोस्
---------------------------------
1. Supabase मा नयाँ Project बनाउनुहोस्.
2. Project URL र anon/publishable key प्रतिलिपि गर्नुहोस्.
3. public-config.js खोल्नुहोस् र placeholder लाई आफ्ना URL/key ले बदल्नुहोस्.
4. Supabase SQL Editor खोल्नुहोस्.
5. supabase-schema.sql को पूरा SQL चलाउनुहोस्.
6. Authentication → URL Configuration मा Site URL र Redirect URL मा प्रकाशित GitHub Pages URL थप्नुहोस्. उदाहरण: https://USERNAME.github.io/REPOSITORY/
7. Email provider सक्रिय छ कि छैन जाँच्नुहोस्.

C. GitHub Pages मा प्रकाशित गर्नुहोस्
------------------------------------
1. ZIP extract गर्नुहोस्.
2. GitHub मा repository बनाउनुहोस् (वा आफ्नो रोजेको repository प्रयोग गर्नुहोस्).
3. ZIP भित्रका फाइलहरू repository को root मा राख्नुहोस्; index.html root मै हुनुपर्छ.
4. public-config.js मा आफ्नै Project URL र anon/publishable key राखेर commit/push गर्नुहोस्.
5. Repository → Settings → Pages → Deploy from a branch → main / root छान्नुहोस्.
6. GitHub ले दिएको HTTPS URL खोल्नुहोस्.

D. पहिलो पटक Cloud मा migrate गर्ने क्रम
--------------------------------------
1. प्रकाशित Dashboard खोल्नुहोस्.
2. Backup/Import बाट माथि सुरक्षित गरेको JSON backup आयात गर्नुहोस्.
3. तल-दायाँ Cloud Sync panel खोल्नुहोस्.
4. इमेल लेखेर “Login link पठाउनुहोस्” थिच्नुहोस्.
5. इमेलको link खोलेर Dashboard मा फर्कनुहोस्.
6. “यो उपकरण Cloud मा पठाउने” थिच्नुहोस्. पुष्टि गरेपछि notes, topics, calendar, goals, settings र attachments Supabase मा upload हुन्छन्.
7. Cloud Sync → “Sync जाँच” थिचेर Cloud backup समय देखिएको पुष्टि गर्नुहोस्.
8. अर्को उपकरणमा उही GitHub URL खोल्नुहोस्, Install गर्नुहोस्, login गर्नुहोस्.
9. “Cloud बाट Restore” थिच्नु अघि त्यस उपकरणको स्थानीय डाटा चाहिन्छ भने छुट्टै Backup लिनुहोस्. Restore ले त्यस उपकरणको IndexedDB बदल्छ.

E. दैनिक प्रयोग र Conflict सावधानी
---------------------------------
- अहिलेको चरणमा sync manual र सुरक्षित छ; हरेक edit तुरुन्त अर्को उपकरणमा live sync हुँदैन.
- एउटा उपकरणमा पढाइ/नोट परिवर्तन गरेपछि Cloud Sync panel खोलेर “यो उपकरण Cloud मा पठाउने” गर्नुहोस्.
- अर्को उपकरणमा “Cloud बाट Restore” गर्नुहोस्.
- दुवै उपकरणमा छुट्टाछुट्टै परिवर्तन गरेमा पछिल्लो पटक कुनलाई राख्ने भनेर पहिले निर्णय गर्नुहोस्. यो संस्करणले स्वतः merge गर्दैन.
- Restore गर्नु अघि स्थानीय Backup अनिवार्य लिनुहोस्.
- ठूला attachments ले upload समय र Storage उपयोग बढाउँछन्. हाल प्रत्येक फाइलको अधिकतम सीमा 50 MB छ.

F. App Install
--------------
Desktop Chrome/Edge:
1. GitHub Pages URL खोल्नुहोस्.
2. Address bar को Install आइकन वा Browser menu → Install page as app छान्नुहोस्.

Apple iPhone/iPad:
1. Safari मा GitHub Pages URL खोल्नुहोस्.
2. Share → Add to Home Screen → Add.

G. Update
---------
1. कम्प्युटरमा local master copy संशोधन गर्नुहोस्.
2. GitHub repository मा परिवर्तन commit/push गर्नुहोस्.
3. Service Worker ले नयाँ version भेटेपछि App मा “नयाँ Dashboard संस्करण उपलब्ध छ” सूचना देखाउँछ.
4. Update थिचेपछि नयाँ version reload हुन्छ.
5. सामग्री परिवर्तन गर्दा local master copy र GitHub प्रकाशित प्रति दुवैको Backup/version सुरक्षित राख्नुहोस्.

हालका सीमाहरू
-------------
- Cloud Sync पहिलो चरणमा manual upload/restore हो; realtime collaboration/automatic conflict merge छैन.
- Cloud restore गर्दा cloud snapshot र attachments डाउनलोड हुन्छन्; Storage bucket निजी छ.
- Cloud मा upload असफल भए पुरानो cloud snapshot स्वतः मेटिँदैन.
- GitHub Pages मा प्रकाशित HTML/JS सार्वजनिक रूपमा पढ्न सकिन्छ; निजी अध्ययन डाटा भने Supabase Auth + RLS + private Storage मा राखिन्छ.
- Production अघि दुई उपकरणमा परीक्षण गर्नुहोस् र JSON backup कायम राख्नुहोस्.
