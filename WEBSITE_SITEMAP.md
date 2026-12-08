# WEBSITE SITEMAP — OLIVEMOUNT GLOBAL SCHOOL

## 1. Public Website Routes
| Route | Page Title | Purpose & Key Sections |
|---|---|---|
| `/` | Olivemount Global School \| Best CBSE School in Attapur, Hyderabad | 25-section CMS-driven homepage: Top announcement bar, hero, Admissions Open CTA, inline enquiry, About, Vision/Mission, 5Cs, Why Olivemount, Academic Stages, Facilities, Methodology, Achievements, Faculty, Sports, News/Events, Gallery, Testimonials, Stats, Admission Process, Visit Booking, FAQs, Contact & Map |
| `/about` | About Us & Our Story | Founding story, Montfort/academic heritage, campus overview |
| `/about/leadership` | Our Founding Team & Leadership | Joy Padayatty, Yaram Raja Reddy, G. Madhusudhan Reddy |
| `/about/vision-mission` | Vision, Mission & 5-C's Philosophy | Global Citizen 5-C framework & educational mission |
| `/about/principal-message` | Principal's Message | Balancing human values and technology |
| `/academics` | Academics & Curriculum (Nursery – Class XII) | NEP 2020 stages: Foundational, Preparatory, Middle, Secondary/Senior Secondary |
| `/academics/faculty` | Faculty Directory | Department-wise educators & qualifications |
| `/facilities` | Campus Facilities & Learning Labs | Library, Maths/Science/Computer Labs, CognoSpace Skill Lab, Art, Music, Dance, Sports, Transport, Security |
| `/achievements` | Student & School Achievements | Year-wise & category-wise awards (2021–2026) |
| `/news-events` | News, Events & Announcements | School events, circulars, board results, blog posts |
| `/news-events/[slug]` | Article / Event Detail | Full rich content, JSON-LD Article/Event schema |
| `/gallery` | Campus Photo & Video Gallery | Categorized albums (Investiture, Sports Week, Yoga Day, Telugu Day, etc.) |
| `/admissions` | Admissions & Procedure (2026–27 / 2027–28) | Process steps, CBSE age criteria table, required documents, NPEN info |
| `/admissions/enquiry` | Online Admission Enquiry | Full enquiry form with dedup & DPDP consent |
| `/admissions/visit` | Book a Campus Visit | Live slot availability, campus & interaction selector, anti-double-booking |
| `/mandatory-disclosure` | Mandatory Public Disclosure (Appendix IX) | CBSE SARAS info, infrastructure metrics, staff table, verified 2026–27 PDFs |
| `/transfer-certificate` | Transfer Certificate Verification | Searchable/filterable TC records by Academic Year & Grade |
| `/careers` | Careers at Olivemount | Teaching & staff openings with application submission |
| `/faqs` | Frequently Asked Questions | AEO-structured FAQPage JSON-LD covering admissions, transport, PTM, age |
| `/contact` | Contact Us & Campus Map | Address, phones, email, Google Maps embed, contact form |
| `/privacy-policy` | Privacy & DPDP Policy | Children's data protection, parental consent, cookies |
| `/terms` | Terms & Conditions | Website & portal terms of use |
| `/offline` | Offline Fallback (PWA) | Cached offline screen with emergency contact & cached pages |

## 2. Authenticated Portal Routes
| Route | Authorized Roles |
|---|---|
| `/login`, `/otp-verify` | Public auth entrypoints |
| `/crm`, `/crm/leads`, `/crm/pipeline`, `/crm/visits`, `/crm/analytics` | Super Admin, School Admin, Admissions Manager, Manager, Sales Executive, Counsellor |
| `/parent`, `/parent/children`, `/parent/fees`, `/parent/requests` | Parent (own children only) |
| `/teacher`, `/teacher/attendance`, `/teacher/homework`, `/teacher/marks` | Teacher (assigned classes/subjects only) |
| `/student` | Student (own timetable, homework, results) |
| `/manager`, `/manager/team`, `/manager/reports` | Manager, Principal, Admissions Manager, School Admin, Super Admin |
| `/finance`, `/finance/structures`, `/finance/invoices`, `/finance/payments` | Accountant, School Admin, Super Admin |
| `/admin`, `/admin/cms`, `/admin/media`, `/admin/migration`, `/admin/users`, `/admin/academics`, `/admin/settings` | Super Admin, School Admin, Content Editor (CMS/Media), HR Manager (Staff) |
