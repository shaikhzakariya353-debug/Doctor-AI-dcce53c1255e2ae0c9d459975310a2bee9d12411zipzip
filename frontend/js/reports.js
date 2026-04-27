// Report scanning page logic

import { authManager } from './auth.js';
import * as helpers from './utils/helpers.js';

class ReportScanner {
    constructor() {
        this.attached = false;
    }

    init() {
        if (this.attached) return;
        const btn = document.getElementById('scanReportBtn');
        const fileInput = document.getElementById('reportImage');
        if (!btn) return;

        btn.addEventListener('click', () => this.handleScan());

        // Read text/image files into the textarea
        if (fileInput) {
            fileInput.addEventListener('change', (e) => this.handleFile(e));
        }

        this.attached = true;
    }

    async handleFile(e) {
        const file = e.target.files?.[0];
        if (!file) return;
        const textArea = document.getElementById('reportText');

        if (file.type.startsWith('text/')) {
            textArea.value = await file.text();
            helpers.showToast('Text file loaded — click Scan Report', 'info');
            return;
        }
        if (file.type.startsWith('image/')) {
            // No bundled OCR — give the user a clear path.
            helpers.showToast('Image uploaded. For best results, type or paste the report text below as well.', 'info');
            // Append a marker so the scan still runs over whatever text is already there.
            if (!textArea.value.trim()) {
                textArea.placeholder = `(Image "${file.name}" attached — please paste the visible text from the report into this box for analysis.)`;
            }
            return;
        }
        helpers.showToast('Unsupported file type. Please paste the report text instead.', 'error');
    }

    async handleScan() {
        const text = document.getElementById('reportText')?.value?.trim();
        const save = document.getElementById('saveReportCheck')?.checked || false;
        const resultBox = document.getElementById('reportResult');

        if (!text || text.length < 10) {
            helpers.showToast('Please paste at least 10 characters of report text.', 'error');
            return;
        }
        if (!authManager.isAuthenticated()) {
            helpers.showToast('Please log in to scan reports.', 'error');
            return;
        }

        helpers.showToast('Scanning report...', 'info');
        try {
            const res = await fetch('/api/reports/scan', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authManager.getToken()}`
                },
                body: JSON.stringify({ text, save })
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Scan failed');
            this.renderResult(data.summary);
            helpers.showToast('Scan complete!', 'success');
        } catch (err) {
            helpers.showToast(err.message, 'error');
            if (resultBox) {
                resultBox.classList.remove('hidden');
                resultBox.innerHTML = `<div class="report-error">⚠️ ${err.message}</div>`;
            }
        }
    }

    renderResult(s) {
        const box = document.getElementById('reportResult');
        if (!box) return;
        box.classList.remove('hidden');

        const escape = (str) => String(str).replace(/[&<>]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));

        const symptomsHtml = s.symptoms.length
            ? s.symptoms.map(x => `<span class="chip">${escape(x.name)}</span>`).join('')
            : '<em>None detected</em>';

        const condHtml = s.possibleConditions.length
            ? s.possibleConditions.map(c => `
                <li>
                    <strong>${escape(c.name)}</strong>
                    <span class="chip chip--score">${c.matchScore}% match</span>
                    <span class="chip chip--${escape(c.severity)}">${escape(c.severity)}</span>
                </li>`).join('')
            : '<li><em>No matching conditions</em></li>';

        const medsHtml = s.mentionedMedicines.length
            ? s.mentionedMedicines.map(m => `
                <li>
                    <strong>${escape(m.name)}</strong> —
                    <span>${escape(m.usedFor)}</span>
                    <div class="meds-meta">Dosage: ${escape(m.dosage)}</div>
                </li>`).join('')
            : '<li><em>No known medicines detected</em></li>';

        const emergencyHtml = s.emergency
            ? `<div class="report-emergency">🚨 ${escape(s.emergencyMessage)}</div>` : '';

        const savedHtml = s.savedAnalysisId
            ? `<div class="report-saved">✅ Saved to your history (id: ${escape(s.savedAnalysisId)})</div>` : '';

        box.innerHTML = `
            ${emergencyHtml}
            <div class="report-section">
                <h3>🩺 Detected symptoms</h3>
                <div class="chip-list">${symptomsHtml}</div>
            </div>
            <div class="report-section">
                <h3>📋 Possible conditions</h3>
                <ul class="report-list">${condHtml}</ul>
            </div>
            <div class="report-section">
                <h3>💊 Medicines mentioned</h3>
                <ul class="report-list">${medsHtml}</ul>
            </div>
            ${savedHtml}
            <div class="report-disclaimer">
                ⚠️ This is a keyword-based summary, not a diagnosis. Always confirm with a qualified doctor.
            </div>
        `;
    }
}

export const reportScanner = new ReportScanner();
window.reportScanner = reportScanner;
