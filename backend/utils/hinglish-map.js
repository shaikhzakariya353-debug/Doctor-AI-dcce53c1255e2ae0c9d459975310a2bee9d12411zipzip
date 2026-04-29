// ============================================
// HINGLISH / HINDI keyword mappings
// Maps Roman-script Hindi (Hinglish) and Devanagari Hindi
// to the symptom/medicine keys used in medical-knowledge.js.
// ============================================

// Symptom synonyms — many spellings since Hinglish has no fixed spelling
export const symptomSynonyms = {
    fever:                ['bukhar', 'bukar', 'fever', 'taap', 'jwar', 'jvar', 'बुखार', 'ज्वर'],
    headache:             ['sir dard', 'sirdard', 'sir mein dard', 'sar dard', 'sardard', 'sar mein dard', 'headache', 'सिर दर्द', 'सर दर्द'],
    cough:                ['khansi', 'khaansi', 'khasi', 'cough', 'खांसी', 'खाँसी'],
    cold:                 ['sardi', 'jukam', 'zukam', 'jukaam', 'cold', 'सर्दी', 'जुकाम'],
    sore_throat:          ['gala dukhna', 'gale mein dard', 'gala kharab', 'gala dard', 'sore throat', 'गला दुखना', 'गले में दर्द'],
    body_ache:            ['badan dard', 'sharir dard', 'body pain', 'body ache', 'badan mein dard', 'शरीर दर्द', 'बदन दर्द'],
    nausea:               ['ji michlana', 'jee michalna', 'matli', 'nausea', 'जी मिचलाना', 'मतली'],
    vomiting:             ['ulti', 'ulty', 'vomit', 'vomiting', 'qai', 'उल्टी'],
    diarrhea:             ['dast', 'loose motion', 'diarrhea', 'pet kharab', 'दस्त'],
    constipation:         ['kabz', 'kabj', 'constipation', 'कब्ज'],
    stomach_pain:         ['pet dard', 'pet mein dard', 'pet dukhna', 'stomach pain', 'पेट दर्द'],
    chest_pain:           ['chati dard', 'chhati mein dard', 'seene mein dard', 'chest pain', 'छाती में दर्द', 'सीने में दर्द'],
    shortness_of_breath:  ['saans phulna', 'saans lene mein takleef', 'dam phulna', 'shortness of breath', 'सांस फूलना', 'साँस फूलना'],
    dizziness:            ['chakkar', 'chakkar aana', 'dizziness', 'चक्कर आना', 'चक्कर'],
    fatigue:              ['thakan', 'thakaan', 'tiredness', 'fatigue', 'थकान'],
    weakness:             ['kamzori', 'kamjori', 'weakness', 'कमजोरी'],
    chills:               ['thand lagna', 'sardi lagna', 'chills', 'kapkapi', 'ठंड लगना'],
    sweating:             ['paseena', 'pasina', 'paseena aana', 'sweating', 'पसीना', 'पसीना आना'],
    joint_pain:           ['joron mein dard', 'jodon ka dard', 'joint pain', 'ghutne ka dard', 'जोड़ों का दर्द'],
    back_pain:            ['kamar dard', 'peeth dard', 'pith dard', 'back pain', 'पीठ दर्द', 'कमर दर्द'],
    runny_nose:           ['naak behna', 'nak behna', 'runny nose', 'naak se paani', 'नाक बहना'],
    sneezing:             ['cheenk', 'chink aana', 'sneeze', 'sneezing', 'छींक', 'छींक आना'],
    skin_rash:            ['daane', 'chakatte', 'skin rash', 'rash', 'त्वचा पर चकत्ते', 'दाने'],
    itching:              ['khujli', 'khujlee', 'itching', 'itch', 'खुजली'],
    burning_urination:    ['peshab mein jalan', 'peshaab mein jalan', 'burning urination', 'पेशाब में जलन'],
    loss_of_appetite:     ['bhookh nahi', 'bhukh nahi lagti', 'bhook nahi', 'loss of appetite', 'भूख न लगना'],
    insomnia:             ['neend nahi', 'nind nahi aati', 'insomnia', 'नींद न आना'],
    confusion:            ['ghabrahat', 'dimagi sustii', 'confusion', 'दिमागी सुस्ती'],
    blurred_vision:       ['dhundla dikhna', 'dhundhla', 'blurred vision', 'धुंधला दिखना'],
    ear_pain:             ['kaan dard', 'kaan mein dard', 'ear pain', 'कान का दर्द']
};

