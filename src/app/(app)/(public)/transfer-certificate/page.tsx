'use client';

import { useEffect, useState } from 'react';
import { FileSearch } from 'lucide-react';
import { PageHero } from '@/components/public/PageHero';

interface TcItem {
  id: string;
  tcNumber: string;
  studentName: string;
  grade: string;
  academicYear: string;
  issuedDate: string;
}

export default function TransferCertificatePage() {
  const [year, setYear] = useState('');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<TcItem[]>([]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (year) params.set('year', year);
    if (q) params.set('q', q);
    fetch(`/api/public/transfer-certificates?${params.toString()}`)
      .then((r) => r.json())
      .then((j) => {
        if (j.ok) setRows(j.data);
      })
      .catch(() => undefined);
  }, [year, q]);

  return (
    <>
      <PageHero
        eyebrow="Verification"
        title="Transfer Certificate Lookup"
        subtitle="Search verified Transfer Certificates issued by Olivemount Global School by academic year, student name, or TC number."
        crumbs={[{ label: 'Transfer Certificate', href: '/transfer-certificate' }]}
      />
      <section className="mx-auto max-w-4xl px-4 py-14">
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-xs">
          <div className="grid gap-4 sm:grid-cols-3">
            <select
              value={year}
              onChange={(e) => setYear(e.target.value)}
              className="rounded-xl border border-[#0D326D]/20 px-3.5 py-2.5 text-sm"
            >
              <option value="">All Academic Years</option>
              <option value="2025-26">2025–26</option>
              <option value="2026-27">2026–27</option>
            </select>
            <div className="relative sm:col-span-2">
              <FileSearch className="absolute left-3.5 top-3 h-4 w-4 text-[#475569]" />
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search by Student Name or TC Number (e.g., OMG/TC/2025-26/014)"
                className="w-full rounded-xl border border-[#0D326D]/20 py-2.5 pl-10 pr-4 text-sm"
              />
            </div>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-neutral-200 text-xs uppercase text-[#475569]">
                  <th className="py-2.5">TC Number</th>
                  <th className="py-2.5">Student Name</th>
                  <th className="py-2.5">Grade</th>
                  <th className="py-2.5">Academic Year</th>
                  <th className="py-2.5">Issued Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="py-3 font-mono text-xs font-semibold text-[#0D326D]">{r.tcNumber}</td>
                    <td className="py-3 font-medium">{r.studentName}</td>
                    <td className="py-3 text-[#475569]">{r.grade}</td>
                    <td className="py-3 text-[#475569]">{r.academicYear}</td>
                    <td className="py-3 text-[#475569]">{r.issuedDate}</td>
                  </tr>
                ))}
                {rows.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-sm text-[#475569]">
                      No matching Transfer Certificate records found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    </>
  );
}
