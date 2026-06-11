'use client';
/**
 * app/(app)/user/ai-cofounder/page.tsx — AI Co-Founder with 4 persona modes
 */
import React, { useState, useEffect, useRef, useTransition } from 'react';
import { sendAIChatMessageAction, getChatHistoryAction } from '@/modules/ai/actions';
import { Loader2, Send, Lightbulb, Target, TrendingUp, MessageCircle, Sparkles } from 'lucide-react';

type Persona = { id: string; name: string; title: string; icon: React.ElementType; description: string };

const PERSONAS: Persona[] = [
  { id: 'product', name: 'Product Strategist', title: 'Product Strategist', icon: Lightbulb, description: 'Help shape your product vision' },
  { id: 'market', name: 'Market Researcher', title: 'Market Researcher', icon: Target, description: 'Analyze markets and competitors' },
  { id: 'analyst', name: 'Business Analyst', title: 'Business Analyst', icon: TrendingUp, description: 'Build financial models and plans' },
  { id: 'investor', name: 'Investor Sim', title: 'Investor Sim', icon: MessageCircle, description: 'Practice tough investor questions' },
];

type Message = { role: 'user' | 'assistant'; content: string };

export default function AICoFounderPage() {
  const [selectedPersona, setSelectedPersona] = useState<Persona>(PERSONAS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [isPending, startTransition] = useTransition();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoadingHistory(true);
    startTransition(async () => {
      try {
        const history = await getChatHistoryAction(selectedPersona.id);
        setMessages(history.map((m: { role: string; content: string }) => ({ role: m.role as 'user' | 'assistant', content: m.content })));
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
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">AI Co-Founder</h1>
        <p className="text-sm text-gray-500 mt-0.5">Your always-on startup partner</p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        {PERSONAS.map(p => {
          const active = selectedPersona.id === p.id;
          const Icon = p.icon;
          return (
            <button
              key={p.id}
              onClick={() => setSelectedPersona(p)}
              className={`text-left p-4 rounded-xl border-2 transition-all ${
                active
                  ? 'border-[hsl(var(--primary))] bg-[hsl(var(--primary))]/5 shadow-sm'
                  : 'border-gray-200 bg-white hover:border-gray-300'
              }`}
            >
              <Icon className={`w-5 h-5 mb-2 ${active ? 'text-[hsl(var(--primary))]' : 'text-gray-400'}`} />
              <p className={`text-sm font-bold ${active ? 'text-gray-900' : 'text-gray-700'}`}>{p.title}</p>
              <p className="text-xs text-gray-500 mt-0.5">{p.description}</p>
            </button>
          );
        })}
      </div>

      <div className="flex-1 bg-white border border-gray-200 rounded-2xl flex flex-col overflow-hidden min-h-[400px]">
        <div className="flex-1 overflow-y-auto p-6">
          {loadingHistory ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="w-6 h-6 animate-spin text-gray-300" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="w-14 h-14 rounded-2xl bg-[hsl(var(--primary))]/10 flex items-center justify-center mb-4">
                <Sparkles className="w-7 h-7 text-[hsl(var(--primary))]" />
              </div>
              <p className="font-semibold text-gray-900 mb-1">Start a conversation</p>
              <p className="text-sm text-gray-500 max-w-sm">
                I&apos;m your AI Co-Founder in {selectedPersona.title} mode. Ask me anything about your venture!
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                    msg.role === 'user' ? 'bg-gray-900 text-white rounded-br-none' : 'bg-gray-100 text-gray-900 rounded-bl-none'
                  }`}>
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {loading && (
            <div className="flex justify-start mt-4">
              <div className="bg-gray-100 rounded-2xl rounded-bl-none px-4 py-3">
                <div className="flex gap-1">
                  {[0, 150, 300].map(d => (
                    <span key={d} className="w-2 h-2 rounded-full bg-gray-400 animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="p-4 border-t border-gray-100">
          <div className="flex gap-2">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={`Ask your ${selectedPersona.title} anything...`}
              rows={1}
              className="flex-1 px-4 py-3 text-sm border border-gray-200 rounded-xl resize-none focus:outline-none focus:ring-1 focus:ring-[hsl(var(--primary))] text-gray-900"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              className="px-4 py-3 bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))] rounded-xl hover:opacity-90 disabled:opacity-40"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
