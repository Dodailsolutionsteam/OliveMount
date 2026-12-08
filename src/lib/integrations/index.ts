import { MessageLogItem } from '@/lib/types';

export interface DispatchMessageInput {
  channel: 'email' | 'whatsapp' | 'sms' | 'push' | 'in_app';
  recipient: string;
  templateCode: string;
  subject?: string;
  body: string;
}

export interface PaymentOrderResult {
  provider: 'razorpay' | 'mock';
  orderId: string;
  amount: number;
  currency: 'INR';
  status: 'created';
}

export async function dispatchNotification(input: DispatchMessageInput): Promise<MessageLogItem> {
  const id = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  let status: MessageLogItem['status'] = 'simulated';

  if (input.channel === 'whatsapp' && process.env.WHATSAPP_ACCESS_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID) {
    try {
      const url = `${process.env.WHATSAPP_API_URL || 'https://graph.facebook.com/v20.0'}/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
      const res = await fetch(url, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messaging_product: 'whatsapp',
          to: input.recipient.replace(/[^\d]/g, ''),
          type: 'text',
          text: { body: input.body },
        }),
      });
      status = res.ok ? 'sent' : 'failed';
    } catch {
      status = 'failed';
    }
  } else if (input.channel === 'email' && process.env.RESEND_API_KEY) {
    try {
      const res = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.EMAIL_FROM || 'admissions@olivemountglobalschool.com',
          to: [input.recipient],
          subject: input.subject || 'Olivemount Global School Update',
          text: input.body,
        }),
      });
      status = res.ok ? 'sent' : 'failed';
    } catch {
      status = 'failed';
    }
  }

  return {
    id,
    channel: input.channel,
    recipient: input.recipient,
    templateCode: input.templateCode,
    summary: input.body.slice(0, 180),
    status,
    createdAt: new Date().toISOString(),
  };
}

export async function createPaymentOrder(amount: number, receiptNo: string): Promise<PaymentOrderResult> {
  if (process.env.PAYMENT_PROVIDER === 'razorpay' && process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET) {
    const auth = Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString('base64');
    const res = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${auth}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: Math.round(amount * 100),
        currency: 'INR',
        receipt: receiptNo,
      }),
    });
    if (res.ok) {
      const json = (await res.json()) as { id: string };
      return { provider: 'razorpay', orderId: json.id, amount, currency: 'INR', status: 'created' };
    }
  }

  return {
    provider: 'mock',
    orderId: `order_omg_${Date.now()}`,
    amount,
    currency: 'INR',
    status: 'created',
  };
}
