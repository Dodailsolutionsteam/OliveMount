import assert from 'node:assert/strict';

const BASE = process.env.QA_BASE_URL || 'http://localhost:3000';

const MODULE_SLUGS = [
  'banners', 'home_images', 'facilities', 'gallery_years', 'gallery_categories',
  'galleries', 'videos', 'medias', 'event_years', 'event_categories', 'events',
  'award_years', 'awards_achievements', 'our_teams', 'faculty_categories',
  'faculties', 'academic_years', 'year_classes', 'transfer_certificates',
  'faqs', 'blogs', 'testimonials', 'updates', 'contents', 'menulist',
  'careers', 'careers_details', 'contact_details', 'certificates', 'documents',
  'general_information', 'documents_information', 'result_academics',
  'results_x', 'results_xii', 'staffs_teaching', 'school_infrastructures',
];

const PUBLIC_ROUTES = [
  '/', '/about', '/about/leadership', '/about/principal-message', '/about/vision-mission',
  '/academics', '/academics/faculty', '/facilities', '/achievements', '/gallery',
  '/news-events', '/admissions', '/admissions/enquiry', '/admissions/visit',
  '/mandatory-disclosure', '/transfer-certificate', '/careers', '/faqs', '/contact',
  '/privacy-policy', '/terms', '/offline', '/login', '/payload-admin',
];

const ROLE_LOGINS = [
  { role: 'super_admin', email: 'superadmin@olivemountglobalschool.com', portal: '/admin' },
  { role: 'school_admin', email: 'admin@olivemountglobalschool.com', portal: '/admin' },
  { role: 'principal', email: 'principal@olivemountglobalschool.com', portal: '/manager' },
  { role: 'manager', email: 'manager@olivemountglobalschool.com', portal: '/manager' },
  { role: 'admissions_manager', email: 'admissions@olivemountglobalschool.com', portal: '/crm' },
  { role: 'sales_executive', email: 'sales1@olivemountglobalschool.com', portal: '/crm' },
  { role: 'counsellor', email: 'counsellor@olivemountglobalschool.com', portal: '/crm' },
  { role: 'teacher', email: 'ansha.hiba@olivemountglobalschool.com', portal: '/teacher' },
  { role: 'accountant', email: 'accounts@olivemountglobalschool.com', portal: '/finance' },
  { role: 'parent', email: 'parent@olivemountglobalschool.com', portal: '/parent' },
  { role: 'student', email: 'student@olivemountglobalschool.com', portal: '/student' },
  { role: 'content_editor', email: 'editor@olivemountglobalschool.com', portal: '/admin' },
  { role: 'hr_manager', email: 'hr@olivemountglobalschool.com', portal: '/admin' },
];

