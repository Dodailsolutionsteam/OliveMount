'use client';

import { useCallback, useEffect, useState } from 'react';
import { Bot, MessageCircle, RefreshCw, Send, UserCheck, XCircle } from 'lucide-react';
import { ChatSession } from '@/lib/types';

export function LiveChatTakeoverPanel() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const loadSessions = useCallback(async () => {
    try {
      const res = await fetch('/api/crm/chats');
      if (!res.ok) return;
      const data = (await res.json()) as { ok: boolean; sessions: ChatSession[] };
      if (data.ok) {
        setSessions(data.sessions);
        setSelectedId((prev) => prev || data.sessions[0]?.id || null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSessions();
    const timer = setInterval(loadSessions, 4000);
    return () => clearInterval(timer);
  }, [loadSessions]);

  const activeSession = sessions.find((s) => s.id === selectedId) || sessions[0] || null;

  async function runAction(
    sessionId: string,
    action: 'takeover' | 'reply' | 'release_to_bot' | 'close',
    message?: string
  ) {
    setBusy(true);
    try {
      const res = await fetch('/api/crm/chats', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, action, message }),
      });
      const data = (await res.json()) as { ok: boolean; session?: ChatSession };
      if (data.ok && data.session) {
        setSessions((prev) => prev.map((s) => (s.id === data.session!.id ? data.session! : s)));
        if (action === 'reply') setReplyText('');
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0D326D]">
            Live Parent &amp; Admissions Chat Takeover
          </h2>
          <p className="text-xs text-slate-500">
            Intercept ongoing RAG Chatbot or WhatsApp sessions as a teacher, counselor, or admin.
          </p>
        </div>
        <button
          type="button"
          onClick={loadSessions}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="p-8 text-center text-xs text-slate-500">Loading live chat sessions...</div>
      ) : sessions.length === 0 ? (
        <div className="p-8 text-center text-xs text-slate-500">
          No active RAG or WhatsApp chat sessions yet. New parent chats from the website will appear here automatically.
        </div>
      ) : (
        <div className="grid min-h-[420px] lg:grid-cols-12">
          {/* Session List */}
          <div className="divide-y divide-slate-100 border-b border-slate-200 lg:col-span-4 lg:border-b-0 lg:border-r">
            {sessions.map((s) => {
              const selected = activeSession?.id === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedId(s.id)}
                  className={`flex w-full flex-col gap-1 px-4 py-3 text-left transition ${
                    selected ? 'bg-[#EEF4FB]' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-bold text-[#0D326D]">
                      {s.parentName || 'Parent Visitor'}
                    </span>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        s.channel === 'whatsapp'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-blue-100 text-[#0D326D]'
                      }`}
                    >
                      {s.channel === 'whatsapp' ? 'WhatsApp' : 'RAG AI'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span className="truncate">
                      {s.messages[s.messages.length - 1]?.content || 'No messages yet'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 pt-0.5 text-[10px]">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ${
                        s.status === 'human_takeover'
                          ? 'bg-amber-100 text-amber-800'
                          : s.status === 'closed'
                            ? 'bg-slate-200 text-slate-600'
                            : 'bg-sky-100 text-sky-800'
                      }`}
                    >
                      {s.status === 'human_takeover'
                        ? `Live: ${s.assignedStaffName || 'Staff'}`
                        : s.status === 'closed'
                          ? 'Closed'
                          : 'AI Bot'}
                    </span>
                    {s.leadCode && (
                      <span className="font-semibold text-emerald-700">{s.leadCode}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Transcript & Takeover Controls */}
          {activeSession && (
            <div className="flex flex-col lg:col-span-8">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 bg-slate-50/70 px-4 py-3">
                <div>
                  <p className="text-xs font-bold text-[#0D326D]">
                    {activeSession.parentName || 'Parent Visitor'}
                    {activeSession.studentName ? ` • Student: ${activeSession.studentName}` : ''}
                    {activeSession.interestedGrade ? ` (${activeSession.interestedGrade})` : ''}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {activeSession.phone ? `Phone: ${activeSession.phone} • ` : ''}
                    Session: {activeSession.id}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeSession.status !== 'human_takeover' && activeSession.status !== 'closed' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(activeSession.id, 'takeover')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F97316] px-3.5 py-1.5 text-xs font-bold text-white shadow-xs hover:bg-[#EA580C] disabled:opacity-50"
                    >
                      <UserCheck className="h-3.5 w-3.5" />
                      Take Over Chat
                    </button>
                  )}
                  {activeSession.status === 'human_takeover' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(activeSession.id, 'release_to_bot')}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <Bot className="h-3.5 w-3.5" />
                      Hand Back to AI
                    </button>
                  )}
                  {activeSession.status !== 'closed' && (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => runAction(activeSession.id, 'close')}
                      className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Close
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-[320px] flex-1 space-y-2.5 overflow-y-auto p-4">
                {activeSession.messages.map((m) => (
                  <div
                    key={m.id}
                    className={`flex flex-col ${m.sender === 'parent' ? 'items-start' : 'items-end'}`}
                  >
                    <span className="mb-0.5 text-[10px] font-semibold text-slate-400">
                      {m.senderName}
                    </span>
                    <div
                      className={`max-w-[80%] whitespace-pre-line rounded-2xl px-3.5 py-2 text-xs ${
                        m.sender === 'parent'
                          ? 'rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-800'
                          : m.sender === 'staff'
                            ? 'rounded-br-sm bg-[#0D326D] text-white'
                            : 'rounded-br-sm bg-sky-50 text-slate-700'
                      }`}
                    >
                      {m.content}
                    </div>
                  </div>
                ))}
              </div>

              {activeSession.status !== 'closed' && (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!replyText.trim() || busy) return;
                    runAction(activeSession.id, 'reply', replyText);
                  }}
                  className="flex items-center gap-2 border-t border-slate-200 p-3"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-slate-400" />
                  <input
                    type="text"
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    placeholder="Reply directly as staff (auto-takes over chat & syncs to CRM)..."
                    className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs outline-none focus:border-[#0D326D] focus:bg-white"
                  />
                  <button
                    type="submit"
                    disabled={!replyText.trim() || busy}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#0D326D] px-4 py-2 text-xs font-bold text-white hover:bg-[#14438E] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    Send
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
