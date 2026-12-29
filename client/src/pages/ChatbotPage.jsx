import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles } from 'lucide-react';
import { api } from '../services/api';

const QUICK_PROMPTS = [
  'Find an available computer lab',
  'Which seminar halls can accommodate 100 students?',
  'Find a classroom with a projector',
  'Show my upcoming bookings',
  'Recommend a resource for a workshop with 60 students',
  'What resources are available today?',
];

export function ChatbotPage() {
  const [messages, setMessages] = useState([
    {
      sender: 'bot',
      text: "Hi! I'm the CampusConnect AI Campus Assistant. Ask me anything about available labs, seminar halls, classrooms, projectors, or your upcoming bookings.",
      resources: [],
    },
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (textToSend) => {
    const msg = (textToSend ?? input).trim();
    if (!msg) return;
    setMessages((prev) => [...prev, { sender: 'user', text: msg }]);
    setInput('');
    setSending(true);
    try {
      const res = await api.chat(msg);
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: res.reply,
          intent: res.intent,
          resources: res.resources || [],
        },
      ]);
    } catch (err) {
      setMessages((prev) => [...prev, { sender: 'bot', text: `Sorry, an error occurred: ${err.message}` }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 h-[calc(100vh-8.5rem)] flex flex-col">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Bot className="w-6 h-6 text-blue-600" />
          AI Campus Assistant Chatbot
        </h1>
        <p className="text-sm text-slate-500">
          Rule-based NLP query processor connected directly to the live SQLite database and AI recommendation engine.
        </p>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-2">
        {QUICK_PROMPTS.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700 transition"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className="flex-1 bg-white rounded-3xl border border-slate-200/80 shadow-sm flex flex-col overflow-hidden">
        <div className="flex-1 overflow-y-auto p-5 space-y-4 custom-scrollbar">
          {messages.map((m, idx) => (
            <div key={idx} className={`flex gap-3 ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.sender === 'bot' && (
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${
                  m.sender === 'user'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-800 border border-slate-200/70'
                }`}
              >
                <p className="whitespace-pre-line">{m.text}</p>
                {m.intent && (
                  <span className="inline-block mt-2 px-2 py-0.5 rounded bg-white text-[10px] font-bold text-violet-600 border border-slate-200">
                    INTENT: {m.intent}
                  </span>
                )}
                {m.resources?.length > 0 && (
                  <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {m.resources.map((r) => (
                      <div key={r.id} className="p-2.5 rounded-xl bg-white border border-slate-200 text-xs">
                        <p className="font-bold text-slate-900">{r.name}</p>
                        <p className="text-slate-500">
                          {r.building_name} • Cap {r.capacity}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              {m.sender === 'user' && (
                <div className="w-8 h-8 rounded-xl bg-slate-200 text-slate-700 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" />
                </div>
              )}
            </div>
          ))}
          {sending && <p className="text-xs text-slate-400 italic">AI Assistant is processing query...</p>}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
          className="p-4 border-t border-slate-100 flex gap-2 bg-slate-50/70"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about labs, seminar halls, classrooms, or your bookings..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={sending || !input.trim()}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
