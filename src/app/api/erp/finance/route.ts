import { NextRequest, NextResponse } from 'next/server';
import { getCurrentSession, requirePermission } from '@/lib/auth/server';
import { readDb } from '@/lib/db/store';
import { createPaymentOrder } from '@/lib/integrations';
import { recordInvoicePayment } from '@/lib/services/erp-service';
import { paymentRecordSchema } from '@/lib/validators/schemas';

export async function GET() {
  const auth = await requirePermission('finance.read');
  if (!auth.ok) return auth.response;

  const db = readDb();
  const totalBilled = db.invoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = db.payments.filter((p) => p.status === 'succeeded').reduce((s, p) => s + p.amount, 0);
  const totalOutstanding = db.invoices.reduce((s, i) => s + Math.max(0, i.totalAmount - i.paidAmount), 0);

  return NextResponse.json({
    ok: true,
    data: {
      feeStructures: db.feeStructures,
      invoices: db.invoices,
      payments: db.payments,
      summary: { totalBilled, totalCollected, totalOutstanding },
    },
  });
}

export async function POST(req: NextRequest) {
  const user = await getCurrentSession();
  if (!user) return NextResponse.json({ ok: false, error: 'Authentication required' }, { status: 401 });

  const allowed =
    user.permissions.includes('finance.collect') ||
    user.roles.includes('parent') ||
    user.roles.includes('super_admin');
  if (!allowed) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 });
  }

  const parsed = paymentRecordSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.issues[0]?.message || 'Invalid payment payload' }, { status: 400 });
  }

  const order = await createPaymentOrder(parsed.data.amount, `OMG-${Date.now()}`);
  const res = recordInvoicePayment(user, {
    ...parsed.data,
    referenceNo: parsed.data.referenceNo || order.orderId,
  });
  if (!res.ok) {
    const status = res.error.startsWith('Forbidden') ? 403 : 400;
    return NextResponse.json({ ok: false, error: res.error }, { status });
  }
  return NextResponse.json({ ok: true, data: { payment: res.payment, order } }, { status: 201 });
}
