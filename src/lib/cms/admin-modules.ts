import {
  LEADERSHIP_TEAM,
  MANDATORY_DISCLOSURE_DOCS,
  SCHOOL_ASSETS,
  VERIFIED_ACHIEVEMENTS,
  VERIFIED_FACILITIES,
  VERIFIED_FACULTY,
  VERIFIED_GALLERY_ITEMS,
} from '@/lib/data/verified-school-data';

export interface AdminModuleItem {
  id: string;
  title: string;
  subtitle?: string;
  category?: string;
  year?: string;
  image?: string;
  url?: string;
  sortOrder: number;
  status: 'Active' | 'InActive';
  details?: string;
}

export interface AdminModuleDef {
  slug: string;
  label: string;
  group: 'Website & Media' | 'Academics & People' | 'Admissions & Careers' | 'Mandatory Disclosure (SARAS)' | 'Navigation & Content';
}

export const ADMIN_MODULE_DEFS: AdminModuleDef[] = [
  { slug: 'banners', label: 'Banners', group: 'Website & Media' },
  { slug: 'home_images', label: 'Home Images', group: 'Website & Media' },
  { slug: 'facilities', label: 'Facilities', group: 'Website & Media' },
  { slug: 'gallery_years', label: 'Gallery Years', group: 'Website & Media' },
  { slug: 'gallery_categories', label: 'Gallery Categories', group: 'Website & Media' },
  { slug: 'galleries', label: 'Galleries', group: 'Website & Media' },
  { slug: 'videos', label: 'Videos', group: 'Website & Media' },
  { slug: 'medias', label: 'Medias', group: 'Website & Media' },
  { slug: 'event_years', label: 'Event Years', group: 'Website & Media' },
  { slug: 'event_categories', label: 'Event Categories', group: 'Website & Media' },
  { slug: 'events', label: 'Events', group: 'Website & Media' },
  { slug: 'award_years', label: 'Award Years', group: 'Academics & People' },
  { slug: 'awards_achievements', label: 'Awards & Achievements', group: 'Academics & People' },
  { slug: 'our_teams', label: 'Our Teams', group: 'Academics & People' },
  { slug: 'faculty_categories', label: 'Faculty Categories', group: 'Academics & People' },
  { slug: 'faculties', label: 'Faculties', group: 'Academics & People' },
  { slug: 'academic_years', label: 'Academic Years', group: 'Academics & People' },
  { slug: 'year_classes', label: 'Year Classes', group: 'Academics & People' },
  { slug: 'transfer_certificates', label: 'Transfer Certificates', group: 'Academics & People' },
  { slug: 'faqs', label: 'FAQs', group: 'Navigation & Content' },
  { slug: 'blogs', label: 'Blogs', group: 'Navigation & Content' },
  { slug: 'testimonials', label: 'Testimonials', group: 'Navigation & Content' },
  { slug: 'updates', label: 'Updates', group: 'Navigation & Content' },
  { slug: 'contents', label: 'Contents', group: 'Navigation & Content' },
  { slug: 'menulist', label: 'Menulist', group: 'Navigation & Content' },
  { slug: 'careers', label: 'Careers', group: 'Admissions & Careers' },
  { slug: 'careers_details', label: 'Careers Details', group: 'Admissions & Careers' },
  { slug: 'contact_details', label: 'Contact Details', group: 'Admissions & Careers' },
  { slug: 'certificates', label: 'Certificates', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'documents', label: 'Documents', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'general_information', label: 'General Information', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'documents_information', label: 'Documents Information', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'result_academics', label: 'Result Academics', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'results_x', label: 'Results X', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'results_xii', label: 'Results XII', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'staffs_teaching', label: 'Staffs (Teaching)', group: 'Mandatory Disclosure (SARAS)' },
  { slug: 'school_infrastructures', label: 'School Infrastructures', group: 'Mandatory Disclosure (SARAS)' },
];

