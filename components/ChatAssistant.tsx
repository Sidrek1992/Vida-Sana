
import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Bot, RefreshCw, X } from 'lucide-react';
import { startNutritionistChat } from '../services/geminiService';
import { GenerateContentResponse } from '@google/genai';

const ChatAssistant: React.FC = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot', text: string }[]>([
    { role: 'bot', text: '¡Hola! Soy tu asistente de vida real. ¿Tienes dudas sobre algún ingrediente o necesitas una idea rápida para cenar?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo(0, scrollRef.current.scrollHeight);
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || loading) return;

    const userMsg = input;
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setLoading(true);

    try {
      if (!chatRef.current) {
        chatRef.current = startNutritionistChat('Eres un experto en nutrición enfocado en Comida Real y eliminación de ultraprocesados/harinas refinadas. Responde de forma concisa y motivadora.');
      }

      const streamResponse = await chatRef.current.sendMessageStream({ message: userMsg });
      
      let botText = '';
      setMessages(prev => [...prev, { role: 'bot', text: '' }]);

      for await (const chunk of streamResponse) {
        const c = chunk as GenerateContentResponse;
        const partText = c.text || '';
        botText += partText;
        setMessages(prev => {
          const newMessages = [...prev];
          newMessages[newMessages.length - 1] = { role: 'bot', text: botText };
          return newMessages;
        });
      }
    } catch (err) {
      console.error(err);
      setMessages(prev => [...prev, { role: 'bot', text: 'Lo siento, he tenido un problema de conexión. ¿Puedes repetir?' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-160px)] animate-in fade-in duration-500">
      <div className="flex-1 overflow-y-auto px-1 space-y-4 no-scrollbar pb-4" ref={scrollRef}>
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-4 rounded-3xl text-sm font-medium shadow-sm ${
              m.role === 'user' 
                ? 'bg-emerald-600 text-white rounded-tr-none' 
                : 'bg-white text-stone-700 border border-stone-100 rounded-tl-none'
            }`}>
              <div className="flex items-center gap-2 mb-1 opacity-50">
                {m.role === 'bot' ? <Bot size={12} /> : <User size={12} />}
                <span className="text-[10px] uppercase font-black tracking-widest">{m.role === 'bot' ? 'Asistente Real' : 'Tú'}</span>
              </div>
              <p className="leading-relaxed whitespace-pre-wrap">{m.text || (loading && m.role === 'bot' ? '...' : '')}</p>
            </div>
          </div>
        ))}
        {loading && messages[messages.length-1].role === 'user' && (
          <div className="flex justify-start animate-pulse">
            <div className="bg-white border border-stone-100 p-4 rounded-3xl rounded-tl-none">
              <RefreshCw className="animate-spin text-emerald-600" size={16} />
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white border border-stone-200 rounded-[2.5rem] shadow-lg flex items-center gap-3">
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Escribe tu duda aquí..."
          className="flex-1 bg-transparent border-none focus:ring-0 text-sm font-medium placeholder:text-stone-300"
        />
        <button 
          onClick={handleSend}
          disabled={!input.trim() || loading}
          className="bg-emerald-600 text-white p-2.5 rounded-2xl hover:bg-emerald-700 disabled:opacity-50 transition-all"
        >
          <Send size={18} />
        </button>
      </div>
    </div>
  );
};

export default ChatAssistant;
