import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getChatSession, handleRagChatMessage } from '@/lib/services/chat-service';

const ChatRequestSchema = z.object({
  sessionId: z.string().trim().min(3).max(120).optional(),
  message: z.string().trim().min(1).max(600),
  parentName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(24).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(1000),
      })
    )
    .max(10)
    .optional()
    .default([]),
});

export async function GET(req: NextRequest) {
  const sessionId = req.nextUrl.searchParams.get('sessionId')?.trim();
  if (!sessionId) {
    return NextResponse.json({ session: null });
  }
  const session = getChatSession(sessionId);
  return NextResponse.json({ session: session || null });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = ChatRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: 'Please enter a valid question.' },
        { status: 400 }
      );
    }

    const sessionId =
      parsed.data.sessionId || `chat_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

    const { session, rag } = await handleRagChatMessage({
      sessionId,
      message: parsed.data.message,
      history: parsed.data.history,
      parentName: parsed.data.parentName,
      phone: parsed.data.phone,
    });

    return NextResponse.json({
      sessionId: session.id,
      status: session.status,
      assignedStaffName: session.assignedStaffName,
      leadCode: session.leadCode,
      messages: session.messages,
      reply: rag?.reply ?? null,
      sources: rag?.sources ?? [],
      suggestedPrompts: rag?.suggestedPrompts ?? [],
      mode: rag?.mode ?? 'human-takeover',
    });
  } catch {
    return NextResponse.json(
      { error: 'Unable to process your question right now.' },
      { status: 500 }
    );
  }
}