export function createInitialAdminModules(): Record<string, AdminModuleItem[]> {
  return {
    banners: [
      { id: 'ban-1', title: 'Olivemount Attapur Campus', subtitle: 'Building Bright Minds, a Better Tomorrow (Nursery to Grade XII)', image: SCHOOL_ASSETS.heroCampus, url: '/academics', sortOrder: 1, status: 'Active' },
      { id: 'ban-2', title: 'CBSE Class X Results — 100% Pass', subtitle: 'Congratulations to our Class X Toppers (Sai Tanvi Divi 98.2% & 18 Students Above 90%)', image: SCHOOL_ASSETS.heroBanner1, url: '/achievements', sortOrder: 2, status: 'Active' },
      { id: 'ban-3', title: 'CognoSpace Composite Skill Lab', subtitle: 'Robotics, Coding & AI Readiness in Attapur', image: SCHOOL_ASSETS.heroBanner2, url: '/facilities', sortOrder: 3, status: 'Active' },
      { id: 'ban-4', title: 'Holistic 5-C Character & Sports', subtitle: 'Communication, Confidence, Creativity, Competency & Character', image: SCHOOL_ASSETS.heroBanner3, url: '/gallery', sortOrder: 4, status: 'Active' },
      { id: 'ban-5', title: 'CBSE Regional Science Exhibition', subtitle: 'Archived Banner', image: SCHOOL_ASSETS.heroBanner4, url: '/achievements', sortOrder: 5, status: 'InActive' },
    ],
    home_images: [
      { id: 'hi-1', title: 'About Classroom Feature Image', image: SCHOOL_ASSETS.aboutClassroom, sortOrder: 1, status: 'Active' },
      { id: 'hi-2', title: 'Mission Student Feature', image: SCHOOL_ASSETS.missionStudent, sortOrder: 2, status: 'Active' },
      { id: 'hi-3', title: 'Vision Student Feature', image: SCHOOL_ASSETS.visionStudent, sortOrder: 3, status: 'Active' },
    ],
    facilities: VERIFIED_FACILITIES.map((f, i) => ({
      id: `mod-fac-${i + 1}`,
      title: f.name,
      category: f.category,
      image: f.image,
      details: f.summary,
      sortOrder: i + 1,
      status: 'Active',
    })),
    gallery_years: ['2025-2026', '2024-2025', '2023-2024', '2022-2023', '2021-2022', '2019-2020'].map((y, i) => ({
      id: `gy-${i + 1}`,
      title: y,
      sortOrder: i + 1,
      status: 'Active',
    })),
    gallery_categories: ['Investiture Ceremony', 'Sports Week', 'Telugu Language Day', 'Teachers Day', 'International Yoga Day', 'Family Day'].map((c, i) => ({
      id: `gc-${i + 1}`,
      title: c,
      sortOrder: i + 1,
      status: 'Active',
    })),
    galleries: VERIFIED_GALLERY_ITEMS.map((g, i) => ({
      id: `gal-${i + 1}`,
      title: g.title,
      category: g.album,
      image: g.image,
      year: '2025-2026',
      sortOrder: i + 1,
      status: 'Active',
    })),
    videos: [
      { id: 'vid-1', title: 'Campus Tour & Infrastructure Overview', category: 'Campus', url: 'https://www.olivemountglobalschool.com/', sortOrder: 1, status: 'Active' },
      { id: 'vid-2', title: 'Annual Sports Week Highlights', category: 'Sports', url: 'https://www.olivemountglobalschool.com/', sortOrder: 2, status: 'Active' },
    ],
    medias: [
      { id: 'med-mod-1', title: 'School Primary Crest Logo', image: SCHOOL_ASSETS.logoPrimary, sortOrder: 1, status: 'Active' },
      { id: 'med-mod-2', title: 'School Wide Logo', image: SCHOOL_ASSETS.logoWide, sortOrder: 2, status: 'Active' },
    ],
    event_years: ['2026-27', '2025-26', '2024-25', '2023-24'].map((y, i) => ({ id: `ey-${i + 1}`, title: y, sortOrder: i + 1, status: 'Active' })),
    event_categories: ['Academic', 'Cultural', 'Sports', 'STEM & Innovation'].map((c, i) => ({ id: `ec-${i + 1}`, title: c, sortOrder: i + 1, status: 'Active' })),
    events: [
      { id: 'ev-1', title: 'Investiture Ceremony', category: 'Leadership', year: '2025-26', image: SCHOOL_ASSETS.aboutClassroom, sortOrder: 1, status: 'Active' },
      { id: 'ev-2', title: 'Run For Unity', category: 'Sports', year: '2025-26', image: VERIFIED_FACILITIES[7].image, sortOrder: 2, status: 'Active' },
    ],
    award_years: ['2025-26', '2024-25', '2023-24', '2022-23', '2021-22'].map((y, i) => ({ id: `ay-${i + 1}`, title: y, sortOrder: i + 1, status: 'Active' })),
    awards_achievements: VERIFIED_ACHIEVEMENTS.map((a, i) => ({
      id: `aw-${i + 1}`,
      title: a.title,
      year: a.year,
      details: a.detail,
      sortOrder: i + 1,
      status: 'Active',
    })),
    our_teams: LEADERSHIP_TEAM.map((l, i) => ({
      id: `ot-${i + 1}`,
      title: l.name,
      subtitle: l.role,
      image: l.photo,
      details: l.bio,
      sortOrder: i + 1,
      status: 'Active',
    })),
    faculty_categories: ['Leadership', 'Pre-Primary', 'Primary', 'Middle & Secondary', 'Sports & Physical Education'].map((c, i) => ({
      id: `fc-${i + 1}`,
      title: c,
      sortOrder: i + 1,
      status: 'Active',
    })),
    faculties: VERIFIED_FACULTY.map((f, i) => ({
      id: `facm-${i + 1}`,
      title: f.name,
      subtitle: f.role,
      category: f.department,
      image: f.photo,
      details: `${f.qualification} • ${f.email}`,
      sortOrder: i + 1,
      status: 'Active',
    })),
    academic_years: [
      { id: 'acy-1', title: '2026-27', subtitle: 'Current Active Session', sortOrder: 1, status: 'Active' },
      { id: 'acy-2', title: '2027-28', subtitle: 'Upcoming Admissions', sortOrder: 2, status: 'Active' },
    ],
    year_classes: ['Nursery', 'PP 1', 'PP 2', 'Grade 1', 'Grade 2', 'Grade 3', 'Grade 4', 'Grade 5', 'Grade 6', 'Grade 7', 'Grade 8', 'Grade 9', 'Grade 10', 'Grade 11', 'Grade 12'].map((c, i) => ({
      id: `yc-${i + 1}`,
      title: c,
      year: '2026-27',
      sortOrder: i + 1,
      status: 'Active',
    })),
    transfer_certificates: [
      { id: 'tcm-1', title: 'OMG/TC/2025-26/014 — Rohan Verma', subtitle: 'Grade 7', year: '2025-26', sortOrder: 1, status: 'Active' },
      { id: 'tcm-2', title: 'OMG/TC/2025-26/022 — Ananya Deshmukh', subtitle: 'Grade 10', year: '2025-26', sortOrder: 2, status: 'Active' },
    ],
    certificates: [
      { id: 'cert-1', title: 'FIT INDIA School Certificate', category: 'Ministry of Youth Affairs & Sports', sortOrder: 1, status: 'Active' },
      { id: 'cert-2', title: 'Central Vigilance Commission (Integrity Pledge)', category: 'Governance', sortOrder: 2, status: 'Active' },
      { id: 'cert-3', title: 'School Innovation Council — Ministry of Education, Govt. of India', category: 'Innovation', sortOrder: 3, status: 'Active' },
    ],
    documents: MANDATORY_DISCLOSURE_DOCS.map((d) => ({
      id: `doc-${d.sl}`,
      title: d.title,
      year: d.year,
      url: d.url,
      sortOrder: d.sl,
      status: 'Active',
    })),
    careers: [
      { id: 'job-1', title: 'Pre-Primary Teacher', subtitle: 'Graduation with PPTC/ECE/B.Ed (3-10 yrs)', sortOrder: 1, status: 'Active' },
      { id: 'job-2', title: 'Home Room Teacher (HRT)', subtitle: 'Graduation/B.Ed (3-10 yrs)', sortOrder: 2, status: 'Active' },
      { id: 'job-3', title: 'Secondary & Senior Secondary Teachers', subtitle: 'PG with B.Ed/M.Ed (3-10 yrs)', sortOrder: 3, status: 'Active' },
      { id: 'job-4', title: 'Heads of Department (HODs)', subtitle: 'PG with B.Ed/M.Ed (10-15 yrs)', sortOrder: 4, status: 'Active' },
    ],
    careers_details: [
      { id: 'cd-1', title: 'Sravanthi Nair — Secondary Teacher (Maths)', subtitle: 'M.Sc., B.Ed. (6 yrs)', status: 'Active', sortOrder: 1 },
    ],
    contact_details: [
      { id: 'cnt-1', title: 'Attapur Main Campus', subtitle: '+91 97778 57778 / 040-29701555 / 7998877669', details: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad - 500048', sortOrder: 1, status: 'Active' },
    ],
    general_information: [
      { id: 'gi-1', title: 'Name of the School', subtitle: 'OLIVEMOUNT GLOBAL SCHOOL', sortOrder: 1, status: 'Active' },
      { id: 'gi-2', title: 'Affiliation No.', subtitle: '3630314', sortOrder: 2, status: 'Active' },
      { id: 'gi-3', title: 'School Code', subtitle: '57838', sortOrder: 3, status: 'Active' },
      { id: 'gi-4', title: 'Address', subtitle: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad - 500048', sortOrder: 4, status: 'Active' },
    ],
    documents_information: MANDATORY_DISCLOSURE_DOCS.slice(0, 10).map((d) => ({
      id: `di-${d.sl}`,
      title: d.title,
      url: d.url,
      sortOrder: d.sl,
      status: 'Active',
    })),
    result_academics: [
      { id: 'ra-1', title: 'Fee Structure 2026-27', url: MANDATORY_DISCLOSURE_DOCS[2].url, sortOrder: 1, status: 'Active' },
      { id: 'ra-2', title: 'Annual Academic Calendar 2026-27', url: MANDATORY_DISCLOSURE_DOCS[3].url, sortOrder: 2, status: 'Active' },
      { id: 'ra-3', title: 'School Management Committee (SMC 2026-27)', url: MANDATORY_DISCLOSURE_DOCS[13].url, sortOrder: 3, status: 'Active' },
      { id: 'ra-4', title: 'Parents Teachers Association (PTA 2026-27)', url: MANDATORY_DISCLOSURE_DOCS[14].url, sortOrder: 4, status: 'Active' },
    ],
    results_x: [
      { id: 'rx-1', title: 'CBSE Class X Board Examination 2025', year: '2024-25', subtitle: 'Appeared: 64 | Passed: 64 (100%) | Top: 492/500 (98.4%)', sortOrder: 1, status: 'Active' },
    ],
    results_xii: [
      { id: 'rxii-1', title: 'CBSE Class XII Senior Secondary Batch', year: '2025-26', subtitle: 'CBSE Affiliation I–XII (Code 3630314)', sortOrder: 1, status: 'Active' },
    ],
    staffs_teaching: [
      { id: 'st-1', title: 'Total Teaching Staff (SARAS)', subtitle: '24 (PGT: 6, TGT: 6, PRT: 6 + Pre-Primary & Specialists)', sortOrder: 1, status: 'Active' },
      { id: 'st-2', title: 'Teacher Section Ratio', subtitle: '1:1.5', sortOrder: 2, status: 'Active' },
      { id: 'st-3', title: 'Special Educator', subtitle: 'Telagathoti Leena Evangeline', sortOrder: 3, status: 'Active' },
      { id: 'st-4', title: 'Counsellor & Wellness Teacher', subtitle: 'Himanshi Agarwal', sortOrder: 4, status: 'Active' },
    ],
    school_infrastructures: [
      { id: 'si-1', title: 'Total Campus Area', subtitle: '5870 sq. mtr', sortOrder: 1, status: 'Active' },
      { id: 'si-2', title: 'Class Rooms', subtitle: '50 Rooms (8175 sq. mtr)', sortOrder: 2, status: 'Active' },
      { id: 'si-3', title: 'Laboratories (incl. Computer Lab)', subtitle: '7 Labs (390 sq. mtr)', sortOrder: 3, status: 'Active' },
      { id: 'si-4', title: 'Internet Facility & Sanitation', subtitle: 'Internet: Yes | Girls Toilets: 44 | Boys Toilets: 44', sortOrder: 4, status: 'Active' },
    ],
    contents: [
      { id: 'cnts-1', title: '5-C Philosophy Copy', subtitle: 'Communication, Confidence, Creativity, Competency, Character', sortOrder: 1, status: 'Active' },
    ],
    faqs: [
      { id: 'faqm-1', title: 'Which board is Olivemount Global School affiliated with?', subtitle: 'CBSE New Delhi (Affiliation No. 3630314, School Code 57838) from Nursery to Grade XII.', category: 'Admissions', sortOrder: 1, status: 'Active' },
      { id: 'faqm-2', title: 'Where is the campus located and is school transport available?', subtitle: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad 500048 — GPS-monitored bus routes across Attapur, Upperpally, Rajendra Nagar, Mehdipatnam & Manikonda.', category: 'Campus & Transport', sortOrder: 2, status: 'Active' },
      { id: 'faqm-3', title: 'What is the CognoSpace Composite Skill Lab?', subtitle: 'Hands-on robotics, coding, AI readiness, electronics, and design-thinking studio aligned with NEP 2020.', category: 'Academics', sortOrder: 3, status: 'Active' },
    ],
    blogs: [
      { id: 'blgm-1', title: '100% Pass Result in CBSE Class X Board Exams — Top Score 98.4%', subtitle: '64 students appeared with 100% pass rate and 18 students scoring above 90%.', category: 'Academic Excellence', image: SCHOOL_ASSETS.heroBanner1, url: '/news-events', sortOrder: 1, status: 'Active' },
      { id: 'blgm-2', title: 'CognoSpace Composite Skill Lab & STEM Showcase', subtitle: 'Students demonstrate robotics, AI models, and experiential science projects.', category: 'STEM & Innovation', image: SCHOOL_ASSETS.heroBanner2, url: '/news-events', sortOrder: 2, status: 'Active' },
    ],
    testimonials: [
      { id: 'tstm-1', title: 'Romana Aman — Parent (Grades II & V)', subtitle: 'The teachers know every child personally, and the balance of academics, communication skills, and values is truly reassuring.', sortOrder: 1, status: 'Active' },
      { id: 'tstm-2', title: 'Suresh & Kavitha Kulkarni — Parents (Grade VIII)', subtitle: 'CognoSpace Robotics, disciplined classrooms, and regular Parent Portal updates make Olivemount stand out in Attapur.', sortOrder: 2, status: 'Active' },
    ],
    updates: [
      { id: 'updm-1', title: 'Admissions Open for Academic Year 2026–27 (Nursery to Grade XII)', subtitle: 'Book a guided Attapur campus tour online or call +91 97778 57778.', url: '/admissions/enquiry', sortOrder: 1, status: 'Active' },
      { id: 'updm-2', title: 'Mandatory Public Disclosure (SARAS 7) Updated for 2026–27', subtitle: 'All 17 statutory CBSE certificates and safety reports verified and published.', url: '/mandatory-disclosure', sortOrder: 2, status: 'Active' },
    ],
    menulist: [
      { id: 'mn-1', title: 'About', url: '/about', sortOrder: 1, status: 'Active' },
      { id: 'mn-2', title: 'Academics', url: '/academics', sortOrder: 2, status: 'Active' },
      { id: 'mn-3', title: 'Admissions', url: '/admissions', sortOrder: 3, status: 'Active' },
      { id: 'mn-4', title: 'Gallery', url: '/gallery', sortOrder: 4, status: 'Active' },
      { id: 'mn-5', title: 'News & Events', url: '/news-events', sortOrder: 5, status: 'Active' },
      { id: 'mn-6', title: 'Careers', url: '/careers', sortOrder: 6, status: 'Active' },
      { id: 'mn-7', title: 'Contact', url: '/contact', sortOrder: 7, status: 'Active' },
    ],
  };
}
