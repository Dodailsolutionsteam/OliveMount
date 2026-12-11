import { readDb, updateDb } from '@/lib/db/store';
import { answerParentQuery, RagResponse } from '@/lib/ai/parent-rag';
import { dispatchNotification } from '@/lib/integrations';
import { createEnquiryLead } from '@/lib/services/crm-service';
import { ChatSession, ChatSessionMessage, SessionUser } from '@/lib/types';

export function getChatSession(sessionId: string): ChatSession | undefined {
  const db = readDb();
  return (db.chatSessions || []).find((s) => s.id === sessionId);
}

export function listChatSessions(): ChatSession[] {
  const db = readDb();
  return [...(db.chatSessions || [])].sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

export async function handleRagChatMessage(input: {
  sessionId: string;
  message: string;
  history?: { role: 'user' | 'assistant'; content: string }[];
  parentName?: string;
  phone?: string;
}): Promise<{
  session: ChatSession;
  rag?: RagResponse;
}> {
  const now = new Date().toISOString();
  const parentMsg: ChatSessionMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    sender: 'parent',
    senderName: input.parentName?.trim() || 'Parent Visitor',
    content: input.message,
    createdAt: now,
  };

  let currentStatus = 'bot' as ChatSession['status'];
  let linkedLeadId: string | undefined;

  updateDb((db) => {
    if (!db.chatSessions) db.chatSessions = [];
    let session = db.chatSessions.find((s) => s.id === input.sessionId);
    if (!session) {
      session = {
        id: input.sessionId,
        channel: 'rag_chat',
        status: 'bot',
        parentName: input.parentName?.trim() || undefined,
        phone: input.phone?.trim() || undefined,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      db.chatSessions.unshift(session);
    }
    if (input.parentName?.trim()) session.parentName = input.parentName.trim();
    if (input.phone?.trim()) session.phone = input.phone.trim();

    session.messages.push(parentMsg);
    session.updatedAt = now;
    currentStatus = session.status;
    linkedLeadId = session.leadId;

    if (linkedLeadId) {
      db.leadActivities.unshift({
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        leadId: linkedLeadId,
        actorId: 'rag-chatbot',
        actorName: session.parentName || 'Parent Visitor',
        activityType: 'note',
        summary: `[RAG Chat]: ${input.message}`,
        createdAt: now,
      });
    }
  });

  if (currentStatus === 'human_takeover') {
    const updated = getChatSession(input.sessionId)!;
    return { session: updated };
  }

  const rag = await answerParentQuery(input.message, input.history || []);
  const botNow = new Date().toISOString();
  const botMsg: ChatSessionMessage = {
    id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    sender: 'bot',
    senderName: 'Olivemount AI Assistant',
    content: rag.reply,
    sources: rag.sources,
    createdAt: botNow,
  };

  let updatedSession!: ChatSession;
  updateDb((db) => {
    if (!db.chatSessions) db.chatSessions = [];
    const session = db.chatSessions.find((s) => s.id === input.sessionId);
    if (session) {
      if (session.status === 'bot') {
        session.messages.push(botMsg);
      }
      session.updatedAt = botNow;
      updatedSession = session;
    }
  });

  return { session: updatedSession || getChatSession(input.sessionId)!, rag };
}

export async function syncAdmissionFromChat(input: {
  sessionId: string;
  channel: 'rag_chat' | 'whatsapp';
  parentName: string;
  studentName: string;
  phone: string;
  email?: string;
  interestedGrade: string;
  notes?: string;
}) {
  const existingSession = getChatSession(input.sessionId);
  const transcriptSnippet = existingSession?.messages
    .slice(-4)
    .map((m) => `${m.senderName}: ${m.content}`)
    .join(' | ');

  const combinedMessage = [input.notes, transcriptSnippet ? `Chat context: ${transcriptSnippet}` : '']
    .filter(Boolean)
    .join(' — ');

  const { lead, duplicateDetected } = await createEnquiryLead({
    parentName: input.parentName,
    studentName: input.studentName,
    phone: input.phone,
    whatsapp: input.phone,
    email: input.email || '',
    interestedGrade: input.interestedGrade,
    sourceCode: input.channel === 'whatsapp' ? 'whatsapp' : 'rag_chatbot',
    landingPage: '/',
    message: combinedMessage || 'Submitted via Parent Assistant Chatbot',
    consentAccepted: true,
  });

  const now = new Date().toISOString();
  let updatedSession!: ChatSession;

  updateDb((db) => {
    if (!db.chatSessions) db.chatSessions = [];
    let session = db.chatSessions.find((s) => s.id === input.sessionId);
    if (!session) {
      session = {
        id: input.sessionId,
        channel: input.channel,
        status: 'bot',
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      db.chatSessions.unshift(session);
    }

    session.parentName = input.parentName;
    session.studentName = input.studentName;
    session.phone = input.phone;
    session.email = input.email;
    session.interestedGrade = input.interestedGrade;
    session.leadId = lead.id;
    session.leadCode = lead.leadCode;
    session.updatedAt = now;

    session.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: 'bot',
      senderName: 'Admissions Sync',
      content: `Admission enquiry ${duplicateDetected ? 'updated' : 'registered'} in CRM (${lead.leadCode}) for ${input.studentName} (${input.interestedGrade}). Our admissions counselor or staff can also take over this chat directly.`,
      sources: [{ title: 'Admissions Process', href: '/admissions' }],
      createdAt: now,
    });

    updatedSession = session;
  });

  return { session: updatedSession, lead, duplicateDetected };
}

