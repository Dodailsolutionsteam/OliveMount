# SEO, AEO & GEO IMPLEMENTATION GUIDE

## 1. Technical SEO
- **Server-Side Rendering (SSR):** All public routes render full semantic HTML5 (`<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<footer>`) on the server.
- **Canonical & Metadata:** Every page uses Next.js `generateMetadata()` pulling editable titles, descriptions, canonical URLs, Open Graph, and Twitter cards from `seo_metadata`.
- **Dynamic Sitemap & Robots:** `src/app/sitemap.ts` outputs all active CMS pages, blog articles, events, and core routes; `src/app/robots.ts` blocks `/admin`, `/crm`, `/parent`, `/teacher`, `/finance`, `/manager`, and `/api` from indexing.
- **301 Legacy Redirects:** `next.config.ts` and `redirects` table map all legacy `.html`, `/our-story`, `/vision-and-mission`, `/public-disclosure`, `/frequently-asked-q`, etc. to canonical routes without broken links.
- **Core Web Vitals:** `next/image` with WebP/AVIF negotiation, explicit dimensions, font preloading (`Plus Jakarta Sans` + `Fraunces`), and zero layout shift.

## 2. JSON-LD Structured Data (`src/components/seo/JsonLd.tsx`)
- `EducationalOrganization` + `School` on `/` and `/about` (Affiliation `3630314`, School Code `57838`, verified Attapur address, verified phone & email).
- `WebSite` with SearchAction on `/`.
- `BreadcrumbList` on every interior page.
- `FAQPage` on `/faqs` and `/admissions`.
- `Article` / `Event` on `/news-events/[slug]`.
- `Person` on `/academics/faculty` & `/about/leadership`.

## 3. Local SEO, AEO & GEO
- **Local Keywords Naturally Integrated:** *Best CBSE School in Attapur, Hyderabad*, *CBSE Schools Near Upperpally & Rajendra Nagar*, *Admissions Open in Attapur*, *Pre-Primary & Senior Secondary School Hyderabad*.
- **AEO (Answer Engine Optimization):** Direct, factual Q&A blocks answering admission timelines, CBSE age criteria (`31st May` cutoff table), required documents (Birth Cert, TC, Aadhar, NPEN), facilities (CognoSpace Skill Lab, Science/Maths/Computer Labs), and campus visit scheduling.
- **GEO (Generative Engine Optimization):** Clear institutional fact tables (Appendix IX Mandatory Disclosure, SARAS data, 5-C framework, NEP 2020 stage breakdown) using verified data only.
