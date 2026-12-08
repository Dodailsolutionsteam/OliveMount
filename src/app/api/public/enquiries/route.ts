import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/security/rate-limit';
import { createEnquiryLead } from '@/lib/services/crm-service';
import { enquiryCreateSchema } from '@/lib/validators/schemas';

export async function POST(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for') || 'local';
  const rl = checkRateLimit(`enquiry:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ ok: false, error: 'Too many enquiries submitted. Please wait a minute.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 });
  }

  const parsed = enquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message || 'Validation failed', issues: parsed.error.issues },
      { status: 400 }
    );
  }

  const result = await createEnquiryLead(parsed.data);
  return NextResponse.json(
    {
      ok: true,
      data: {
        leadCode: result.lead.leadCode,
        id: result.lead.id,
        duplicateDetected: result.duplicateDetected,
        message: result.duplicateDetected
          ? 'We found your existing enquiry and updated it with your latest message. Our counsellor will reach out shortly.'
          : 'Enquiry submitted successfully. Confirmation has been dispatched via Email & WhatsApp.',
      },
    },
    { status: 201 }
  );
}
