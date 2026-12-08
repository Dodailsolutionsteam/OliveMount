# CONTENT MIGRATION & WEBSITE AUDIT REPORT
**Institution:** Olivemount Global School, Attapur, Hyderabad  
**Audit Date:** 2026-12-08  
**Crawled Sources:**
- `https://www.olivemountglobalschool.com/` (120 pages crawled, 116 HTTP 200, 4 HTTP 404)
- `https://olivemountschool.com/` (120 pages crawled, 120 HTTP 200, 31 sitemap URLs)
- `https://olivemountschool.in/` (3 pages crawled, 3 HTTP 200)
- `https://olivemount.dodail.com/` — **Excluded** per stakeholder directive (*"Avoid Dodail site"*).

---

## 1. Executive Crawl Summary

| Source Domain | Pages Crawled | HTTP 200 | Broken / 404 Pages | Media / Docs Discovered | Downloaded Locally | Failed / Broken Assets |
|---|---:|---:|---:|---:|---:|---:|
| `olivemountglobalschool.com` | 120 | 116 | 4 | 324 | 311 (287 imgs, 24 PDFs) | 13 |
| `olivemountschool.com` | 120 | 120 | 0 | 358 | 355 (355 imgs, 0 PDFs) | 3 |
| `olivemountschool.in` | 3 | 3 | 0 | 29 | 29 (13 imgs, 16 PDFs) | 0 |
| **Total** | **243** | **239** | **4** | **711** | **695 (655 imgs, 40 PDFs)** | **16** |

All 695 verified assets have been preserved locally under `/public/media/migrated/<domain>/images/` and `/public/media/migrated/<domain>/docs/`. Raw crawl JSON dumps and extracted text digests are archived in `/migration/`.

---

## 2. Verified Institutional Facts (Consistent Across Primary Sources)

