'use client';
import React, { useState, useRef, useEffect } from 'react';

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Welcome to ADW Market! How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = { sender: 'user', text: input };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          sender: 'bot',
          text: "Thanks for your query. For any urgent support or platform policy queries, please reach out to our admin directly at 4050654@gmail.com."
        }
      ]);
    }, 1000);
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 bg-slate-900 text-white p-4 rounded-2xl shadow-xl hover:bg-black transition z-50 flex items-center justify-center cursor-pointer border border-slate-800"
      >
        <span className="text-xl leading-none">💬</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 h-96 bg-white border border-slate-200 rounded-3xl shadow-2xl flex flex-col overflow-hidden z-50">
          <div className="bg-slate-900 text-white p-4 flex justify-between items-center">
            <div>
              <h3 className="text-[11px] font-black uppercase tracking-wider">ADW Support Center</h3>
              <p className="text-[8px] text-slate-400 mt-0.5 uppercase tracking-wide">Automated Assistant Engine</p>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white hover:text-slate-300 text-xs font-bold cursor-pointer">✕</button>
          </div>

          <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-slate-50/50">
            {messages.map((msg, index) => (
              <div key={index} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-2xl text-[10px] font-bold leading-relaxed shadow-sm ${msg.sender === 'user' ? 'bg-slate-900 text-white rounded-br-none' : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form onSubmit={handleSend} className="p-3 border-t border-slate-100 bg-white flex gap-2">
            <input 
              type="text" value={input} onChange={(e) => setInput(e.target.value)}
              placeholder="Type your query here..."
              className="flex-1 border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold outline-none focus:ring-1 focus:ring-slate-300"
            />
            <button type="submit" className="bg-slate-900 text-white px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider hover:bg-black transition cursor-pointer">Send</button>
          </form>
        </div>
      )}
    </>
  );
}