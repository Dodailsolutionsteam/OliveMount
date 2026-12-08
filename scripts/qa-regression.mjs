import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';

const PORT = 3199;
const BASE = `http://127.0.0.1:${PORT}`;
const TEST_DB = path.join(os.tmpdir(), `olivemount-live-qa-${Date.now()}.json`);

async function waitForServer(timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const r = await fetch(`${BASE}/api/public/site`);
      if (r.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error('Server did not start in time');
}

async function loginAs(email) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Olivemount@2026' }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}`);
  const cookie = res.headers.get('set-cookie')?.split(';')[0] || '';
  assert.ok(cookie.includes('olivemount_session='), `Missing session cookie for ${email}`);
  return cookie;
}

async function run() {
  const server = spawn(process.execPath, [path.join('node_modules', 'next', 'dist', 'bin', 'next'), 'start', '-p', String(PORT), '-H', '127.0.0.1'], {
    env: { ...process.env, RUNTIME_DB_PATH: TEST_DB, NODE_ENV: 'production' },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  let passed = 0;
  function check(name) {
    passed++;
    console.log(`  [PASS] ${name}`);
  }

  try {
    await waitForServer();
    console.log('Live Next.js server started on', BASE);

    // 1. Public Website Pages
    const publicRoutes = [
      '/', '/about', '/about/leadership', '/about/vision-mission', '/about/principal-message',
      '/academics', '/academics/faculty', '/facilities', '/achievements',
      '/news-events', '/news-events/cbse-class-x-board-results-2025', '/gallery',
      '/admissions', '/admissions/enquiry', '/admissions/visit', '/mandatory-disclosure',
      '/transfer-certificate', '/careers', '/faqs', '/contact', '/privacy-policy', '/terms', '/offline', '/login',
    ];
    for (const route of publicRoutes) {
      const r = await fetch(`${BASE}${route}`);
      assert.equal(r.status, 200, `Expected 200 on ${route}, got ${r.status}`);
      const html = await r.text();
      assert.ok(html.length > 500, `Empty body on ${route}`);
    }
    check(`All ${publicRoutes.length} public & login pages returned HTTP 200`);

    // 2. SEO, PWA & Migrated Assets
    for (const asset of ['/sitemap.xml', '/robots.txt', '/manifest.webmanifest', '/sw.js', '/media/migrated/olivemountschool_in/images/logo_56cab26d.png', '/media/migrated/olivemountglobalschool_com/docs/Mandatory-Disclosure-Details-_-SARAS-7_c3ab4648.pdf']) {
      const r = await fetch(`${BASE}${asset}`);
      assert.equal(r.status, 200, `Expected 200 on ${asset}`);
    }
    check('SEO sitemap.xml, robots.txt, PWA manifest, sw.js & migrated logo/PDF verified');

    // 3. 301 Legacy Redirects
    for (const [src, dest] of [['/public-disclosure', '/mandatory-disclosure'], ['/our-team', '/about/leadership'], ['/login.html', '/login']]) {
      const r = await fetch(`${BASE}${src}`, { redirect: 'manual' });
      assert.ok(r.status === 301 || r.status === 308, `Expected redirect on ${src}, got ${r.status}`);
      assert.ok((r.headers.get('location') || '').endsWith(dest), `Redirect location mismatch for ${src}`);
    }
    check('Legacy URL 301/308 redirects verified');

    // 4. Public Enquiry + Dedup + Consent Validation
    const badEnq = await fetch(`${BASE}/api/public/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentName: 'Test', phone: '9848000001', email: 't@e.com', studentName: 'Kid', interestedGrade: 'Nursery', consentAccepted: false }),
    });
    assert.equal(badEnq.status, 400);

    const enq1 = await fetch(`${BASE}/api/public/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentName: 'Lakshmi Devi', phone: '9848011122', email: 'lakshmi@example.com', studentName: 'Sai Kiran', interestedGrade: 'Grade 4', consentAccepted: true }),
    });
    assert.equal(enq1.status, 201);

    const enq2 = await fetch(`${BASE}/api/public/enquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ parentName: 'Lakshmi Devi', phone: '+91 98480 11122', email: 'lakshmi@example.com', studentName: 'Sai Kiran', interestedGrade: 'Grade 4', consentAccepted: true }),
    });
    const enq2Json = await enq2.json();
    assert.equal(enq2Json.data.duplicateDetected, true);
    check('Public Enquiry validation, creation & live duplicate detection verified');

    // 5. Campus Visit Booking & Double-Booking 409
    const v1 = await fetch(`${BASE}/api/public/visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campusId: 'campus-attapur', appointmentDate: '2026-12-22', slotTime: '11:30 - 12:15', interactionType: 'Campus Tour', parentName: 'Ramesh', phone: '9848022233', email: 'ramesh@example.com', studentName: 'Arjun', interestedGrade: 'Grade 1', consentAccepted: true }),
    });
    assert.equal(v1.status, 201);
    const v2 = await fetch(`${BASE}/api/public/visits`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campusId: 'campus-attapur', appointmentDate: '2026-12-22', slotTime: '11:30 - 12:15', interactionType: 'Campus Tour', parentName: 'Other', phone: '9848022244', email: 'other@example.com', studentName: 'Diya', interestedGrade: 'Grade 1', consentAccepted: true }),
    });
    assert.equal(v2.status, 409);
    check('Campus Visit booking & 409 double-booking prevention verified');

    // 6. Unauthenticated 401 Protection
    for (const ep of ['/api/crm/leads', '/api/erp/parent', '/api/erp/teacher', '/api/erp/finance', '/api/erp/admin', '/api/cms']) {
      const r = await fetch(`${BASE}${ep}`);
      assert.equal(r.status, 401, `Expected 401 on unauthenticated ${ep}`);
    }
    check('All 6 protected API modules enforce HTTP 401 when unauthenticated');

    // 7. Sales Executive vs Admissions Manager RBAC & CRM Export
    const salesCookie = await loginAs('sales1@olivemountglobalschool.com');
    const salesReassign = await fetch(`${BASE}/api/crm/leads/lead-101`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: salesCookie },
      body: JSON.stringify({ assignedTo: 'usr-counsellor-1' }),
    });
    assert.equal(salesReassign.status, 403);

    const mgrCookie = await loginAs('admissions@olivemountglobalschool.com');
    const csvRes = await fetch(`${BASE}/api/crm/leads/export`, { headers: { Cookie: mgrCookie } });
    assert.equal(csvRes.status, 200);
    assert.ok((csvRes.headers.get('content-type') || '').includes('text/csv'));
    check('CRM RBAC (403 on unauthorized reassign) & CSV export verified');

    // 8. Parent Portal Isolation & Payment Security
    const parentCookie = await loginAs('parent@olivemountglobalschool.com');
    const parentCrossReq = await fetch(`${BASE}/api/erp/parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: parentCookie },
      body: JSON.stringify({ studentId: 'stu-103', kind: 'leave', subject: 'Cross family test', details: 'Should fail 403' }),
    });
    assert.equal(parentCrossReq.status, 403);

    const parentOwnReq = await fetch(`${BASE}/api/erp/parent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: parentCookie },
      body: JSON.stringify({ studentId: 'stu-101', kind: 'leave', subject: 'Family function', details: 'Leave for 1 day' }),
    });
    assert.equal(parentOwnReq.status, 201);

    const parentPay = await fetch(`${BASE}/api/erp/finance`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: parentCookie },
      body: JSON.stringify({ invoiceId: 'inv-1002', amount: 32000, method: 'upi' }),
    });
    assert.equal(parentPay.status, 201);
    check('Parent Portal child isolation, request submission & fee payment verified');

    // 9. Teacher Class Scoping
    const teacherCookie = await loginAs('ansha.hiba@olivemountglobalschool.com');
    const badClass = await fetch(`${BASE}/api/erp/teacher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: teacherCookie },
      body: JSON.stringify({ action: 'mark_attendance', payload: { className: 'Grade 12', sectionName: 'Z', date: '2026-12-08', entries: [{ studentId: 'stu-101', status: 'present' }] } }),
    });
    assert.equal(badClass.status, 403);

    const goodHw = await fetch(`${BASE}/api/erp/teacher`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: teacherCookie },
      body: JSON.stringify({ action: 'create_homework', payload: { className: 'Grade 5', sectionName: 'A', subject: 'English', title: 'QA Reading Task', description: 'Read chapter 4', dueDate: '2026-12-10' } }),
    });
    assert.equal(goodHw.status, 201);
    check('Teacher Portal assigned-class scoping & homework publishing verified');

    // 10. Super Admin, CMS, Migration Sync & All Portal Pages
    const adminCookie = await loginAs('superadmin@olivemountglobalschool.com');
    for (const p of ['/crm', '/manager', '/parent', '/teacher', '/student', '/finance', '/admin']) {
      const r = await fetch(`${BASE}${p}`, { headers: { Cookie: adminCookie } });
      assert.equal(r.status, 200, `Expected 200 on portal ${p}`);
    }
    const syncRes = await fetch(`${BASE}/api/cms`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ action: 'run_sync_check' }),
    });
    assert.equal(syncRes.status, 200);
    check('All 7 authenticated portals & CMS migration sync check verified');

    console.log(`\nALL ${passed} LIVE REGRESSION & QA CHECKS PASSED!`);
  } finally {
    server.kill('SIGTERM');
    if (fs.existsSync(TEST_DB)) fs.unlinkSync(TEST_DB);
  }
}

run().catch((err) => {
  console.error('QA REGRESSION FAILED:', err);
  process.exit(1);
});
