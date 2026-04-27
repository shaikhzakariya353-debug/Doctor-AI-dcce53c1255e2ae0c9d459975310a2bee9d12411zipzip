import express from 'express';
import { authenticateToken } from '../utils/token.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../config.js';
import { medicalKnowledge } from '../utils/medical-knowledge.js';

const router = express.Router();

// Detect symptom keywords in a free-text message
function findSymptoms(text) {
    const lower = text.toLowerCase();
    const found = [];
    for (const [key, info] of Object.entries(medicalKnowledge.symptoms)) {
        const human = key.replace(/_/g, ' ');
        if (lower.includes(human) || lower.includes(key) || (info.hindi && lower.includes(info.hindi.toLowerCase()))) {
            found.push({ key, human });
        }
    }
    return found;
}

// Score diseases by symptom overlap
function rankDiseases(symptomKeys) {
    const scores = [];
    for (const [key, d] of Object.entries(medicalKnowledge.diseases)) {
        const matched = d.symptoms.filter(s => symptomKeys.includes(s));
        if (matched.length > 0) {
            scores.push({
                key,
                name: d.name,
                severity: d.severity,
                emergency: d.emergency,
                medicines: d.medicines || [],
                homeRemedies: d.homeRemedies || [],
                matchScore: Math.round((matched.length / d.symptoms.length) * 100),
                matchedCount: matched.length
            });
        }
    }
    return scores.sort((a, b) => b.matchScore - a.matchScore).slice(0, 3);
}

// Check for medicine queries
function findMedicineQuery(text) {
    const lower = text.toLowerCase();
    for (const [key, med] of Object.entries(medicalKnowledge.medicines)) {
        if (lower.includes(key.replace(/_/g, ' ')) || lower.includes(med.name.toLowerCase())) {
            return { key, ...med };
        }
    }
    return null;
}

// Build a doctor-style reply
function buildReply(message) {
    const text = (message || '').trim();
    if (!text) {
        return { reply: "Hello! I'm your AI Doctor assistant. Tell me how you're feeling or describe your symptoms.", intent: 'greeting' };
    }

    const lower = text.toLowerCase();

    // Greetings
    if (/^(hi|hello|hey|namaste|namashkar|good (morning|afternoon|evening))/i.test(text)) {
        return {
            reply: "Hello! 👋 I'm your AI Doctor. You can describe symptoms (e.g. \"I have fever and cough\"), ask about a medicine, or paste a medical report. What's bothering you today?",
            intent: 'greeting'
        };
    }

    // Goodbyes
    if (/(bye|thank you|thanks|thx)/i.test(lower)) {
        return { reply: "Take care! 🌿 Remember to consult a real doctor for serious concerns.", intent: 'goodbye' };
    }

    // Emergency override
    const emergencyWords = ['chest pain', 'cant breathe', "can't breathe", 'unconscious', 'severe bleeding', 'suicide', 'heart attack', 'stroke'];
    if (emergencyWords.some(w => lower.includes(w))) {
        return {
            reply: "🚨 **This sounds serious.** Please call emergency services (108 in India / 911 in US) or go to the nearest hospital immediately. I can give general info but you need urgent in-person care.",
            intent: 'emergency',
            emergency: true
        };
    }

    // Medicine query
    const med = findMedicineQuery(text);
    if (med) {
        return {
            reply: `💊 **${med.name}**\n\n• Used for: ${med.usedFor}\n• Typical dosage: ${med.dosage}\n• Common side effects: ${med.sideEffects}\n\n⚠️ Always confirm dosage with a doctor or pharmacist before taking any medicine.`,
            intent: 'medicine',
            medicine: med
        };
    }

    // Symptom analysis
    const symptoms = findSymptoms(text);
    if (symptoms.length > 0) {
        const symptomKeys = symptoms.map(s => s.key);
        const diseases = rankDiseases(symptomKeys);
        const symList = symptoms.map(s => s.human).join(', ');

        if (diseases.length === 0) {
            return {
                reply: `I noticed these symptoms: **${symList}**.\n\nI couldn't match a specific condition. Could you tell me more — when did it start, and is anything making it worse? You can also use the Symptom Analysis page for a deeper check.`,
                intent: 'symptom_unmatched',
                symptoms
            };
        }

        const top = diseases[0];
        const meds = top.medicines.slice(0, 3).join(', ') || 'none on record';
        const remedy = (top.homeRemedies && top.homeRemedies[0]) || 'rest and hydration';

        let reply = `Based on the symptoms (**${symList}**), the most likely match is **${top.name}** (${top.matchScore}% match, ${top.severity}).\n\n`;
        reply += `💊 Common medicines: ${meds}\n🏠 Home remedy: ${remedy}\n`;
        if (diseases.length > 1) {
            reply += `\nOther possibilities: ${diseases.slice(1).map(d => `${d.name} (${d.matchScore}%)`).join(', ')}.`;
        }
        reply += `\n\n⚠️ This is not a diagnosis — please confirm with a real doctor.`;

        return { intent: 'symptom_match', symptoms, diseases, reply };
    }

    // Fallback
    return {
        reply: "I'm not sure I understood. Try describing what you're feeling — for example: \"I have headache and fever since yesterday\" — or ask about a specific medicine like paracetamol.",
        intent: 'fallback'
    };
}

// POST /api/chat — public so the chat widget works on the landing page too
router.post('/', async (req, res) => {
    try {
        const { message } = req.body || {};
        const result = buildReply(message);
        res.status(HTTP_STATUS.OK).json(result);
    } catch (err) {
        console.error('Chat error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

// POST /api/chat/auth — same but requires login (for future use)
router.post('/auth', authenticateToken, async (req, res) => {
    try {
        const { message } = req.body || {};
        const result = buildReply(message);
        res.status(HTTP_STATUS.OK).json(result);
    } catch (err) {
        console.error('Chat error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

export default router;
