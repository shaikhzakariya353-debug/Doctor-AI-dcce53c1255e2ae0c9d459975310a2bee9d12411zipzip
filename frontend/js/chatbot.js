// Floating AI Doctor chatbot widget

const STORAGE_KEY = 'aiDoctorChatHistory';

class Chatbot {
    constructor() {
        this.messages = this.loadHistory();
        this.attached = false;
    }

    init() {
        if (this.attached) return;
        const toggle = document.getElementById('chatbotToggle');
        const close = document.getElementById('chatbotClose');
        const panel = document.getElementById('chatbotPanel');
        const form = document.getElementById('chatbotForm');
        const input = document.getElementById('chatbotInput');
        if (!toggle || !panel || !form) return;

        toggle.addEventListener('click', () => panel.classList.toggle('hidden'));
        close.addEventListener('click', () => panel.classList.add('hidden'));

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const text = input.value.trim();
            if (!text) return;
            input.value = '';
            this.addMessage('user', text);
            await this.sendToBot(text);
        });

        // Render any saved history
        this.renderAll();
        if (this.messages.length === 0) {
            this.addMessage('bot', "Hi! I'm your AI Doctor. Tell me what you're feeling, ask about a medicine, or paste part of your report.");
        }

        this.attached = true;
    }

    loadHistory() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch { return []; }
    }

    saveHistory() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages.slice(-50)));
        } catch {}
    }

    renderAll() {
        const wrap = document.getElementById('chatbotMessages');
        if (!wrap) return;
        wrap.innerHTML = '';
        this.messages.forEach(m => this._renderOne(m));
        wrap.scrollTop = wrap.scrollHeight;
    }

    _renderOne(msg) {
        const wrap = document.getElementById('chatbotMessages');
        if (!wrap) return;
        const el = document.createElement('div');
        el.className = `chat-msg chat-msg--${msg.from}`;
        // Convert basic markdown (**bold**, line breaks)
        const html = (msg.text || '')
            .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
            .replace(/\n/g, '<br>');
        el.innerHTML = html;
        wrap.appendChild(el);
        wrap.scrollTop = wrap.scrollHeight;
    }

    addMessage(from, text) {
        const msg = { from, text, ts: Date.now() };
        this.messages.push(msg);
        this._renderOne(msg);
        this.saveHistory();
    }

    async sendToBot(text) {
        const wrap = document.getElementById('chatbotMessages');
        const typingEl = document.createElement('div');
        typingEl.className = 'chat-msg chat-msg--bot chat-typing';
        typingEl.innerHTML = '<em>typing…</em>';
        wrap.appendChild(typingEl);
        wrap.scrollTop = wrap.scrollHeight;

        try {
            const res = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ message: text })
            });
            const data = await res.json();
            typingEl.remove();
            this.addMessage('bot', data.reply || "Sorry, I couldn't process that.");

            // If the bot recommends medicines, show "Book" buttons
            if (data.bookableMedicines && data.bookableMedicines.length > 0) {
                this._renderBookButtons(data.bookableMedicines);
            }
        } catch (err) {
            typingEl.remove();
            this.addMessage('bot', "⚠️ Couldn't reach the server. Please try again.");
        }
    }

    _renderBookButtons(medicines) {
        const wrap = document.getElementById('chatbotMessages');
        if (!wrap) return;

        const row = document.createElement('div');
        row.className = 'chat-book-row';

        const label = document.createElement('div');
        label.className = 'chat-book-label';
        label.textContent = '🛒 Book medicines recommended above:';
        row.appendChild(label);

        const pills = document.createElement('div');
        pills.className = 'chat-book-pills';

        medicines.forEach(med => {
            const btn = document.createElement('button');
            btn.className = 'chat-book-btn';
            btn.textContent = `+ ${med.name}`;
            btn.title = `Add ${med.name} to cart (₹100)`;
            btn.addEventListener('click', () => {
                if (typeof window.addMedicineFromChat === 'function') {
                    window.addMedicineFromChat(med.name);
                    btn.textContent = `✅ ${med.name}`;
                    btn.disabled = true;
                } else {
                    alert('Please log in and visit the app to add medicines to cart.');
                }
            });
            pills.appendChild(btn);
        });

        row.appendChild(pills);
        wrap.appendChild(row);
        wrap.scrollTop = wrap.scrollHeight;
    }
}

export const chatbot = new Chatbot();
window.chatbot = chatbot;
