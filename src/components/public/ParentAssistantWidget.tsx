'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ClipboardList,
  MessageCircle,
  Send,
  Sparkles,
  UserCheck,
  X,
} from 'lucide-react';
import { ChatSession, ChatSessionMessage } from '@/lib/types';

const DEFAULT_PROMPTS = [
  'Admissions & age criteria',
  'CBSE curriculum & 5-C Philosophy',
  'Campus facilities & labs',
  'Parent Portal & fees',
];

const GRADE_OPTIONS = [
  'Nursery',
  'LKG',
  'UKG',
  'Grade 1',
  'Grade 2',
  'Grade 3',
  'Grade 4',
  'Grade 5',
  'Grade 6',
  'Grade 7',
  'Grade 8',
  'Grade 9',
  'Grade 10',
  'Grade 11',
  'Grade 12',
];

function getOrCreateSessionId(): string {
  if (typeof window === 'undefined') return 'chat_ssr';
  const existing = window.sessionStorage.getItem('olivemount_chat_session_id');
  if (existing) return existing;
  const created = `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  window.sessionStorage.setItem('olivemount_chat_session_id', created);
  return created;
}

export function ParentAssistantWidget({
  whatsappNumber,
  schoolName,
}: {
  whatsappNumber: string;
  schoolName: string;
}) {
  const [chatOpen, setChatOpen] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [sessionId, setSessionId] = useState<string>('');
  const [sessionStatus, setSessionStatus] = useState<ChatSession['status']>('bot');
  const [assignedStaffName, setAssignedStaffName] = useState<string | undefined>();
  const [leadCode, setLeadCode] = useState<string | undefined>();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquiryForm, setEnquiryForm] = useState({
    parentName: '',
    studentName: '',
    phone: '',
    interestedGrade: 'Nursery',
  });

  const [messages, setMessages] = useState<ChatSessionMessage[]>([
    {
      id: 'welcome',
      sender: 'bot',
      senderName: 'Olivemount AI Assistant',
      content: `Hi! I'm the ${schoolName} Parent & Admissions Assistant. Ask me anything about admissions, CBSE curriculum, facilities, or submit an admission enquiry right here.`,
      createdAt: '',
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  const cleanPhone = whatsappNumber.replace(/[^0-9]/g, '') || '919777857778';
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hello ${schoolName}, I have a query regarding admissions and academics.`
  )}`;

  useEffect(() => {
    setSessionId(getOrCreateSessionId());
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, chatOpen, showEnquiryForm]);

  // Poll for live staff takeover and replies when chat is open
  useEffect(() => {
    if (!chatOpen || !sessionId) return;

    let active = true;
    const syncSession = async () => {
      try {
        const res = await fetch(`/api/public/rag-chat?sessionId=${encodeURIComponent(sessionId)}`);
        if (!res.ok) return;
        const data = (await res.json()) as { session: ChatSession | null };
        if (!active || !data.session) return;

        setSessionStatus(data.session.status);
        setAssignedStaffName(data.session.assignedStaffName);
        if (data.session.leadCode) setLeadCode(data.session.leadCode);
        if (data.session.messages.length > 0) {
          setMessages(data.session.messages);
        }
      } catch {
        // Ignore transient poll errors
      }
    };

    syncSession();
    const timer = setInterval(syncSession, 3000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [chatOpen, sessionId]);

  function handleWhatsAppClick() {
    const sid = sessionId || getOrCreateSessionId();
    const payload = JSON.stringify({
      action: 'whatsapp_handoff',
      sessionId: sid,
      parentName: enquiryForm.parentName || undefined,
      phone: enquiryForm.phone || undefined,
      message: 'Parent clicked WhatsApp chat button from website.',
    });
    fetch('/api/public/chat-sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    }).catch(() => {});
  }

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const sid = sessionId || getOrCreateSessionId();
    const userMsg: ChatSessionMessage = {
      id: `u-${Date.now()}`,
      sender: 'parent',
      senderName: enquiryForm.parentName || 'Parent Visitor',
      content: trimmed,
      createdAt: new Date().toISOString(),
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/public/rag-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: sid,
          message: trimmed,
          parentName: enquiryForm.parentName || undefined,
          phone: enquiryForm.phone || undefined,
          history: nextHistory.slice(-6).map((m) => ({
            role: m.sender === 'parent' ? 'user' : 'assistant',
            content: m.content,
          })),
        }),
      });

      const data = (await res.json()) as {
        status?: ChatSession['status'];
        assignedStaffName?: string;
        leadCode?: string;
        messages?: ChatSessionMessage[];
        reply?: string | null;
        sources?: { title: string; href: string }[];
        error?: string;
      };

      if (data.status) setSessionStatus(data.status);
      if (data.assignedStaffName) setAssignedStaffName(data.assignedStaffName);
      if (data.leadCode) setLeadCode(data.leadCode);

      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      } else if (data.reply) {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            sender: 'bot',
            senderName: 'Olivemount AI Assistant',
            content: data.reply!,
            sources: data.sources,
            createdAt: new Date().toISOString(),
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: 'bot',
          senderName: 'Olivemount AI Assistant',
          content:
            'Unable to connect right now. You can reach our admissions desk directly on WhatsApp.',
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function submitAdmissionEnquiry(e: React.FormEvent) {
    e.preventDefault();
    if (submittingEnquiry) return;
    setSubmittingEnquiry(true);
    const sid = sessionId || getOrCreateSessionId();

    try {
      const res = await fetch('/api/public/chat-sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'admission_enquiry',
          sessionId: sid,
          channel: 'rag_chat',
          ...enquiryForm,
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        leadCode?: string;
        session?: ChatSession;
      };
      if (data.ok) {
        if (data.leadCode) setLeadCode(data.leadCode);
        if (data.session?.messages) setMessages(data.session.messages);
        setShowEnquiryForm(false);
      }
    } finally {
      setSubmittingEnquiry(false);
    }
  }

  return (
    <div className="fixed bottom-20 right-4 z-40 flex flex-col items-end gap-3 sm:bottom-24 sm:right-6 lg:bottom-6">
      <AnimatePresence>
        {chatOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ type: 'spring', damping: 26, stiffness: 320 }}
            className="flex h-[min(76vh,560px)] w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-2xl sm:w-[400px]"
          >
            {/* Header */}
            <div className="flex items-center justify-between bg-[#0D326D] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[#F97316] text-white shadow-sm">
                  {sessionStatus === 'human_takeover' ? (
                    <UserCheck className="h-5 w-5" />
                  ) : (
                    <Bot className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-bold leading-tight">
                    {sessionStatus === 'human_takeover' && assignedStaffName
                      ? assignedStaffName
                      : 'Admissions & Parent AI'}
                  </p>
                  <p className="flex items-center gap-1 text-[11px] text-blue-100/90">
                    <Sparkles className="h-3 w-3 text-[#F97316]" />
                    {sessionStatus === 'human_takeover'
                      ? 'Live Staff Connected'
                      : 'RAG Assistant • Synced to CRM'}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setShowEnquiryForm((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold transition ${
                    showEnquiryForm
                      ? 'bg-white text-[#0D326D]'
                      : 'bg-[#F97316] text-white hover:bg-[#EA580C]'
                  }`}
                >
                  <ClipboardList className="h-3 w-3" />
                  Apply
                </button>
                <button
                  type="button"
                  onClick={() => setChatOpen(false)}
                  aria-label="Close Parent Assistant"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white transition hover:bg-white/20"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {leadCode && (
              <div className="flex items-center gap-2 border-b border-emerald-200 bg-emerald-50 px-4 py-1.5 text-[11px] font-semibold text-emerald-800">
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                CRM Enquiry Linked: {leadCode}
              </div>
            )}

            {/* Inline Admission Enquiry Form */}
            {showEnquiryForm ? (
              <form
                onSubmit={submitAdmissionEnquiry}
                className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4"
              >
                <div>
                  <h4 className="font-display text-sm font-bold text-[#0D326D]">
                    Quick Admission Enquiry
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    Syncs directly to Olivemount Admissions CRM so our counselor or teacher can assist you.
                  </p>
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Parent Name *
                  </label>
                  <input
                    required
                    value={enquiryForm.parentName}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, parentName: e.target.value })}
                    placeholder="e.g. Priya Reddy"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D326D]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                    Student Name *
                  </label>
                  <input
                    required
                    value={enquiryForm.studentName}
                    onChange={(e) => setEnquiryForm({ ...enquiryForm, studentName: e.target.value })}
                    placeholder="e.g. Vivaan Reddy"
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D326D]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Phone / WhatsApp *
                    </label>
                    <input
                      required
                      value={enquiryForm.phone}
                      onChange={(e) => setEnquiryForm({ ...enquiryForm, phone: e.target.value })}
                      placeholder="10-digit mobile"
                      className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs outline-none focus:border-[#0D326D]"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-semibold text-slate-700">
                      Grade *
                    </label>
                    <select
                      value={enquiryForm.interestedGrade}
                      onChange={(e) =>
                        setEnquiryForm({ ...enquiryForm, interestedGrade: e.target.value })
                      }
                      className="w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs outline-none focus:border-[#0D326D]"
                    >
                      {GRADE_OPTIONS.map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowEnquiryForm(false)}
                    className="flex-1 rounded-full border border-slate-200 bg-white py-2 text-xs font-semibold text-slate-600"
                  >
                    Back to Chat
                  </button>
                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="flex-1 rounded-full bg-[#F97316] py-2 text-xs font-bold text-white shadow-sm hover:bg-[#EA580C] disabled:opacity-50"
                  >
                    {submittingEnquiry ? 'Syncing...' : 'Submit to CRM'}
                  </button>
                </div>
              </form>
            ) : (
              <>
                {/* Messages */}
                <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-slate-50/70 p-4">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${msg.sender === 'parent' ? 'items-end' : 'items-start'}`}
                    >
                      {msg.sender === 'staff' && (
                        <span className="mb-1 text-[10px] font-bold text-[#0284C7]">
                          {msg.senderName}
                        </span>
                      )}
                      <div
                        className={`max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                          msg.sender === 'parent'
                            ? 'rounded-br-sm bg-[#0D326D] text-white'
                            : msg.sender === 'staff'
                              ? 'rounded-bl-sm border border-sky-200 bg-sky-50 text-slate-800'
                              : 'rounded-bl-sm border border-slate-200/80 bg-white text-slate-700'
                        }`}
                      >
                        {msg.content}
                      </div>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {msg.sources.map((src) => (
                            <Link
                              key={src.href}
                              href={src.href}
                              onClick={() => setChatOpen(false)}
                              className="inline-flex items-center gap-1 rounded-full border border-[#0D326D]/15 bg-[#EEF4FB] px-2.5 py-1 text-[10px] font-semibold text-[#0D326D] transition hover:bg-[#0D326D] hover:text-white"
                            >
                              {src.title}
                              <ArrowUpRight className="h-3 w-3" />
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {loading && (
                    <div className="flex items-start">
                      <div className="rounded-2xl rounded-bl-sm border border-slate-200/80 bg-white px-3.5 py-2.5 text-xs text-slate-500">
                        {sessionStatus === 'human_takeover'
                          ? 'Sending message to staff...'
                          : 'Searching school knowledge base...'}
                      </div>
                    </div>
                  )}

                  {messages.length <= 1 && (
                    <div className="pt-1">
                      <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Quick Parent &amp; Admission Questions
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {DEFAULT_PROMPTS.map((prompt) => (
                          <button
                            key={prompt}
                            type="button"
                            onClick={() => sendMessage(prompt)}
                            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-[#0D326D] transition hover:border-[#F97316] hover:bg-[#FFF7ED]"
                          >
                            {prompt}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                {/* Footer Input + WhatsApp Escalation */}
                <div className="border-t border-slate-200 bg-white p-3">
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      sendMessage(input);
                    }}
                    className="flex items-center gap-2"
                  >
                    <input
                      type="text"
                      value={input}
                      onChange={(e) => setInput(e.target.value)}
                      placeholder={
                        sessionStatus === 'human_takeover'
                          ? 'Message live staff...'
                          : 'Ask about admissions, fees, CBSE...'
                      }
                      className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-800 outline-none transition focus:border-[#0D326D] focus:bg-white"
                    />
                    <button
                      type="submit"
                      disabled={!input.trim() || loading}
                      aria-label="Send question"
                      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F97316] text-white shadow-sm transition hover:bg-[#EA580C] disabled:opacity-50"
                    >
                      <Send className="h-4 w-4" />
                    </button>
                  </form>
                  <div className="mt-2 flex items-center justify-between px-1">
                    <button
                      type="button"
                      onClick={() => setShowEnquiryForm(true)}
                      className="text-[11px] font-semibold text-[#0D326D] hover:underline"
                    >
                      + Admission Enquiry Form
                    </button>
                    <a
                      href={whatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={handleWhatsAppClick}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#16A34A] hover:underline"
                    >
                      <MessageCircle className="h-3 w-3" />
                      Chat on WhatsApp
                    </a>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Action Buttons: WhatsApp + RAG Parent Assistant */}
      <div className="flex flex-col items-end gap-2.5">
        <motion.a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          aria-label="Chat on WhatsApp"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          className="flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-emerald-600/30 transition hover:bg-[#1EBE5D]"
          title="Chat with us on WhatsApp"
        >
          <MessageCircle className="h-6 w-6" />
        </motion.a>

        <motion.button
          type="button"
          onClick={() => setChatOpen((v) => !v)}
          aria-label="Open Parent Assistant Chatbot"
          aria-expanded={chatOpen}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.94 }}
          className="flex h-12 items-center gap-2 rounded-full bg-[#0D326D] px-4 text-white shadow-xl shadow-blue-950/25 transition hover:bg-[#14438E]"
        >
          {chatOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <>
              <Bot className="h-5 w-5 text-[#F97316]" />
              <span className="text-xs font-bold tracking-tight">Ask AI</span>
            </>
          )}
        </motion.button>
      </div>
    </div>
  );
}