// Medicine name synonyms (brand names, Hinglish spellings)
export const medicineSynonyms = {
    paracetamol: ['paracetamol', 'crocin', 'dolo', 'calpol', 'पैरासिटामोल', 'क्रोसिन'],
    ibuprofen:   ['ibuprofen', 'brufen', 'combiflam', 'इब्यूप्रोफेन'],
    cetirizine:  ['cetirizine', 'cetrizine', 'zyrtec', 'alerid', 'सेटीरिज़ीन'],
    omeprazole:  ['omeprazole', 'omez', 'pantop', 'pantoprazole', 'ओमेप्राज़ोल'],
    oral_rehydration_salts: ['ors', 'electral', 'oral rehydration'],
    amlodipine:  ['amlodipine', 'amlong', 'amlokind', 'एम्लोडिपिन'],
    ciprofloxacin: ['ciprofloxacin', 'cipro', 'ciplox', 'सिप्रोफ्लोक्सासिन']
};

// Greetings in different languages/scripts
export const greetingPatterns = [
    /^(hi|hello|hey|good (morning|afternoon|evening))/i,
    /^(namaste|namaskar|namashkar|namaskaar|salaam|adab)/i,
    /^(ram ram|jai shri|hare krishna)/i,
    /^(नमस्ते|नमस्कार|राम राम)/
];

// Goodbye patterns
export const goodbyePatterns = [
    /(bye|thank you|thanks|thx)/i,
    /(shukriya|dhanyavaad|dhanyavad|alvida|phir milenge)/i,
    /(शुक्रिया|धन्यवाद|अलविदा)/
];

// Emergency phrases
export const emergencyPatterns = [
    /chest pain|cant breathe|can't breathe|unconscious|severe bleeding|suicide|heart attack|stroke/i,
    /seene mein dard|chati mein dard|saans nahi|behosh|bahut khoon|heart attack/i,
    /छाती में दर्द|सीने में दर्द|साँस नहीं|बेहोश|दिल का दौरा/
];

// Detect which language to reply in: 'hi' (Devanagari), 'hinglish', 'en'
export function detectLanguage(text) {
    if (!text) return 'en';
    // Devanagari Unicode range
    if (/[\u0900-\u097F]/.test(text)) return 'hi';

    const lower = text.toLowerCase();
    // Hinglish indicator words — common transliterated tokens
    const hinglishMarkers = [
        'namaste', 'namaskar', 'namashkar', 'salaam', 'adab', 'shukriya',
        'dhanyavaad', 'dhanyavad', 'alvida', 'ram ram',
        'bukhar', 'sardi', 'khansi', 'khaansi', 'jukam', 'sir dard', 'sar dard',
        'pet dard', 'kamar dard', 'badan dard', 'chakkar', 'thakan', 'kamzori',
        'ulti', 'dast', 'kabz', 'naak behna', 'gala', 'chati', 'seene',
        'saans', 'paseena', 'khujli', 'daane', 'peshab', 'bhookh', 'neend',
        'mujhe', 'mereko', 'mere ko', 'mera', 'meri', 'mujhko', 'kya hai',
        'ho raha', 'ho rahi', 'lag raha', 'lag rahi', 'hai bhai', 'kaisa',
        'kaise', 'kyu', 'kyun', 'theek', 'thik', 'nahi', 'nahin', 'haan',
        'kuch', 'aaj', 'kal', 'roz', 'din se', 'raat', 'subah', 'shaam',
        'dawai', 'davai', 'goli', 'tablet', 'medicine kya', 'ilaj', 'ilaaj',
        'dard ho raha', 'pareshani', 'takleef'
    ];
    if (hinglishMarkers.some(m => lower.includes(m))) return 'hinglish';

    return 'en';
}