- **Location Area:** Nalanda Nagar, Attapur, Hyderabad, Telangana – 500048
- **Board & Grades:** CBSE Affiliation No. `3630314`, School Code `57838`, Grades Nursery / Pre-Primary to Class XII
- **Founding & Governance:**
  - **Joy Padayatty (Padayatty Vareed Joy)** — Director & CEO (22+ years across Montfort, St. Joseph's, Gowtham Model Schools, Delhi School of Excellence Attapur, Tatva Global School)
  - **Yaram Raja Reddy** — Founder Director (Growth)
  - **Gummakonda Madhusudhan Reddy** — Founder Director (Academics / Infrastructure)
- **Core Philosophy (5-C's Approach):**
  1. **Communication** — Clarity in expression and thought
  2. **Confidence** — Seeing the "I'M POSSIBLE" in "IMPOSSIBLE"
  3. **Creativity** — Igniting imagination, innovation, aesthetic sense
  4. **Competency** — Reasoning, logical & critical thinking, concept application
  5. **Character** — Trustworthiness, respect, responsibility, fairness, care, citizenship
- **Academic Stages (NEP 2020 Aligned):**
  - Foundational Stage (Pre-Primary / Nursery, PP1, PP2 & Grades I–II)
  - Preparatory Stage (Grades III–V)
  - Middle Stage (Grades VI–VIII)
  - Secondary & Senior Secondary Stage (Grades IX–XII)
- **Key Programs & Partnerships:** CognoSpace Composite Skill Lab, Robotics, Digital Learning, Abacus, Chess, Table Tennis, Karate/Taekwondo, Skating, Basketball, Vidyarthi Vigyan Manthan (VVM).
- **Mandatory Disclosure Documents Downloaded (2026–27):**
  - `Mandatory-Disclosure-Details-_-SARAS-7.pdf`, `SELF-CERTIFICATION.pdf`, `2026-27-Fee.pdf`, `Fire-NOC-2026-27.pdf`, `NOC_c_6.pdf`, `PP---VIII.pdf`, `pta2026-27.pdf`, `Sanitary-2026-27.pdf`, `smc2026-27.pdf`, `Society_c_11.pdf`, `Building-Safety-Certificate.pdf`, `CBSE_Affiliation_I_-_XII_c_21.pdf`, `2026-27-Land-Certificate-.pdf`, `Water-Lab-Report-2026-27.pdf`, `posco.pdf`, `anti.pdf`, `Architech.pdf`, plus 16 PDFs from `olivemountschool.in/docs/`.

---

## 3. Data Discrepancy Report (Requires Management Approval)

Do **not** auto-publish conflicting values without management sign-off. The following discrepancies were detected across the three live domains:

| Field | `olivemountglobalschool.com` | `olivemountschool.com` | `olivemountschool.in` | Recommended Action |
|---|---|---|---|---|
| **Official School Name** | OLIVEMOUNT GLOBAL SCHOOL | OLIVEMOUNT SCHOOL | OLIVEMOUNT SCHOOL | Confirm legal CBSE affiliation name (`OLIVEMOUNT GLOBAL SCHOOL` vs `OLIVEMOUNT SCHOOL`). |
| **Principal** | Padayatty Vareed Joy (also listed as Director) | Uma Rajendran (`principal-message/` & `faculty/`) | Mrs. Mamidi John Tanuja (M.A, M.Ed) | Confirm current Principal, Vice Principal (`P. Hemalatha` vs `Smriti Peter`), and Headmistress (`Thanam Anitha Mary` vs `Tanuja Padayatty`). |
| **Street Address** | Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad - 500048 | Street No. 15, Nalanda Nagar, Attapur, Hyderabad 500048 *(Note: `facilities/` erroneously says "Situated in Gachibowli")* | Street No. 1, Nalanda Nagar, Upperpally(V), Rajendra Nagar(M), Attapur - 500048 | Standardize exact Street No. (1 vs 15) and remove erroneous "Gachibowli" template text. |
| **Phone Numbers** | `7998877669`, `040-29701555`, `040-29701666` | `+91 97778 57778` | `+91 97778 57778`, `04029887778` | Confirm primary admissions & landline numbers for unified header/footer & WhatsApp. |
| **CBSE Affiliation / Code** | `3630314` / `57838` | `3630314` / Grades I–XII | Shown as `–` (blank) | Retain `3630314` / `57838` on `olivemountglobalschool.com`; clarify whether `olivemountschool.in` is a separate branch/entity. |
| **Staff & Student Stats** | "Loved by 200,000+ students" (template text) | `150+ Educators`, `200+ Parents` (homepage) vs `1500+ Students`, `3000+ Satisfied Parents` (`landing-page/`) | `24 Teachers` (6 PGT, 6 TGT, 6 PRT, 1:1.5 ratio), `50` classrooms, `5870 sq.m` | Use verified SARAS/Mandatory Disclosure counts (`24 teachers`, `50 classrooms`, `5870 sq.m`) and retire inflated template numbers. |
| **Age Criterion Year** | Academic Year `2027–2028` | Academic Year `2026–2027` | Not listed | Display configurable Academic Year from CMS Global Settings. |
| **Legal Pages** | `privacy-policy` & `terms-of-use` say `"Content need to update"` | Full Privacy Policy (Effective 12 May 2026) | Footer links without pages | Migrate `olivemountschool.com/privacy-policy/` + add DPDP Act 2023 compliance. |

---

## 4. Template Leaks, Broken Links & Cleanup Items Identified

1. **Placeholder / Template Copy Excluded from Migration:**
   - `olivemountglobalschool.com`: Fake testimonials (`Oliver Beddows`, `Madley Pondor` with Lorem Ipsum/gibberish), `web@website.com`, `azher.sultana@gmail.com` personal email, `Bangla` language bar on all faculty pages, dummy blog `/updates/Lorem_Ipsum_is_simply_dummy_text_of_the_printing_and_typesetting_industry`.
   - `olivemountschool.com`: `"Meet the founders guiding Rosemount's vision"` (`our-team/`), `"Janice Doran / Sonagi"` fake testimonial (`home/`), `"Situated in Gachibowli"` (`facilities/`), `"Hello world!"` default WordPress post, `/?school_id=` duplicate query URLs, `Lorem Ipsum` on `/admissions/`.
   - `olivemountschool.in`: `you@example.com` email placeholder.
2. **Broken Links / 404s on Old Sites (16 Assets + 4 Pages):**
   - `olivemountglobalschool.com`: `team/imga1.jpg`, `team/imga2.jpg`, `team/imga3.jpg` (404), 10 legacy 2023–24 PDF links (404), `/cd/admission-procedure` (404), `/login.html` (404).
   - `olivemountschool.com`: `http://localhost/srividya/wp-content/uploads/2025/09/Placeholder.png` (unreachable localhost reference).

---

## 5. Source URL to New Platform URL Mapping

| Legacy URLs | New Unified Route | SEO Redirect Type |
|---|---|---|
| `/`, `/index`, `/index.html`, `/home`, `/home-2` | `/` | Canonical / 301 |
| `/about-us`, `/our-story` | `/about` | 301 |
| `/our-team` | `/about/leadership` | 301 |
| `/vision-mission`, `/vision-and-mission` | `/about/vision-mission` | 301 |
| `/principal-message`, `/principals-message` | `/about/principal-message` | 301 |
| `/curriculum`, `/curriculum-and-activities`, `/curriculum-and-activities-2` | `/academics` | 301 |
| `/faculty`, `/faculty/*` | `/academics/faculty` | 301 |
| `/facilities` | `/facilities` | 301 |
| `/awards-achievement`, `/awards-and-achievement`, `/awards-and-achievement/*` | `/achievements` | 301 |
| `/news-events`, `/blogs/*`, `/updates/*` | `/news-events` | 301 |
| `/gallery`, `/gallery/page/*` | `/gallery` | 301 |
| `/admissions`, `/admission-procedure` | `/admissions` | 301 |
| `/admission-enquiry`, `/landing-page` | `/admissions/enquiry` | 301 |
| *(New)* | `/admissions/visit` | Campus Visit Booking |
| `/public-disclosure`, `/mandatory-disclosure.html`, `/certificates` | `/mandatory-disclosure` | 301 |
| `/transfer-certificate` | `/transfer-certificate` | 301 |
| `/careers` | `/careers` | 301 |
| `/faqs`, `/frequently-asked-q` | `/faqs` | 301 |
| `/contact`, `/contact-support` | `/contact` | 301 |
| `/privacy-policy` | `/privacy-policy` | 301 |
| `/terms-of-use` | `/terms` | 301 |
| `/login.html` | `/login` | 301 |