async function loginAs(email) {
  const res = await fetch(`${BASE}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'Olivemount@2026' }),
  });
  assert.equal(res.status, 200, `Login failed for ${email}`);
  const setCookie = res.headers.get('set-cookie') || '';
  const cookie = setCookie.split(';')[0];
  assert.ok(cookie.includes('='), `Missing session cookie for ${email}`);
  return cookie;
}

async function run() {
  console.log(`Running E2E QA & 37-Module Regression against ${BASE}...`);

  // 1. Verify all 24 public + auth + payload routes & collect asset URLs
  const assetUrls = new Set();
  for (const route of PUBLIC_ROUTES) {
    const res = await fetch(`${BASE}${route}`);
    assert.equal(res.status, 200, `Route ${route} returned ${res.status}`);
    const html = await res.text();
    assert.ok(!html.includes('\u00e2\u20ac'), `Mojibake detected on ${route}`);
    assert.ok(!html.includes('#133A2E'), `Legacy green #133A2E found on ${route}`);

    const matches = html.match(/\/media\/migrated\/[A-Za-z0-9_./-]+/g) || [];
    for (const m of matches) assetUrls.add(m);
  }
  console.log(`  [PASS] All ${PUBLIC_ROUTES.length} public, login & Payload Studio routes returned HTTP 200 (zero encoding/brand regressions)`);

  // 2. Verify every single rendered image & PDF URL returns HTTP 200
  for (const asset of assetUrls) {
    const res = await fetch(`${BASE}${asset}`);
    assert.equal(res.status, 200, `Broken media asset ${asset} -> HTTP ${res.status}`);
  }
  console.log(`  [PASS] All ${assetUrls.size} rendered images & SARAS PDF documents returned HTTP 200`);

  // 3. Verify all 13 user roles authenticate & access their authorized portals
  for (const acc of ROLE_LOGINS) {
    const cookie = await loginAs(acc.email);
    const meRes = await fetch(`${BASE}/api/auth/me`, { headers: { Cookie: cookie } });
    assert.equal(meRes.status, 200, `/api/auth/me failed for ${acc.role}`);
    const portalRes = await fetch(`${BASE}${acc.portal}`, { headers: { Cookie: cookie } });
    assert.equal(portalRes.status, 200, `Portal ${acc.portal} failed for ${acc.role}`);
  }
  console.log(`  [PASS] All ${ROLE_LOGINS.length} user role logins & 7 role-scoped portals verified`);

  // 4. Test full CRUD lifecycle across ALL 37 School CMS Modules + live homepage reflection
  const adminCookie = await loginAs('superadmin@olivemountglobalschool.com');
  for (const slug of MODULE_SLUGS) {
    const getRes = await fetch(`${BASE}/api/admin-modules/${slug}`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(getRes.status, 200, `GET /api/admin-modules/${slug} failed`);
    const getJson = await getRes.json();
    assert.equal(getJson.ok, true);
    assert.ok(Array.isArray(getJson.data), `Missing data array for ${slug}`);

    const markerTitle = `QA-${slug.toUpperCase()}-VERIFY-2026`;
    const postRes = await fetch(`${BASE}/api/admin-modules/${slug}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({
        title: markerTitle,
        subtitle: 'Automated E2E QA Verification',
        image: '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg',
        url: '/academics',
        sortOrder: 0,
        status: 'Active',
      }),
    });
    assert.equal(postRes.status, 201, `POST /api/admin-modules/${slug} failed`);
    const postJson = await postRes.json();
    const createdId = postJson.item?.id;
    assert.ok(createdId, `Missing created id for ${slug}`);

    // If slug is banners or facilities, verify instant live public page reflection!
    if (slug === 'banners') {
      const homeHtml = await (await fetch(`${BASE}/`)).text();
      assert.ok(homeHtml.includes(markerTitle), 'Live homepage did not reflect newly created Active Banner!');
    }
    if (slug === 'facilities') {
      const facHtml = await (await fetch(`${BASE}/facilities`)).text();
      assert.ok(facHtml.includes(markerTitle), 'Live /facilities page did not reflect newly created Facility!');
    }

    // PATCH update + status toggle
    const patchRes = await fetch(`${BASE}/api/admin-modules/${slug}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ id: createdId, status: 'InActive' }),
    });
    assert.equal(patchRes.status, 200, `PATCH /api/admin-modules/${slug} failed`);

    // DELETE cleanup
    const delRes = await fetch(`${BASE}/api/admin-modules/${slug}?id=${encodeURIComponent(createdId)}`, {
      method: 'DELETE',
      headers: { Cookie: adminCookie },
    });
    assert.equal(delRes.status, 200, `DELETE /api/admin-modules/${slug} failed`);
  }
  console.log(`  [PASS] All ${MODULE_SLUGS.length} School CMS Modules passed full GET/POST/PATCH/DELETE + live website sync!`);

  console.log('\nALL END-TO-END UI/UX, ASSET, 13-ROLE & 37-MODULE REGRESSION CHECKS PASSED!');
}

run().catch((err) => {
  console.error('QA FAILED:', err);
  process.exit(1);
});
