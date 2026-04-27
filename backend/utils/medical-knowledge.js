// ============================================
// MEDICAL KNOWLEDGE BASE (server-side mirror)
// Used by the chatbot and report scanner.
// Keep in sync with frontend/js/utils/medical-data.js for the keys we care about.
// ============================================

export const medicalKnowledge = {
    symptoms: {
        fever: { hindi: 'बुखार', category: 'general' },
        headache: { hindi: 'सिर दर्द', category: 'pain' },
        cough: { hindi: 'खांसी', category: 'respiratory' },
        cold: { hindi: 'सर्दी', category: 'respiratory' },
        sore_throat: { hindi: 'गला दुखना', category: 'respiratory' },
        body_ache: { hindi: 'शरीर दर्द', category: 'pain' },
        nausea: { hindi: 'जी मिचलाना', category: 'gastrointestinal' },
        vomiting: { hindi: 'उल्टी', category: 'gastrointestinal' },
        diarrhea: { hindi: 'दस्त', category: 'gastrointestinal' },
        constipation: { hindi: 'कब्ज', category: 'gastrointestinal' },
        stomach_pain: { hindi: 'पेट दर्द', category: 'pain' },
        chest_pain: { hindi: 'छाती में दर्द', category: 'cardiovascular' },
        shortness_of_breath: { hindi: 'सांस फूलना', category: 'respiratory' },
        dizziness: { hindi: 'चक्कर आना', category: 'neurological' },
        fatigue: { hindi: 'थकान', category: 'general' },
        weakness: { hindi: 'कमजोरी', category: 'general' },
        chills: { hindi: 'ठंड लगना', category: 'general' },
        sweating: { hindi: 'पसीना आना', category: 'general' },
        joint_pain: { hindi: 'जोड़ों का दर्द', category: 'musculoskeletal' },
        back_pain: { hindi: 'पीठ दर्द', category: 'musculoskeletal' },
        runny_nose: { hindi: 'नाक बहना', category: 'respiratory' },
        sneezing: { hindi: 'छींक आना', category: 'respiratory' },
        skin_rash: { hindi: 'त्वचा पर चकत्ते', category: 'dermatological' },
        itching: { hindi: 'खुजली', category: 'dermatological' },
        burning_urination: { hindi: 'पेशाब में जलन', category: 'urological' },
        loss_of_appetite: { hindi: 'भूख न लगना', category: 'gastrointestinal' },
        insomnia: { hindi: 'नींद न आना', category: 'neurological' },
        confusion: { hindi: 'दिमागी सुस्ती', category: 'neurological' },
        blurred_vision: { hindi: 'धुंधला दिखना', category: 'visual' },
        ear_pain: { hindi: 'कान का दर्द', category: 'ent' }
    },

    diseases: {
        common_cold: {
            name: 'Common Cold',
            symptoms: ['fever', 'cough', 'cold', 'runny_nose', 'sneezing', 'sore_throat', 'headache'],
            severity: 'mild',
            emergency: false,
            medicines: ['paracetamol', 'cetirizine'],
            homeRemedies: ['Gargle with warm salt water', 'Drink ginger honey tea', 'Steam inhalation']
        },
        flu: {
            name: 'Influenza',
            symptoms: ['fever', 'headache', 'body_ache', 'fatigue', 'cough', 'chills', 'weakness'],
            severity: 'moderate',
            emergency: false,
            medicines: ['paracetamol', 'ibuprofen'],
            homeRemedies: ['Get adequate rest', 'Drink turmeric milk', 'Stay hydrated']
        },
        gastroenteritis: {
            name: 'Gastroenteritis',
            symptoms: ['nausea', 'vomiting', 'diarrhea', 'stomach_pain', 'fever', 'weakness'],
            severity: 'moderate',
            emergency: false,
            medicines: ['omeprazole', 'oral_rehydration_salts'],
            homeRemedies: ['Follow BRAT diet', 'Drink coconut water', 'Stay hydrated']
        },
        migraine: {
            name: 'Migraine',
            symptoms: ['headache', 'nausea', 'vomiting', 'dizziness', 'blurred_vision'],
            severity: 'moderate',
            emergency: false,
            medicines: ['ibuprofen', 'paracetamol'],
            homeRemedies: ['Rest in a quiet, dark room', 'Apply cold compress', 'Practice deep breathing']
        },
        hypertension: {
            name: 'High Blood Pressure',
            symptoms: ['headache', 'dizziness', 'chest_pain', 'shortness_of_breath', 'blurred_vision'],
            severity: 'serious',
            emergency: true,
            medicines: ['amlodipine'],
            homeRemedies: ['Reduce salt intake', 'Practice yoga', 'Daily exercise']
        },
        urinary_tract_infection: {
            name: 'UTI',
            symptoms: ['burning_urination', 'fever', 'stomach_pain', 'weakness'],
            severity: 'moderate',
            emergency: false,
            medicines: ['ciprofloxacin'],
            homeRemedies: ['Drink lots of water', 'Cranberry juice', 'Avoid spicy food']
        },
        allergic_rhinitis: {
            name: 'Allergic Rhinitis',
            symptoms: ['sneezing', 'runny_nose', 'itching', 'cough'],
            severity: 'mild',
            emergency: false,
            medicines: ['cetirizine'],
            homeRemedies: ['Avoid allergens', 'Steam inhalation', 'Honey with warm water']
        },
        skin_allergy: {
            name: 'Skin Allergy',
            symptoms: ['skin_rash', 'itching'],
            severity: 'mild',
            emergency: false,
            medicines: ['cetirizine'],
            homeRemedies: ['Apply aloe vera gel', 'Cold compress', 'Avoid scratching']
        }
    },

    medicines: {
        paracetamol: {
            name: 'Paracetamol (Crocin)',
            usedFor: 'Fever, mild-to-moderate pain, headache',
            dosage: '500-1000 mg every 6 hours (max 4g/day for adults)',
            sideEffects: 'Rare; liver issues at high doses'
        },
        ibuprofen: {
            name: 'Ibuprofen (Brufen)',
            usedFor: 'Pain, inflammation, fever',
            dosage: '200-400 mg every 6-8 hours after food',
            sideEffects: 'Stomach upset, avoid in ulcers'
        },
        cetirizine: {
            name: 'Cetirizine (Zyrtec)',
            usedFor: 'Allergies, runny nose, itching, sneezing',
            dosage: '10 mg once daily',
            sideEffects: 'Drowsiness, dry mouth'
        },
        omeprazole: {
            name: 'Omeprazole',
            usedFor: 'Acidity, gastritis, ulcers',
            dosage: '20 mg once daily before breakfast',
            sideEffects: 'Headache, mild stomach upset'
        },
        oral_rehydration_salts: {
            name: 'ORS (Oral Rehydration Salts)',
            usedFor: 'Dehydration from diarrhea or vomiting',
            dosage: '1 sachet in 1 liter of clean water; sip frequently',
            sideEffects: 'Generally safe'
        },
        amlodipine: {
            name: 'Amlodipine',
            usedFor: 'High blood pressure',
            dosage: '5-10 mg once daily',
            sideEffects: 'Ankle swelling, flushing'
        },
        ciprofloxacin: {
            name: 'Ciprofloxacin',
            usedFor: 'Bacterial infections (incl. UTIs)',
            dosage: '500 mg twice daily for 5-7 days',
            sideEffects: 'Nausea, avoid dairy at the same time'
        }
    }
};

export default medicalKnowledge;
