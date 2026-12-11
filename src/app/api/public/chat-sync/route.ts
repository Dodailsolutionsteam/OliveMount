import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { recordWhatsAppSync, syncAdmissionFromChat } from '@/lib/services/chat-service';

const AdmissionSyncSchema = z.object({
  action: z.literal('admission_enquiry'),
  sessionId: z.string().trim().min(3).max(120),
  channel: z.enum(['rag_chat', 'whatsapp']).default('rag_chat'),
  parentName: z.string().trim().min(2).max(100),
  studentName: z.string().trim().min(2).max(100),
  phone: z.string().trim().min(7).max(20),
  email: z.string().trim().max(120).optional().default(''),
  interestedGrade: z.string().trim().min(1).max(40),
  notes: z.string().trim().max(500).optional(),
});

const WhatsAppSyncSchema = z.object({
  action: z.literal('whatsapp_handoff'),
  sessionId: z.string().trim().min(3).max(120),
  parentName: z.string().trim().max(100).optional(),
  phone: z.string().trim().max(24).optional(),
  message: z.string().trim().max(500).optional(),
});

const SyncSchema = z.discriminatedUnion('action', [AdmissionSyncSchema, WhatsAppSyncSchema]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = SyncSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: 'Please fill in all required fields.' },
        { status: 400 }
      );
    }

    if (parsed.data.action === 'admission_enquiry') {
      const result = await syncAdmissionFromChat(parsed.data);
      return NextResponse.json({
        ok: true,
        leadCode: result.lead.leadCode,
        leadId: result.lead.id,
        duplicateDetected: result.duplicateDetected,
        session: result.session,
      });
    }

    const session = await recordWhatsAppSync(parsed.data);
    return NextResponse.json({ ok: true, session });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'Failed to sync chat data with CRM.' },
      { status: 500 }
    );
  }
}
