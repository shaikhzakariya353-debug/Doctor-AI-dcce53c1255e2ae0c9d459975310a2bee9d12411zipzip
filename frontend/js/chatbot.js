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
        // Show typing indicator
        const typing = { from: 'bot', text: '<em>typing…</em>' };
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
        } catch (err) {
            typingEl.remove();
            this.addMessage('bot', "⚠️ Couldn't reach the server. Please try again.");
        }
    }
}

export const chatbot = new Chatbot();
window.chatbot = chatbot;
