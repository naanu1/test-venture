'use client';
/**
 * app/(app)/user/ai-cofounder/page.tsx
 * 
 * AI Co-Founder Chat — lets the user chat with different AI personas
 * (Investor, Product Strategist, Marketing Expert, Mentor).
 * 
 * Each persona has a system prompt that incorporates the user's venture context.
 * Conversation history is persisted in the `chat_messages` DB table.
 */
import React, { useState, useEffect, useRef, useTransition } from 'react';
import { sendAIChatMessageAction, getChatHistoryAction } from '@/app/actions/ai';
import { Brain, Loader2, Send, ChevronDown, DollarSign, Target, Megaphone, Heart } from 'lucide-react';

type Persona = { id: string; name: string; title: string; icon: any; color: string; bg: string; description: string };

const PERSONAS: Persona[] = [
  { id: 'investor', name: 'Alex Chen', title: 'VC Investor', icon: DollarSign, color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200', description: 'Tough questions on market size, unit economics & moat' },
  { id: 'product', name: 'Sarah Kim', title: 'Product Strategist', icon: Target, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200', description: 'Product-market fit, user needs & what to build first' },
  { id: 'marketing', name: 'Marcus Davis', title: 'Growth Expert', icon: Megaphone, color: 'text-green-700', bg: 'bg-green-50 border-green-200', description: 'Go-to-market, growth channels & customer acquisition' },
  { id: 'mentor', name: 'Dr. Priya Patel', title: 'Startup Mentor', icon: Heart, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-200', description: 'Balanced guidance, clarity and emotional support' },
];

type Message = { role: 'user' | 'assistant'; content: string };

export default function AICoFounderPage() {
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[3]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Load conversation history when persona changes
  useEffect(() => {
    setLoadingHistory(true);
    startTransition(async () => {
      try {
        const history = await getChatHistoryAction(selectedPersona.id);
        setMessages(history.map((m: any) => ({ role: m.role, content: m.content })));
      } catch { setMessages([]); }
      setLoadingHistory(false);
    });
  }, [selectedPersona.id]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const result = await sendAIChatMessageAction(selectedPersona.id, userMsg, messages.slice(-10));
      setMessages(prev => [...prev, { role: 'assistant', content: result.reply }]);
    } catch {
      setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I had trouble responding. Please try again.' }]);
    }
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-4xl">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center gap-2 mb-1">
          <Brain className="w-5 h-5 text-gray-700" />
          <h1 className="text-2xl font-bold text-gray-900">AI Co-Founder</h1>
        </div>
        <p className="text-sm text-gray-500">Get expert advice from AI personas trained on thousands of startups</p>
      </div>

      {/* Persona Selector */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 mb-4">
        {PERSONAS.map(p => (
          <button
            key={p.id}
            onClick={() => setSelectedPersona(p)}
            className={`text-left p-3 rounded-xl border transition-all ${selectedPersona.id === p.id ? p.bg + ' border-current ' + p.color : 'bg-white border-gray-200 text-gray-500 hover:border-gray-400'}`}
          >
            <div className="flex items-center gap-2 mb-1">
              <p.icon className={`w-4 h-4 ${selectedPersona.id === p.id ? p.color : 'text-gray-400'}`} />
              <span className="text-xs font-bold">{p.name}</span>
            </div>
            <p className={`text-[11px] ${selectedPersona.id === p.id ? '' : 'text-gray-400'}`}>{p.title}</p>
          </button>
        ))}
      </div>

      {/* Chat area */}
      <div className="flex-1 bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden">
        {/* Active persona header */}
        <div className={`px-4 py-3 border-b border-gray-100 flex items-center gap-3 ${selectedPersona.bg}`}>
          <div className={`w-9 h-9 rounded-full border flex items-center justify-center ${selectedPersona.bg}`}>
            <selectedPersona.icon className={`w-4 h-4 ${selectedPersona.color}`} />
          </div>
          <div>
            <p className={`text-sm font-semibold ${selectedPersona.color}`}>{selectedPersona.name}</p>
            <p className="text-xs text-gray-500">{selectedPersona.description}</p>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className={`w-14 h-14 rounded-2xl border flex items-center justify-center mb-4 ${selectedPersona.bg}`}>
                <selectedPersona.icon className={`w-7 h-7 ${selectedPersona.color}`} />
              </div>
              <p className="font-semibold text-gray-900 mb-1">Start a conversation with {selectedPersona.name}</p>
              <p className="text-sm text-gray-500 max-w-xs">{selectedPersona.description}</p>
            </div>
          ) : (
            messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === 'user' ? 'bg-gray-900 text-white rounded-br-none' : 'bg-gray-100 text-gray-900 rounded-bl-none'
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))
          )}
          {loading && (
            <div className="flex justify-start">
              <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-gray-100">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask ${selectedPersona.name} anything about your startup...`}
              rows={1}
              className="flex-1 px-3 py-2.5 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-gray-400 focus:border-gray-400 text-gray-900 placeholder:text-gray-400"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="px-4 py-2 bg-gray-900 text-white rounded-xl hover:bg-black transition-colors disabled:opacity-40 flex items-center gap-2 flex-shrink-0"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
          <p className="text-[11px] text-gray-400 mt-1.5 px-1">Press Enter to send · Shift+Enter for new line</p>
        </div>
      </div>
    </div>
  );
}