// ============================================
// REPLIES — three language variants per intent
// ============================================
export const replies = {
    en: {
        empty:    "Hello! I'm your AI Doctor assistant. Tell me how you're feeling or describe your symptoms.",
        greeting: "Hello! 👋 I'm your AI Doctor. You can describe your symptoms (e.g. \"I have fever and cough\"), ask about a medicine, or paste a medical report. What's bothering you today?",
        goodbye:  "Take care! 🌿 Remember to consult a real doctor for serious concerns.",
        emergency: "🚨 **This sounds serious.** Please call emergency services (108 in India / 911 in US) or go to the nearest hospital immediately. I can give general info but you need urgent in-person care.",
        unmatched: (symList) => `I noticed these symptoms: **${symList}**.\n\nI couldn't match a specific condition. Could you tell me more — when did it start, and is anything making it worse?`,
        match: (symList, top, meds, remedy, others) => {
            let r = `Based on the symptoms (**${symList}**), the most likely match is **${top.name}** (${top.matchScore}% match, ${top.severity}).\n\n`;
            r += `💊 Common medicines: ${meds}\n🏠 Home remedy: ${remedy}\n`;
            if (others) r += `\nOther possibilities: ${others}.`;
            r += `\n\n⚠️ This is not a diagnosis — please confirm with a real doctor.`;
            return r;
        },
        medicine: (m) => `💊 **${m.name}**\n\n• Used for: ${m.usedFor}\n• Typical dosage: ${m.dosage}\n• Common side effects: ${m.sideEffects}\n\n⚠️ Always confirm dosage with a doctor or pharmacist before taking any medicine.`,
        fallback: "I'm not sure I understood. Try describing what you're feeling — for example: \"I have headache and fever since yesterday\" — or ask about a specific medicine like paracetamol."
    },
    hinglish: {
        empty:    "Namaste! Main aapka AI Doctor hoon. Mujhe bataiye aap kaisa mehsoos kar rahe hain ya apne symptoms describe kijiye.",
        greeting: "Namaste! 👋 Main aapka AI Doctor hoon. Aap apne symptoms bata sakte hain (jaise \"mujhe bukhar aur khansi hai\"), kisi dawai ke baare mein pooch sakte hain, ya medical report paste kar sakte hain. Aaj kya takleef hai?",
        goodbye:  "Apna khayal rakhiye! 🌿 Serious problem ke liye asli doctor se zaroor milein.",
        emergency: "🚨 **Yeh serious lag raha hai.** Turant emergency services ko call karein (India mein 108) ya nazdeeki hospital jayein. Main general info de sakta hoon, lekin aapko urgent in-person treatment chahiye.",
        unmatched: (symList) => `Maine yeh symptoms note kiye: **${symList}**.\n\nKoi specific condition match nahi ho payi. Aur batayein — yeh kab se ho raha hai, aur kis cheez se badhta hai?`,
        match: (symList, top, meds, remedy, others) => {
            let r = `Aapke symptoms (**${symList}**) ke hisaab se sabse zyada chance **${top.name}** ka hai (${top.matchScore}% match, ${top.severity}).\n\n`;
            r += `💊 Aam dawaiyan: ${meds}\n🏠 Gharelu upay: ${remedy}\n`;
            if (others) r += `\nDoosri possibilities: ${others}.`;
            r += `\n\n⚠️ Yeh diagnosis nahi hai — kripya asli doctor se confirm karein.`;
            return r;
        },
        medicine: (m) => `💊 **${m.name}**\n\n• Kis liye: ${m.usedFor}\n• Dosage: ${m.dosage}\n• Side effects: ${m.sideEffects}\n\n⚠️ Koi bhi dawai lene se pehle doctor ya chemist se zaroor pooch lein.`,
        fallback: "Mujhe samajh nahi aaya. Aap apni takleef bata sakte hain — jaise \"mujhe kal se sir dard aur bukhar hai\" — ya kisi dawai ka naam puchein jaise paracetamol."
    },
    hi: {
        empty:    "नमस्ते! मैं आपका AI डॉक्टर हूँ। मुझे बताइए आप कैसा महसूस कर रहे हैं या अपने लक्षण बताइए।",
        greeting: "नमस्ते! 👋 मैं आपका AI डॉक्टर हूँ। आप अपने लक्षण बता सकते हैं (जैसे \"मुझे बुखार और खांसी है\"), किसी दवा के बारे में पूछ सकते हैं, या मेडिकल रिपोर्ट भेज सकते हैं। आज क्या तकलीफ़ है?",
        goodbye:  "अपना ख्याल रखिए! 🌿 गंभीर समस्या के लिए असली डॉक्टर से ज़रूर मिलें।",
        emergency: "🚨 **यह गंभीर लग रहा है।** तुरंत एम्बुलेंस बुलाइए (108) या नज़दीकी अस्पताल जाइए। मैं केवल सामान्य जानकारी दे सकता हूँ, आपको तुरंत डॉक्टर की ज़रूरत है।",
        unmatched: (symList) => `मैंने ये लक्षण देखे: **${symList}**।\n\nकोई एक रोग पक्का नहीं हो पाया। थोड़ा और बताइए — यह कब से है और किस चीज़ से बढ़ता है?`,
        match: (symList, top, meds, remedy, others) => {
            let r = `आपके लक्षणों (**${symList}**) के आधार पर सबसे ज़्यादा संभावना **${top.name}** की है (${top.matchScore}% मिलान, ${top.severity})।\n\n`;
            r += `💊 आम दवाइयाँ: ${meds}\n🏠 घरेलू उपाय: ${remedy}\n`;
            if (others) r += `\nअन्य संभावनाएँ: ${others}।`;
            r += `\n\n⚠️ यह निदान नहीं है — कृपया असली डॉक्टर से पुष्टि करें।`;
            return r;
        },
        medicine: (m) => `💊 **${m.name}**\n\n• किसके लिए: ${m.usedFor}\n• खुराक: ${m.dosage}\n• साइड इफ़ेक्ट: ${m.sideEffects}\n\n⚠️ कोई भी दवा लेने से पहले डॉक्टर या केमिस्ट से ज़रूर पूछें।`,
        fallback: "मुझे समझ नहीं आया। आप अपनी तकलीफ़ बताइए — जैसे \"मुझे कल से सिर दर्द और बुखार है\" — या किसी दवा का नाम पूछिए जैसे paracetamol।"
    }
};
