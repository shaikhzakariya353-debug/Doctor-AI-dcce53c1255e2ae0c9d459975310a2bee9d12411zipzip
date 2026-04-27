import express from 'express';
import { authenticateToken } from '../utils/token.js';
import { saveAnalysis } from '../utils/db.js';
import { HTTP_STATUS, ERROR_MESSAGES } from '../config.js';
import { medicalKnowledge } from '../utils/medical-knowledge.js';

const router = express.Router();

/**
 * Scan a medical report (text). Detects symptoms, possible conditions, and
 * mentioned medicines using keyword matching against our medical knowledge base.
 *
 * Body: { text: string, save?: boolean }
 */
router.post('/scan', authenticateToken, async (req, res) => {
    try {
        const { text, save = false } = req.body || {};
        if (!text || typeof text !== 'string' || text.trim().length < 10) {
            return res.status(HTTP_STATUS.BAD_REQUEST).json({
                error: 'Please paste at least 10 characters of report text.'
            });
        }

        const lower = text.toLowerCase();

        // Detect symptoms
        const symptoms = [];
        for (const [key, info] of Object.entries(medicalKnowledge.symptoms)) {
            const human = key.replace(/_/g, ' ');
            const hindi = (info.hindi || '').toLowerCase();
            if (lower.includes(human) || lower.includes(key) || (hindi && lower.includes(hindi))) {
                symptoms.push({ key, name: human, hindi: info.hindi });
            }
        }

        // Detect mentioned medicines
        const medicines = [];
        for (const [key, med] of Object.entries(medicalKnowledge.medicines)) {
            if (lower.includes(med.name.toLowerCase()) || lower.includes(key.replace(/_/g, ' '))) {
                medicines.push({ key, ...med });
            }
        }

        // Score diseases by symptom overlap
        const diseases = [];
        const symptomKeys = symptoms.map(s => s.key);
        for (const [key, d] of Object.entries(medicalKnowledge.diseases)) {
            const matched = d.symptoms.filter(s => symptomKeys.includes(s));
            if (matched.length > 0) {
                diseases.push({
                    key,
                    name: d.name,
                    severity: d.severity,
                    matchScore: Math.round((matched.length / d.symptoms.length) * 100),
                    matchedCount: matched.length
                });
            }
        }
        diseases.sort((a, b) => b.matchScore - a.matchScore);

        // Detect emergency keywords
        const emergencyWords = ['chest pain', 'shortness of breath', 'unconscious', 'severe bleeding', 'stroke', 'heart attack'];
        const emergency = emergencyWords.some(w => lower.includes(w));

        const summary = {
            charactersScanned: text.length,
            symptoms,
            possibleConditions: diseases.slice(0, 5),
            mentionedMedicines: medicines,
            emergency,
            emergencyMessage: emergency
                ? '⚠️ The report mentions symptoms that may need urgent care. Please consult a doctor immediately.'
                : null
        };

        // Optionally save as an analysis record
        if (save && symptoms.length > 0) {
            try {
                const saved = await saveAnalysis({
                    user_id: req.userId,
                    symptoms: symptoms.map(s => s.key),
                    diagnosis_results: diseases.slice(0, 5),
                    recommended_medicines: medicines,
                    home_remedies: [],
                    emergency_flag: emergency,
                    emergency_message: summary.emergencyMessage
                });
                summary.savedAnalysisId = saved.id;
            } catch (e) {
                console.warn('Could not save report analysis:', e.message);
            }
        }

        res.status(HTTP_STATUS.OK).json({ summary });
    } catch (err) {
        console.error('Report scan error:', err);
        res.status(HTTP_STATUS.INTERNAL_ERROR).json({ error: ERROR_MESSAGES.INTERNAL_ERROR });
    }
});

export default router;
