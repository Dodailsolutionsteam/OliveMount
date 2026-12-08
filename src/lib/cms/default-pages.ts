import { CmsPage, CmsSection } from '@/lib/types';

function sec(
  id: string,
  type: string,
  title: string,
  subtitle: string,
  body: string,
  order: number,
  imageUrl?: string
): CmsSection {
  return {
    id,
    type,
    title,
    subtitle,
    body,
    visible: true,
    order,
    data: imageUrl ? { imageUrl } : {},
  };
}

export function getAllDefaultCmsPages(now: string): CmsPage[] {
  const mk = (
    id: string,
    slug: string,
    title: string,
    metaDescription: string,
    sections: CmsSection[]
  ): CmsPage => ({
    id,
    slug,
    title,
    status: 'published',
    metaTitle: `${title} | Olivemount Global School, Attapur`,
    metaDescription,
    version: 1,
    updatedAt: now,
    sections,
  });

  return [
    mk(
      'page-home',
      '/',
      'Homepage',
      'CBSE Affiliated School (No. 3630314) in Nalanda Nagar, Attapur, Hyderabad from Nursery to Class XII. Admissions Open 2026–27.',
      [
        sec('sec-hero', 'hero', 'Building Bright Minds, a Better Tomorrow', 'Rooted in Values, Growing with Excellence — CBSE Affiliation No. 3630314', 'Every learner at Olivemount is moulded as a Global Citizen through our 5-C framework in a safe, modern Attapur campus.', 1, '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg'),
        sec('sec-about', 'about', 'About Olivemount Global School', 'Founded by educators committed to values + modern STEM excellence', 'Situated in Nalanda Nagar, Attapur, Olivemount combines strong CBSE academic fundamentals with robotics, CognoSpace Composite Skill Lab, sports, and holistic character formation.', 2, '/media/migrated/olivemountglobalschool_com/images/imga1_f0cd57ca.jpg'),
        sec('sec-vision-mission', 'richtext', 'Vision & Mission', 'Our Purpose & Aspiration', 'Empowering adaptation to a rapidly changing world while instilling integrity, empathy, and divergent thinking.', 3),
        sec('sec-5cs', 'five_cs', 'Our 5-C Philosophy', 'Communication, Confidence, Creativity, Competency & Character', 'Five foundational pillars integrated across every classroom, lab, and co-curricular activity.', 4),
        sec('sec-academics', 'academics', 'Academic Programmes (NEP 2020)', 'Nursery to Grade XII', 'Foundational, Preparatory, Middle & Secondary/Senior Secondary Stages.', 5),
        sec('sec-facilities', 'facilities', 'Campus Facilities & Skill Labs', 'Infrastructure & Sports', 'Library, Maths Lab, Science Labs, Computer & AI Lab, CognoSpace Lab, Sports & Safe Transport.', 6),
        sec('sec-achievements', 'achievements', 'Student Achievements', 'Proven Excellence', '100% CBSE Class X pass rate (2025), national karate medals, skating championships & IIT Bombay Olympiads.', 7),
        sec('sec-faculty', 'faculty', 'Leadership & Faculty', 'Mentors & Educators', 'Experienced coordinators, HODs, and educators shaping academic clarity and student care.', 8),
        sec('sec-testimonials', 'testimonials', 'Parent Community Feedback', 'Trusted by Families', 'Authentic parent testimonials highlighting values, infrastructure, and teacher mentorship.', 9),
        sec('sec-news', 'news', 'News & Events', 'Campus Journal', 'Board exam highlights, CognoSpace Skill Lab launch, and Investiture Ceremony updates.', 10),
        sec('sec-gallery', 'gallery', 'Campus Gallery', 'Campus Moments', 'Real campus, classroom, lab, and sports photographs across Attapur.', 11),
        sec('sec-process', 'process', '4-Step Admission Process', 'Simple & Transparent', 'Enquiry, Campus Tour, Document Verification, and Interaction & Enrollment.', 12),
        sec('sec-faqs', 'faqs', 'Frequently Asked Questions', 'AEO Parent Guide', 'Clear answers on CBSE curriculum, age cutoffs, documents, and campus visits.', 13),
        sec('sec-contact-map', 'contact', 'Contact & Campus Map', 'Nalanda Nagar, Attapur, Hyderabad', 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad 500048.', 14),
      ]
    ),
    mk('page-about', '/about', 'Our Story & Educational Heritage', 'Discover the founding story and educational philosophy of Olivemount Global School in Nalanda Nagar, Attapur, Hyderabad.', [
      sec('about-hero', 'hero', 'Our Story & Educational Heritage', 'About Olivemount', 'The aim of education is not merely the accumulation of facts, but the formation of character and value-driven global citizens.', 1, '/media/migrated/olivemountschool_in/images/about-campus_b2534d29.jpg'),
      sec('about-story', 'richtext', 'Values at the Core of Learning', 'Founding Philosophy', 'Olivemount was founded by like-minded educators and institution builders dedicated to shaping intelligent, responsible individuals in Attapur, Hyderabad (CBSE Affiliation No. 3630314).', 2),
      sec('about-links', 'cta', 'Explore Leadership, Vision & Principal Message', 'Institutional Pillars', 'Navigate to our Founding Team, 5-C Philosophy, and Principal\'s Message.', 3),
    ]),
    mk('page-leadership', '/about/leadership', 'Our Founding Team', 'Meet the Founders and Directors leading Olivemount Global School, Attapur, Hyderabad.', [
      sec('lead-hero', 'hero', 'Our Founding Team', 'Governance & Visionaries', 'Experienced educators and infrastructure leaders shaping Olivemount Global School\'s academic quality and safe campus environment.', 1),
      sec('lead-joy', 'richtext', 'Joy Padayatty (Padayatty Vareed Joy)', 'Director & CEO', '22+ years in school administration across Montfort, St. Joseph\'s, Gowtham Model Schools, Delhi School of Excellence, and Tatva Global School.', 2, '/media/migrated/olivemountglobalschool_com/images/imga1_bba19d9e.jpeg'),
      sec('lead-raja', 'richtext', 'Yaram Raja Reddy', 'Founder Director (Growth)', 'Industrialist and entrepreneur leading Olivemount\'s strategic growth and community outreach.', 3, '/media/migrated/olivemountglobalschool_com/images/2_28b3e1b4.jpg'),
      sec('lead-madhu', 'richtext', 'Gummakonda Madhusudhan Reddy', 'Founder Director (Academics & Infrastructure)', 'Healthcare and education infrastructure leader ensuring safe, student-friendly campus facilities.', 4, '/media/migrated/olivemountglobalschool_com/images/3_ca219a51.jpg'),
    ]),
    mk('page-vision', '/about/vision-mission', 'Vision, Mission & The 5-C\'s', 'Explore Olivemount Global School\'s 5-C approach: Communication, Confidence, Creativity, Competency, and Character.', [
      sec('vis-hero', 'hero', 'Vision, Mission & The 5-C\'s', 'Purpose & Aspiration', 'Every learner at Olivemount is moulded as a Global Citizen through Communication, Confidence, Creativity, Competency, and Character.', 1),
      sec('vis-vision', 'richtext', 'Our Vision — Engineering Change for Good', 'Global Citizen Mindset', 'Empowering students not only to adapt to a rapidly changing world, but to engineer positive change.', 2),
      sec('vis-mission', 'richtext', 'Our Mission — Collaborative Holistic Growth', '5 Mission Commitments', 'Safe & caring environment, divergent thinking, leadership & teamwork, balanced learning, and right values.', 3),
      sec('vis-5cs', 'five_cs', 'The 5-C Framework', 'Core Pillars', 'Communication, Confidence, Creativity, Competency, and Character.', 4),
    ]),
    mk('page-principal', '/about/principal-message', 'Principal\'s Message', 'Read the Principal\'s message on balancing human values and modern technology at Olivemount Global School.', [
      sec('prin-hero', 'hero', 'Principal\'s Message', 'Academic Leadership', 'Creating consequence-conscious citizens who balance human values, empathy, and modern technology.', 1),
      sec('prin-letter', 'richtext', 'Harmonizing Human Values & Technology', 'Message to Parents & Learners', 'Nurturing inner potential, creativity, leadership, and self-directed decision-making through teacher-parent-school collaboration.', 2),
    ]),
    mk('page-academics', '/academics', 'Academics & Curriculum', 'NEP 2020 aligned CBSE curriculum across Foundational, Preparatory, Middle, Secondary & Senior Secondary stages in Attapur.', [
      sec('acad-hero', 'hero', 'Academics & Curriculum', 'CBSE Affiliation No. 3630314', 'A holistic NEP 2020-aligned CBSE learning journey from Pre-Primary (Nursery, PP1, PP2) through Grade XII.', 1),
      sec('acad-foundational', 'richtext', 'Foundational Stage (Nursery, PP1, PP2 & Grades I–II)', 'NEP 2020 Play & Inquiry Based', 'PSED, CLL, CAD, HPD, BEA, and MLT activity-based learning.', 2),
      sec('acad-preparatory', 'richtext', 'Preparatory Stage (Grades III–V)', 'Concept & Discovery Driven', 'Languages, Mathematics, EVS, Art & Craft, ICT, and Math Lab activities.', 3),
      sec('acad-middle', 'richtext', 'Middle Stage (Grades VI–VIII)', 'Experiential STEM, Coding & AI', 'Laboratory experiments, coding, robotics, Artificial Intelligence, and interdisciplinary projects.', 4),
      sec('acad-secondary', 'richtext', 'Secondary & Senior Secondary (Grades IX–XII)', 'Board Readiness & Career Pathways', 'Structured CBSE board preparation, periodic assessments, and Olympiad/VVM mentoring.', 5),
    ]),
    mk('page-faculty', '/academics/faculty', 'Faculty Directory', 'Experienced CBSE coordinators, HODs, homeroom educators, and sports mentors at Olivemount Global School, Attapur.', [
      sec('fac-hero', 'hero', 'Faculty Directory', 'Educators & Mentors', 'Dedicated department heads, coordinators, and educators committed to academic clarity and student care.', 1),
      sec('fac-list', 'faculty', 'Verified Leadership, HODs & Educators', 'Department-Wise Faculty', 'Leadership, Pre-Primary, Primary, Secondary, and Sports & Physical Education faculty profiles.', 2),
    ]),
    mk('page-facilities', '/facilities', 'Facilities, Labs & Sports', 'Explore Science Labs, Maths Lab, Computer & AI Lab, CognoSpace Composite Skill Lab, Library, Sports & Transport at Olivemount Attapur.', [
      sec('faci-hero', 'hero', 'Facilities, Labs & Sports', 'Campus Infrastructure', 'Spacious smart classrooms, 7 dedicated laboratories, CognoSpace Skill Lab, sports arenas, and CCTV-monitored safety.', 1),
      sec('faci-grid', 'facilities', '10 Campus Facilities & Labs', 'Academic, STEM, Arts & Safety', 'Library, Maths Lab, Computer & AI Lab, Science Labs, CognoSpace Skill Lab, Art & Craft, Music & Dance, Sports, Transport, Security.', 2),
    ]),
    mk('page-achievements', '/achievements', 'Awards & Student Achievements', '100% CBSE Class X pass results, national karate medals, CBSE Cluster table tennis, skating championships, and IIT Bombay Olympiad finalists.', [
      sec('ach-hero', 'hero', 'Awards & Student Achievements', 'Pride of Olivemount', 'Celebrating academic distinction, sports championships, robotics, abacus, chess, and national-level competitions.', 1),
      sec('ach-list', 'achievements', 'Verified Honours (2023–2026)', 'Academic & Sports Milestones', 'CBSE Class X 2025 100% Pass, National Karate Gold/Silver, RJ Skating Champions, CBSE Cluster VII Table Tennis, IIT Bombay Techfest.', 2),
    ]),
    mk('page-news', '/news-events', 'News, Events & Updates', 'Latest CBSE board results, school events, CognoSpace Skill Lab updates, and campus announcements.', [
      sec('news-hero', 'hero', 'News, Events & Updates', 'Campus Journal', 'Academic milestones, student council investitures, STEM collaborations, and celebrations at Olivemount.', 1),
      sec('news-feed', 'news', 'Published Articles & Circulars', 'Managed via Blog & News Studio', 'All published articles and event reports.', 2),
    ]),
    mk('page-gallery', '/gallery', 'Campus Gallery', 'Explore campus classrooms, laboratories, library, sports week, and student life photographs at Olivemount Global School.', [
      sec('gal-hero', 'hero', 'Campus Gallery', 'Campus Moments', 'Original photographs across our Attapur classrooms, laboratories, sports arenas, and creative studios.', 1),
      sec('gal-albums', 'gallery', 'Categorized Photo Albums', 'Campus, STEM & Sports', 'Campus & Classrooms, STEM & Facilities, and Sports & Activities.', 2),
    ]),
    mk('page-admissions', '/admissions', 'Admissions & Procedure', 'CBSE admission process, age cutoff criteria (31st May), required documents (NPEN, TC, Birth Certificate), and fee links for Olivemount Attapur.', [
      sec('adm-hero', 'hero', 'Admissions & Procedure', 'Admissions Open 2026–27', 'Dedicated Admission Counsellors guide parents smoothly from first enquiry and campus tour through document verification and enrollment.', 1),
      sec('adm-age', 'richtext', 'CBSE Age Criteria (Academic Year 2026–27)', '31st May Cutoff Table', 'Nursery through Grade 12 age eligibility per CBSE & Telangana Government norms.', 2),
      sec('adm-docs', 'richtext', 'Documents to be Submitted', 'Checklist & NPEN', 'Photos, Birth Certificate, Transfer Certificate, Blood Group, Aadhar, Community Certificate, and mandatory NPEN.', 3),
      sec('adm-fee-cta', 'cta', 'Fee Structure & Campus Visit Links', 'Next Steps', 'Download 2026–27 Fee Structure PDF, submit Online Enquiry, or book a Campus Visit.', 4),
    ]),
    mk('page-enquiry', '/admissions/enquiry', 'Online Admission Enquiry', 'Submit an admission enquiry for Nursery to Grade XII at Olivemount Global School, Attapur, Hyderabad.', [
      sec('enq-hero', 'hero', 'Online Admission Enquiry', 'Admissions CRM', 'Share your child\'s details below. Every enquiry receives an instant reference code and prompt counsellor follow-up.', 1),
      sec('enq-form', 'form', 'Full Admission Enquiry Form', 'DPDP Consent & Duplicate Check', 'Captures parent, student, grade, campus, locality, and source into the Admissions CRM.', 2),
    ]),
    mk('page-visit', '/admissions/visit', 'Schedule a Campus Visit', 'Book an instant confirmed campus tour, academic counselling, or interaction slot at Olivemount Global School, Attapur.', [
      sec('vis-book-hero', 'hero', 'Schedule a Campus Visit', 'Live Slot Booking', 'Select your preferred date, available time slot, and interaction type at our Nalanda Nagar, Attapur Campus.', 1),
      sec('vis-book-form', 'form', 'Real-Time Slot Availability Calendar', 'Double-Booking Protected', 'Live 45-minute slots across Campus Tour, Academic Counselling, Principal Interaction, and Assessment.', 2),
    ]),
    mk('page-disclosure', '/mandatory-disclosure', 'Mandatory Public Disclosure', 'CBSE Mandatory Public Disclosure, SARAS general information, staff details, campus infrastructure metrics, and official certificates.', [
      sec('disc-hero', 'hero', 'Mandatory Public Disclosure', 'CBSE Compliance — Appendix IX', 'Official SARAS 7 institutional details, infrastructure records, and verified statutory certificates.', 1),
      sec('disc-general', 'richtext', 'A. General Information (SARAS)', 'Affiliation 3630314 | Code 57838', 'Official school name, address, email, phones, Special Educator, and Wellness Counsellor.', 2),
      sec('disc-infra', 'richtext', 'B. School Infrastructure (SARAS)', '5,870 sq.m Campus | 50 Classrooms | 7 Labs', 'Verified campus area, classrooms, laboratories, internet facility, and sanitation metrics.', 3),
      sec('disc-docs', 'richtext', 'C. Official Documents & Certificates (17 PDFs)', '2026–27 Statutory Records', 'SARAS 7, CBSE Affiliation, 2026–27 Fee PDF, Academic Calendar, Fire NOC, Building Safety, Water Lab, Sanitary, Land, SMC, PTA, POSCO, Anti-Bullying.', 4),
    ]),
    mk('page-tc', '/transfer-certificate', 'Transfer Certificate Lookup', 'Search verified Transfer Certificates issued by Olivemount Global School by academic year, student name, or TC number.', [
      sec('tc-hero', 'hero', 'Transfer Certificate Lookup', 'Verification', 'Search verified Transfer Certificates issued by Olivemount Global School by academic year, student name, or TC number.', 1),
      sec('tc-search', 'richtext', 'Searchable TC Verification Registry', 'Filter by Year, Student or TC No.', 'Instant lookup across 2025–26 and 2026–27 Transfer Certificate records.', 2),
    ]),
    mk('page-careers', '/careers', 'Careers at Olivemount', 'Inspire minds and build futures. Explore active teaching and academic leadership openings in Attapur, Hyderabad.', [
      sec('car-hero', 'hero', 'Careers at Olivemount', 'Join Our Faculty', 'Inspire minds and build futures. Explore active teaching and academic leadership openings in Attapur, Hyderabad.', 1),
      sec('car-openings', 'richtext', 'Current Teaching & HOD Openings', 'Pre-Primary, HRT, Secondary, Senior Secondary & HODs', 'Qualifications and experience requirements for each academic opening.', 2),
      sec('car-form', 'form', 'Online Faculty & Staff Application Form', 'Direct HR Submission', 'Submit candidate profile directly to HR Manager.', 3),
    ]),
    mk('page-faqs', '/faqs', 'Frequently Asked Questions', 'Answers to parent questions on CBSE curriculum, age criteria, fee structure, campus visits, PTMs, and admission timelines in Attapur.', [
      sec('faq-hero', 'hero', 'Frequently Asked Questions', 'Parents Help Center', 'Clear answers regarding Olivemount Global School admissions, CBSE norms, campus tours, and academic progress.', 1),
      sec('faq-list', 'faqs', 'Published AEO Question & Answer Blocks', 'FAQPage JSON-LD Schema', 'Editable via FAQs & Testimonials tab in CMS Studio.', 2),
    ]),
    mk('page-contact', '/contact', 'Contact Olivemount Global School', 'Reach Olivemount Global School, Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad 500048.', [
      sec('con-hero', 'hero', 'Contact Olivemount Global School', 'Get In Touch', 'Admissions, Campus Visits, Transport, or General Inquiries — our team in Attapur is here to assist you.', 1),
      sec('con-map', 'richtext', 'Attapur Campus Address, Phones & Google Map', 'Nalanda Nagar, Hyderguda, Attapur', 'Verified address, admissions mobile, office landlines, email, and interactive Google Map.', 2),
      sec('con-form', 'form', 'Direct Contact & Enquiry Form', 'Routed to Admissions & Support', 'Instant submission to CRM and communication log.', 3),
    ]),
    mk('page-privacy', '/privacy-policy', 'Privacy & Children\'s Data Protection Policy', 'Privacy, student data protection, and Indian DPDP Act 2023 compliance policy for Olivemount Global School.', [
      sec('priv-hero', 'hero', 'Privacy & Children\'s Data Protection Policy', 'Data Protection', 'Olivemount Global School is committed to protecting the privacy, safety, and personal data of students, parents, and staff.', 1),
      sec('priv-dpdp', 'richtext', 'DPDP Act 2023 & Children\'s Privacy Safeguards', 'Consent, Isolation & Security', 'Explicit parental consent, masked Aadhar, RLS isolation, and PWA non-sensitive cache boundaries.', 2),
    ]),
    mk('page-terms', '/terms', 'Terms & Conditions', 'Terms of use for the Olivemount Global School website, admissions portal, and parent/student ecosystem.', [
      sec('term-hero', 'hero', 'Terms & Conditions', 'Legal', 'Terms governing the use of Olivemount Global School\'s digital website, admission forms, and authenticated portals.', 1),
      sec('term-body', 'richtext', 'Admissions & Portal Usage Terms', 'Compliance & Audit', 'CBSE age/document verification rules and non-transferable portal credentials.', 2),
    ]),
  ];
}
