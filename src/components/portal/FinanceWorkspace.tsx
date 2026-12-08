'use client';

import { useEffect, useState } from 'react';
import { CreditCard, Receipt } from 'lucide-react';
import { FeeInvoice, FeePayment, FeeStructure } from '@/lib/types';

interface FinanceData {
  feeStructures: FeeStructure[];
  invoices: FeeInvoice[];
  payments: FeePayment[];
  summary: { totalBilled: number; totalCollected: number; totalOutstanding: number };
}

export function FinanceWorkspace() {
  const [data, setData] = useState<FinanceData | null>(null);
  const [method, setMethod] = useState<'cash' | 'upi' | 'neft' | 'cheque'>('upi');
  const [msg, setMsg] = useState('');

  async function load() {
    const res = await fetch('/api/erp/finance');
    const j = await res.json();
    if (j.ok) setData(j.data);
  }

  useEffect(() => {
    load();
  }, []);

  async function collectBalance(inv: FeeInvoice) {
    const due = inv.totalAmount - inv.paidAmount;
    if (due <= 0) return;
    const res = await fetch('/api/erp/finance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ invoiceId: inv.id, amount: due, method }),
    });
    const j = await res.json();
    if (j.ok) {
      setMsg(`Receipt ${j.data.payment.receiptNo} issued for ₹${due.toLocaleString('en-IN')}.`);
      await load();
    } else {
      setMsg(j.error || 'Payment recording failed');
    }
  }

  if (!data) return <div className="p-6 text-sm text-slate-500">Loading finance ledger...</div>;

  return (
    <div className="space-y-6">
      {msg && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-900">{msg}</div>}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <p className="text-xs font-bold uppercase text-slate-500">Total Billed</p>
          <p className="mt-1 font-display text-2xl font-bold text-[#0D326D]">₹{data.summary.totalBilled.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
          <p className="text-xs font-bold uppercase text-emerald-800">Total Collected</p>
          <p className="mt-1 font-display text-2xl font-bold text-emerald-900">₹{data.summary.totalCollected.toLocaleString('en-IN')}</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5">
          <p className="text-xs font-bold uppercase text-amber-800">Outstanding Balance</p>
          <p className="mt-1 font-display text-2xl font-bold text-amber-900">₹{data.summary.totalOutstanding.toLocaleString('en-IN')}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <CreditCard className="h-5 w-5 text-[#F97316]" />
            <h2 className="font-display text-lg font-bold text-[#0D326D]">Student Invoices &amp; Collection</h2>
          </div>
          <select value={method} onChange={(e) => setMethod(e.target.value as typeof method)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs">
            <option value="upi">UPI</option>
            <option value="neft">NEFT / RTGS</option>
            <option value="cash">Cash Counter</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
              <tr>
                <th className="p-3">Invoice</th>
                <th className="p-3">Student</th>
                <th className="p-3">Total</th>
                <th className="p-3">Paid</th>
                <th className="p-3">Status</th>
                <th className="p-3">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.invoices.map((inv) => {
                const due = inv.totalAmount - inv.paidAmount;
                return (
                  <tr key={inv.id}>
                    <td className="p-3 font-mono font-semibold text-[#0D326D]">{inv.invoiceNo}</td>
                    <td className="p-3">{inv.studentName} ({inv.className})</td>
                    <td className="p-3 font-semibold">₹{inv.totalAmount.toLocaleString('en-IN')}</td>
                    <td className="p-3">₹{inv.paidAmount.toLocaleString('en-IN')}</td>
                    <td className="p-3 uppercase font-bold text-[#F97316]">{inv.status}</td>
                    <td className="p-3">
                      {due > 0 ? (
                        <button type="button" onClick={() => collectBalance(inv)} className="rounded-lg bg-[#0D326D] px-3 py-1.5 font-semibold text-white">
                          Record ₹{due.toLocaleString('en-IN')}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-emerald-700 font-semibold"><Receipt className="h-3.5 w-3.5" /> Settled</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="font-display text-lg font-bold text-[#0D326D]">Grade-wise Fee Structures (2026–27)</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.feeStructures.map((fs) => (
            <div key={fs.id} className="rounded-xl bg-slate-50 p-4 text-xs">
              <p className="font-display text-base font-bold text-[#0D326D]">{fs.className}</p>
              <p className="mt-1 text-slate-600">Admission: ₹{fs.admissionFee.toLocaleString('en-IN')}</p>
              <p className="text-slate-600">Annual Tuition: ₹{fs.tuitionFee.toLocaleString('en-IN')}</p>
              <p className="text-slate-600">Transport: ₹{fs.transportFee.toLocaleString('en-IN')}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
