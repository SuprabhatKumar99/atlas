import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Send, Sparkles, ArrowRight } from 'lucide-react';
import { useAtlasStore } from '../../store/useAtlasStore';
import { queryAtlasIntelligence, type IntelligenceReply } from '../../utils/logisticsLogic';
import { PageHeader } from '../../components/ui/Primitives';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text?: string;
  reply?: IntelligenceReply;
  timestamp: string;
}

const SUGGESTED_QUESTIONS = [
  'Which shipments are at risk of delay?',
  'Which warehouse is nearing maximum capacity?',
  'Compare road and rail transportation costs.',
  "Summarize today's operational disruptions.",
  'Which suppliers require attention?',
  'Which inventory SKUs need urgent reordering?',
];

export function AtlasIntelligencePage() {
  const shipments = useAtlasStore((s) => s.shipments);
  const warehouses = useAtlasStore((s) => s.warehouses);
  const incidents = useAtlasStore((s) => s.incidents);
  const suppliers = useAtlasStore((s) => s.suppliers);
  const inventory = useAtlasStore((s) => s.inventory);

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: 'init-1',
      role: 'assistant',
      timestamp: new Date().toISOString().slice(11, 16) + ' UTC',
      reply: queryAtlasIntelligence('operational summary', {
        shipments,
        warehouses,
        incidents,
        suppliers,
        inventory,
      }),
    },
  ]);

  const sendQuestion = (qText: string) => {
    const trimmed = qText.trim();
    if (!trimmed) return;
    const now = new Date().toISOString().slice(11, 16) + ' UTC';
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: trimmed, timestamp: now };
    const computed = queryAtlasIntelligence(trimmed, {
      shipments,
      warehouses,
      incidents,
      suppliers,
      inventory,
    });
    const botMsg: Message = {
      id: `a-${Date.now() + 1}`,
      role: 'assistant',
      reply: computed,
      timestamp: now,
    };
    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendQuestion(input);
  };

  return (
    <div className="space-y-5">
      <PageHeader
        kicker="OPERATIONAL COPILOT · LOCAL DATASET ENGINE"
        title="ATLAS Intelligence"
        description="Ask operational questions across shipments, warehouses, routes, disruptions, and suppliers. Powered by deterministic local dataset analysis (no external AI model connected)."
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Suggested Queries & Contextual Insights */}
        <div className="xl:col-span-4 space-y-4">
          <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] space-y-3">
            <div className="flex items-center gap-2 text-xs font-mono text-[var(--accent-primary)]">
              <Sparkles className="w-3.5 h-3.5" />
              SUGGESTED BRIEFINGS
            </div>
            <div className="space-y-2">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => sendQuestion(q)}
                  className="w-full text-left px-3.5 py-2.5 text-xs rounded border border-[var(--border-subtle)] bg-[var(--bg-main)] text-[var(--text-primary)] hover:border-[var(--accent-primary)] transition-colors cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <div className="p-5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-secondary)] space-y-2 text-xs text-[var(--text-secondary)]">
            <p className="font-semibold text-[var(--text-primary)]">Local Dataset Transparency</p>
            <p className="leading-relaxed">
              ATLAS Intelligence inspects your active browser store ({shipments.length} shipments, {warehouses.length} hubs, {incidents.length} incidents, {suppliers.length} suppliers) deterministically to demonstrate operational copilot UX without calling a live LLM.
            </p>
          </div>
        </div>

        {/* Right Conversational Workspace */}
        <div className="xl:col-span-8 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col h-[620px] overflow-hidden">
          <div className="flex-1 overflow-y-auto p-5 space-y-5">
            {messages.map((msg) =>
              msg.role === 'user' ? (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-[80%] px-4 py-2.5 rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] text-xs font-medium">
                    <p>{msg.text}</p>
                    <p className="text-[10px] opacity-75 font-mono mt-1 text-right">{msg.timestamp}</p>
                  </div>
                </div>
              ) : (
                <div key={msg.id} className="max-w-[92%] p-4 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-main)] space-y-3.5">
                  <div className="flex items-center justify-between text-[11px] font-mono text-[var(--text-muted)]">
                    <span className="text-[var(--accent-primary)]">ATLAS INTELLIGENCE · LOCAL ANALYSIS</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {msg.reply && (
                    <>
                      <p className="text-sm text-[var(--text-primary)] leading-relaxed">{msg.reply.summary}</p>

                      {/* Inline Metric Strip */}
                      <div className="grid grid-cols-3 gap-2.5">
                        {msg.reply.metrics.map((m) => (
                          <div key={m.label} className="p-2.5 rounded bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
                            <p className="text-[10px] text-[var(--text-muted)]">{m.label}</p>
                            <p className="font-mono text-sm font-semibold tabular-nums text-[var(--text-primary)] mt-0.5">
                              {m.value}
                            </p>
                          </div>
                        ))}
                      </div>

                      <ul className="space-y-1.5 text-xs text-[var(--text-secondary)]">
                        {msg.reply.bullets.map((b, idx) => (
                          <li key={idx} className="leading-relaxed">• {b}</li>
                        ))}
                      </ul>

                      <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="text-[var(--text-secondary)]">{msg.reply.recommendedAction}</span>
                        <Link
                          to={msg.reply.actionRoute}
                          className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)] hover:underline whitespace-nowrap"
                        >
                          {msg.reply.actionLabel}
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Link>
                      </div>
                    </>
                  )}
                </div>
              )
            )}
          </div>

          {/* Prompt Bar */}
          <form onSubmit={handleSubmit} className="p-3.5 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)] flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about delayed shipments, warehouse capacity, rail vs road costs, disruptions, or suppliers..."
              aria-label="Ask ATLAS Intelligence"
              className="flex-1 px-3.5 py-2 text-xs rounded border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
            />
            <button
              type="submit"
              aria-label="Send question"
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded bg-[var(--accent-primary)] text-[var(--accent-primary-contrast)] hover:opacity-90 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              Analyze
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
