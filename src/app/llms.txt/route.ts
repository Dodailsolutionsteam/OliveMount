import { NextResponse } from 'next/server';
import { readDb } from '@/lib/db/store';
import { INFRASTRUCTURE_SARAS } from '@/lib/data/verified-school-data';

export const dynamic = 'force-dynamic';

export async function GET() {
  const db = readDb();
  const { settings } = db;
  const activeFaqs = (db.adminModules?.faqs || []).filter((f) => f.status === 'Active');

  const body = `# ${settings.schoolName}

> ${settings.geoSummary || settings.tagline}

## Verified Institutional Facts
- **CBSE Affiliation No.:** ${settings.affiliationNo}
- **CBSE School Code:** ${settings.schoolCode}
- **Grades Offered:** Nursery to Grade XII (NEP 2020 aligned)
- **Campus Address:** ${settings.address}
- **Admissions Phone:** ${settings.primaryPhone} (${settings.landlinePhones})
- **Official Email:** ${settings.email}
- **Campus Area & Infrastructure:** ${INFRASTRUCTURE_SARAS.campusAreaSqMtr} sq.m, ${INFRASTRUCTURE_SARAS.classroomsCount} classrooms, ${INFRASTRUCTURE_SARAS.labsCount} labs (including CognoSpace Composite Skill Lab)

## Answer Engine (AEO) Summary
${settings.aeoFaqSummary || ''}

## Key Questions & Answers
${activeFaqs.map((f) => `### ${f.title}\n${f.subtitle || f.details || ''}`).join('\n\n')}

## Primary URLs
- Home & Online Enquiry: /
- Academics (Nursery to XII): /academics
- Mandatory Public Disclosure (SARAS 7): /mandatory-disclosure
- Campus Visit Booking: /admissions/visit
`;

  return new NextResponse(body, {
    status: 200,
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
