import express from 'express';
import { authenticateToken } from '../utils/token.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../config.js';
import { medicalKnowledge } from '../utils/medical-knowledge.js';
import {
    symptomSynonyms,
    medicineSynonyms,
    greetingPatterns,
    goodbyePatterns,
    emergencyPatterns,
    detectLanguage,
    replies
} from '../utils/hinglish-map.js';

const router = express.Router();

// Detect symptom keywords in a free-text message (English / Hindi / Hinglish)
function findSymptoms(text) {
    const lower = text.toLowerCase();
    const found = [];
    const seen = new Set();

    for (const [key, synonyms] of Object.entries(symptomSynonyms)) {
        const hit = synonyms.find(s => lower.includes(s.toLowerCase()));
        if (hit && !seen.has(key)) {
            seen.add(key);
            const info = medicalKnowledge.symptoms[key];
            found.push({ key, human: key.replace(/_/g, ' '), hindi: info?.hindi || '' });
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

// Check for medicine queries (English brand names + Hinglish/Hindi)
function findMedicineQuery(text) {
    const lower = text.toLowerCase();
    for (const [key, synonyms] of Object.entries(medicineSynonyms)) {
        if (synonyms.some(s => lower.includes(s.toLowerCase()))) {
            const med = medicalKnowledge.medicines[key];
            if (med) return { key, ...med };
        }
    }
    return null;
}

// Build a doctor-style reply, matching the language the user typed in
function buildReply(message) {
    const text = (message || '').trim();
    const lang = detectLanguage(text);
    const r = replies[lang] || replies.en;

    if (!text) {
        return { reply: r.empty, intent: 'greeting', language: lang };
    }

    // Greetings
    if (greetingPatterns.some(p => p.test(text))) {
        return { reply: r.greeting, intent: 'greeting', language: lang };
    }

    // Goodbyes
    if (goodbyePatterns.some(p => p.test(text))) {
        return { reply: r.goodbye, intent: 'goodbye', language: lang };
    }

    // Emergency override
    if (emergencyPatterns.some(p => p.test(text))) {
        return { reply: r.emergency, intent: 'emergency', emergency: true, language: lang };
    }

    // Medicine query
    const med = findMedicineQuery(text);
    if (med) {
        return {
            reply: r.medicine(med),
            intent: 'medicine',
            medicine: med,
            language: lang,
            bookableMedicines: [{ name: med.name || med.key, key: med.key }]
        };
    }

    // Symptom analysis
    const symptoms = findSymptoms(text);
    if (symptoms.length > 0) {
        const symptomKeys = symptoms.map(s => s.key);
        const diseases = rankDiseases(symptomKeys);
        // For Hindi reply, prefer Hindi symptom names if available
        const symList = symptoms.map(s => (lang === 'hi' && s.hindi) ? s.hindi : s.human).join(', ');

        if (diseases.length === 0) {
            return { reply: r.unmatched(symList), intent: 'symptom_unmatched', symptoms, language: lang };
        }

        const top = diseases[0];
        const meds = top.medicines.slice(0, 3).join(', ') || 'paracetamol';
        const remedy = (top.homeRemedies && top.homeRemedies[0]) || 'rest and hydration';
        const others = diseases.length > 1
            ? diseases.slice(1).map(d => `${d.name} (${d.matchScore}%)`).join(', ')
            : '';

        // Build bookable medicine list from the top matched disease
        const bookableMedicines = top.medicines.slice(0, 3).map(m => ({
            name: m.charAt(0).toUpperCase() + m.slice(1),
            key: m
        }));

        return {
            intent: 'symptom_match',
            symptoms,
            diseases,
            language: lang,
            bookableMedicines,
            reply: r.match(symList, top, meds, remedy, others)
        };
    }

    // Fallback
    return { reply: r.fallback, intent: 'fallback', language: lang };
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