export async function recordWhatsAppSync(input: {
  sessionId: string;
  parentName?: string;
  phone?: string;
  message?: string;
}) {
  const now = new Date().toISOString();
  let session!: ChatSession;

  updateDb((db) => {
    if (!db.chatSessions) db.chatSessions = [];
    let existing = db.chatSessions.find((s) => s.id === input.sessionId);
    if (!existing) {
      existing = {
        id: input.sessionId,
        channel: 'whatsapp',
        status: 'bot',
        parentName: input.parentName?.trim() || 'WhatsApp Parent',
        phone: input.phone?.trim() || undefined,
        messages: [],
        createdAt: now,
        updatedAt: now,
      };
      db.chatSessions.unshift(existing);
    } else {
      existing.channel = 'whatsapp';
      if (input.parentName?.trim()) existing.parentName = input.parentName.trim();
      if (input.phone?.trim()) existing.phone = input.phone.trim();
    }

    existing.messages.push({
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      sender: 'parent',
      senderName: existing.parentName || 'WhatsApp Parent',
      content: input.message?.trim() || 'Started WhatsApp chat with Olivemount Admissions.',
      createdAt: now,
    });
    existing.updatedAt = now;

    db.messageLogs.unshift({
      id: `mlog_${Date.now()}`,
      channel: 'whatsapp',
      recipient: existing.phone || db.settings.whatsappNumber,
      templateCode: 'WHATSAPP_INBOUND_CLICK',
      summary: `${existing.parentName || 'Parent'} initiated WhatsApp chat (${input.sessionId}).`,
      status: 'sent',
      createdAt: now,
    });

    if (existing.leadId) {
      db.leadActivities.unshift({
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        leadId: existing.leadId,
        actorId: 'whatsapp-widget',
        actorName: existing.parentName || 'WhatsApp Parent',
        activityType: 'whatsapp',
        summary: input.message?.trim() || 'Parent initiated WhatsApp conversation.',
        createdAt: now,
      });
    }

    session = existing;
  });

  return session;
}

export async function performStaffChatAction(
  user: SessionUser,
  input: {
    sessionId: string;
    action: 'takeover' | 'reply' | 'release_to_bot' | 'close';
    message?: string;
  }
) {
  const now = new Date().toISOString();
  let updated: ChatSession | undefined;
  let outboundPhone: string | undefined;
  let outboundChannel = 'rag_chat' as ChatSession['channel'];

  updateDb((db) => {
    if (!db.chatSessions) db.chatSessions = [];
    const session = db.chatSessions.find((s) => s.id === input.sessionId);
    if (!session) return;

    const roleLabel = user.roles[0]?.replace(/_/g, ' ') || 'staff';
    outboundPhone = session.phone;
    outboundChannel = session.channel;

    if (input.action === 'takeover') {
      session.status = 'human_takeover';
      session.assignedStaffId = user.id;
      session.assignedStaffName = user.fullName;
      session.assignedStaffRole = roleLabel;
      session.messages.push({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'staff',
        senderName: `${user.fullName} (${roleLabel})`,
        content: `${user.fullName} has joined the chat to assist you directly.`,
        createdAt: now,
      });
    } else if (input.action === 'reply' && input.message?.trim()) {
      session.status = 'human_takeover';
      session.assignedStaffId = user.id;
      session.assignedStaffName = user.fullName;
      session.assignedStaffRole = roleLabel;
      session.messages.push({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'staff',
        senderName: `${user.fullName} (${roleLabel})`,
        content: input.message.trim(),
        createdAt: now,
      });
    } else if (input.action === 'release_to_bot') {
      session.status = 'bot';
      session.messages.push({
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        sender: 'bot',
        senderName: 'Olivemount AI Assistant',
        content: 'AI Assistant has resumed the conversation.',
        createdAt: now,
      });
    } else if (input.action === 'close') {
      session.status = 'closed';
    }

    session.updatedAt = now;

    if (session.leadId && (input.action === 'takeover' || input.action === 'reply')) {
      db.leadActivities.unshift({
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        leadId: session.leadId,
        actorId: user.id,
        actorName: user.fullName,
        activityType: session.channel === 'whatsapp' ? 'whatsapp' : 'note',
        summary:
          input.action === 'takeover'
            ? `${user.fullName} (${roleLabel}) took over live chat.`
            : `[Live Reply by ${user.fullName}]: ${input.message?.trim()}`,
        createdAt: now,
      });
    }

    updated = session;
  });

  if (updated && input.action === 'reply' && input.message?.trim() && outboundChannel === 'whatsapp' && outboundPhone) {
    await dispatchNotification({
      channel: 'whatsapp',
      recipient: outboundPhone,
      templateCode: 'LIVE_CHAT_REPLY',
      body: input.message.trim(),
    });
  }

  return updated;
}
