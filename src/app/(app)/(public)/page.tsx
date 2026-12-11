import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  CheckCircle2,
  Compass,
  GraduationCap,
  MapPin,
  Phone,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';
import { EnquiryForm } from '@/components/public/EnquiryForm';
import { HeroSlide, HeroSplitCarousel } from '@/components/public/HeroSplitCarousel';
import {
  HeroEntrance,
  RevealSection,
  StaggerCard,
  StaggerGrid,
} from '@/components/public/MotionPrimitives';
import { JsonLd } from '@/components/seo/JsonLd';
import {
  ACADEMIC_STAGES,
  FIVE_CS,
  INFRASTRUCTURE_SARAS,
  LEADERSHIP_TEAM,
  SCHOOL_ASSETS,
  VERIFIED_GALLERY_ITEMS,
} from '@/lib/data/verified-school-data';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const db = readDb();
  const { settings, blogs, testimonials, faqs, cmsPages, campuses, facilities, faculty, achievements } = db;
  const homeCms = cmsPages.find((p) => p.slug === '/');
  const sec = (id: string) => homeCms?.sections.find((s) => s.id === id);
  const isVisible = (id: string) => sec(id)?.visible !== false;
  const heroCms = sec('sec-hero');
  const aboutCms = sec('sec-about');
  const fiveCsCms = sec('sec-5cs');
  const acadCms = sec('sec-academics');
  const facCms = sec('sec-facilities');
  const achCms = sec('sec-achievements');
  const facultyCms = sec('sec-faculty');
  const newsCms = sec('sec-news');
  const processCms = sec('sec-process');
  const contactCms = sec('sec-contact-map');

  const campus = campuses[0];

  // Live Admin Modules data bindings
  const activeBanners: HeroSlide[] = (db.adminModules?.banners || [])
    .filter((b) => b.status === 'Active' && b.image)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((b) => ({
      image: b.image || SCHOOL_ASSETS.heroCampus,
      badge: b.category || `CBSE Affiliation No. ${settings.affiliationNo} • Nursery to Grade XII`,
      title: b.title,
      subtitle: b.subtitle || 'Rooted in Values, Growing with Excellence at Nalanda Nagar, Attapur, Hyderabad.',
      ctaLabel: 'Explore',
      ctaHref: b.url || '/academics',
    }));

  const fallbackSlides: HeroSlide[] = [
    {
      image: typeof heroCms?.data?.imageUrl === 'string' && heroCms.data.imageUrl ? heroCms.data.imageUrl : SCHOOL_ASSETS.heroCampus,
      badge: `CBSE Affiliation No. ${settings.affiliationNo} • Nursery to Grade XII`,
      title: heroCms?.title || 'Building Bright Minds, a Better Tomorrow',
      subtitle: heroCms?.body || 'Rooted in Values, Growing with Excellence at Nalanda Nagar, Attapur, Hyderabad.',
      ctaLabel: 'Explore Academics',
      ctaHref: '/academics',
    },
    {
      image: SCHOOL_ASSETS.heroBanner1,
      badge: 'CBSE Class X Board Results 2025',
      title: '100% Pass Result — Top Score 98.4%',
      subtitle: '64 students appeared, 18 students above 90%, and 33 students above 80% in CBSE Board Examinations.',
      ctaLabel: 'View Achievements',
      ctaHref: '/achievements',
    },
  ];

  const activeHomeImages = (db.adminModules?.home_images || [])
    .filter((i) => i.status === 'Active' && i.image)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const aboutFeatureImg =
    (typeof aboutCms?.data?.imageUrl === 'string' && aboutCms.data.imageUrl) ||
    activeHomeImages[0]?.image ||
    SCHOOL_ASSETS.aboutClassroom;

  const modFacilities = (db.adminModules?.facilities || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const liveFacilities =
    modFacilities.length > 0
      ? modFacilities.map((f) => ({
          id: f.id,
          name: f.title,
          category: f.category || 'Campus Facility',
          image: f.image || SCHOOL_ASSETS.heroCampus,
          summary: f.details || f.subtitle || '',
        }))
      : facilities;

  const modAwards = (db.adminModules?.awards_achievements || [])
    .filter((a) => a.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const liveAchievements =
    modAwards.length > 0
      ? modAwards.map((a) => ({
          id: a.id,
          year: a.year || '2025-26',
          title: a.title,
          detail: a.details || a.subtitle || '',
        }))
      : achievements;

  const modFaculties = (db.adminModules?.faculties || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const liveFacultyCards =
    modFaculties.length > 0
      ? modFaculties.slice(0, 4).map((f) => ({
          name: f.title,
          role: f.subtitle || f.category || 'Educator',
          photo: f.image || SCHOOL_ASSETS.aboutClassroom,
        }))
      : [...LEADERSHIP_TEAM.slice(0, 2), ...faculty.slice(2, 4)];

  const modGalleries = (db.adminModules?.galleries || [])
    .filter((g) => g.status === 'Active' && g.image)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const liveGalleries =
    modGalleries.length > 0
      ? modGalleries.slice(0, 5).map((g) => ({ id: g.id, title: g.title, image: g.image! }))
      : VERIFIED_GALLERY_ITEMS.slice(0, 5).map((g, idx) => ({ id: `gal-${idx}`, title: g.title, image: g.image }));

  const modFaqs = (db.adminModules?.faqs || [])
    .filter((f) => f.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const liveFaqs =
    modFaqs.length > 0
      ? modFaqs.slice(0, 4).map((f) => ({ id: f.id, question: f.title, answer: f.subtitle || f.details || '' }))
      : faqs.filter((f) => f.isPublished).slice(0, 4);

  const modTestimonials = (db.adminModules?.testimonials || [])
    .filter((t) => t.status === 'Active')
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const featuredTestimonial =
    modTestimonials.length > 0
      ? {
          id: modTestimonials[0].id,
          authorName: modTestimonials[0].title,
          quote: modTestimonials[0].subtitle || modTestimonials[0].details || '',
        }
      : testimonials.find((t) => t.isPublished)
        ? {
            id: testimonials.find((t) => t.isPublished)!.id,
            authorName: `${testimonials.find((t) => t.isPublished)!.authorName} (${testimonials.find((t) => t.isPublished)!.relation})`,
            quote: testimonials.find((t) => t.isPublished)!.quote,
          }
        : null;

  return (
    <>
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': ['EducationalOrganization', 'School'],
          name: settings.schoolName,
          description:
            settings.seoDescription ||
            'Olivemount Global School (CBSE Affiliation No. 3630314) in Nalanda Nagar, Attapur, Hyderabad. Nursery to Class XII holistic education.',
          url: process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com',
          logo: settings.logoUrl,
          image: SCHOOL_ASSETS.heroCampus,
          telephone: settings.primaryPhone,
          email: settings.email,
          areaServed: ['Attapur', 'Hyderguda', 'Rajendranagar', 'Mehdipatnam', 'Hyderabad'],
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'Street No. 15, Nalanda Nagar, Hyderguda, Attapur',
            addressLocality: 'Hyderabad',
            addressRegion: 'Telangana',
            postalCode: '500048',
            addressCountry: 'IN',
          },
          sameAs: [
            'https://www.olivemountglobalschool.com/',
            'https://olivemountschool.com/',
          ],
        }}
      />
      <JsonLd
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebSite',
          name: settings.schoolName,
          url: process.env.NEXT_PUBLIC_APP_URL || 'https://www.olivemountglobalschool.com',
          inLanguage: 'en-IN',
        }}
      />

      {/* HERO: LEFT ADMISSION FORM + RIGHT IMAGE CAROUSEL */}
      {(!heroCms || heroCms.visible) && (
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-br from-[#EEF4FB] via-[#F8FAFC] to-[#FFF7ED]/70 py-10 sm:py-14">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="grid items-stretch gap-7 lg:grid-cols-12">
              {/* LEFT: ADMISSION ENQUIRY FORM */}
              <HeroEntrance className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-xl sm:p-7 lg:col-span-5">
                <div>
                  <div className="mb-5 flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-block rounded-full bg-[#F97316]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#EA580C]">
                        Admissions Open {settings.academicYear}
                      </span>
                      <h1 className="font-display mt-2 text-2xl font-bold text-[#0D326D] sm:text-3xl">
                        Admission Enquiry
                      </h1>
                    </div>
                    <span className="shrink-0 rounded-full bg-[#EEF4FB] px-3 py-1 text-[11px] font-bold text-[#0D326D]">
                      CBSE {settings.affiliationNo}
                    </span>
                  </div>
                  <EnquiryForm compact landingPage="/" />
                </div>
              </HeroEntrance>

              {/* RIGHT: INTERACTIVE BANNER IMAGE CAROUSEL */}
              <HeroEntrance delay={0.12} className="flex flex-col justify-between gap-5 lg:col-span-7">
                <HeroSplitCarousel
                  slides={activeBanners.length > 0 ? activeBanners : fallbackSlides}
                />

                {/* 4-Card Trust Bar under Carousel */}
                <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                    <p className="font-display text-2xl font-bold text-[#0D326D]">100%</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">CBSE Class X Pass</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                    <p className="font-display text-2xl font-bold text-[#F97316]">{INFRASTRUCTURE_SARAS.campusAreaSqMtr} m²</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">Attapur Campus</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                    <p className="font-display text-2xl font-bold text-[#0284C7]">{INFRASTRUCTURE_SARAS.classroomsCount}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">Smart Classrooms</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:-translate-y-0.5 hover:shadow-md">
                    <p className="font-display text-2xl font-bold text-[#F97316]">{INFRASTRUCTURE_SARAS.labsCount}</p>
                    <p className="mt-0.5 text-xs font-medium text-slate-600">STEM &amp; Skill Labs</p>
                  </div>
                </div>
              </HeroEntrance>
            </div>
          </div>
        </section>
      )}

      {/* ABOUT OLIVEMOUNT + VISION & MISSION */}
      {(!aboutCms || aboutCms.visible) && (
        <section className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-22">
          <RevealSection className="grid items-center gap-12 lg:grid-cols-12">
            <div className="relative lg:col-span-6">
              <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-slate-200/80 shadow-xl">
                <Image
                  src={aboutFeatureImg}
                  alt="Olivemount Global School classroom learning"
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">Our Vision</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    To empower adaptation to a rapidly changing world and engineer changes for good — moulding every learner as a Global Citizen.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Our Mission</p>
                  <p className="mt-1 text-sm leading-relaxed text-slate-600">
                    Safe, caring classrooms fostering divergent thinking, empathy, leadership, and enduring values.
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <span className="inline-block rounded-full bg-[#EEF4FB] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#0284C7]">
                About Olivemount Global School
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#0D326D] sm:text-4xl">
                {aboutCms?.title || 'Values at the Core, Future-Ready in Spirit'}
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {aboutCms?.body ||
                  'Olivemount was founded by a collective of seasoned educators and institution builders who believed education must shape both sharp intellect and compassionate character.'}
              </p>

              <div className="mt-6 space-y-3">
                {[
                  'CBSE curriculum (Nursery to Grade XII) aligned with NEP 2020 experiential pedagogy',
                  'CognoSpace Composite Skill Lab for coding, robotics, AI & design thinking',
                  'Dedicated Special Educator & Wellness Counsellor (SARAS verified)',
                  'Proven board excellence: 100% Class X pass rate with 98.4% school top score',
                ].map((point) => (
                  <div key={point} className="flex items-start gap-2.5 text-sm text-slate-800">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0284C7]" />
                    <span>{point}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/about" className="rounded-full bg-[#0D326D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#14438E]">
                  Read Our Story
                </Link>
                <Link href="/about/leadership" className="rounded-full border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-[#0D326D] transition hover:border-[#0D326D] hover:bg-[#EEF4FB]">
                  Meet Our Founders
                </Link>
              </div>
            </div>
          </RevealSection>
        </section>
      )}

      {/* 5-C'S PHILOSOPHY & LEARNING METHODOLOGY */}
      {isVisible('sec-5cs') && (
        <section className="border-y border-slate-200/80 bg-white py-18">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <RevealSection className="mx-auto max-w-2xl text-center">
              <span className="inline-block rounded-full bg-[#FFF7ED] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#EA580C]">
                {fiveCsCms?.subtitle || 'Learning Methodology'}
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#0D326D] sm:text-4xl">
                {fiveCsCms?.title || "The 5-C's of a Global Citizen"}
              </h2>
              <p className="mt-3 text-sm text-slate-600 sm:text-base">
                {fiveCsCms?.body || 'Every lesson, lab session, and co-curricular activity at Olivemount integrates five foundational pillars.'}
              </p>
            </RevealSection>

            <StaggerGrid className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
              {FIVE_CS.map((c) => (
                <StaggerCard key={c.key} className="rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6 shadow-xs transition hover:border-[#0284C7]/40 hover:bg-white hover:shadow-lg">
                  <div className="relative h-12 w-12 overflow-hidden rounded-xl bg-white p-2 shadow-xs">
                    <Image src={c.icon} alt={c.title} fill sizes="48px" className="object-contain p-1.5" />
                  </div>
                  <h3 className="font-display mt-4 text-lg font-bold text-[#0D326D]">{c.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{c.subtitle}</p>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* ACADEMIC PROGRAMMES */}
      {isVisible('sec-academics') && (
        <section className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-22">
          <RevealSection className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-block rounded-full bg-[#EEF4FB] px-3 py-1 text-xs font-bold uppercase tracking-widest text-[#0284C7]">
                {acadCms?.subtitle || 'CBSE Academics'}
              </span>
              <h2 className="font-display mt-3 text-3xl font-bold text-[#0D326D] sm:text-4xl">
                {acadCms?.title || 'Structured Stages from Nursery to Grade XII'}
              </h2>
            </div>
            <Link href="/academics" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#0D326D] transition hover:text-[#F97316]">
              Explore Full Curriculum <ArrowRight className="h-4 w-4" />
            </Link>
          </RevealSection>

          <StaggerGrid className="mt-10 grid gap-6 md:grid-cols-2">
            {ACADEMIC_STAGES.map((stage, i) => (
              <StaggerCard key={stage.stage} className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-xs transition hover:shadow-lg">
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-[#EEF4FB] px-3.5 py-1 text-xs font-bold text-[#0D326D]">
                    {`Stage 0${i + 1} • ${stage.nepTag}`}
                  </span>
                  <BookOpen className="h-5 w-5 text-[#F97316]" />
                </div>
                <h3 className="font-display mt-4 text-2xl font-bold text-[#0D326D]">{stage.stage}</h3>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-[#0284C7]">{stage.grades}</p>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">{stage.description}</p>
              </StaggerCard>
            ))}
          </StaggerGrid>
        </section>
      )}

      {/* CAMPUS FACILITIES & SPORTS */}
      {isVisible('sec-facilities') && (
        <section className="border-y border-[#0D326D]/20 bg-[#0D326D] py-18 text-white sm:py-22">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <RevealSection className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-block rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-orange-300">
                  {facCms?.subtitle || 'Infrastructure & Sports'}
                </span>
                <h2 className="font-display mt-3 text-3xl font-bold sm:text-4xl">
                  {facCms?.title || 'Purpose-Built Spaces for Discovery & Safety'}
                </h2>
              </div>
              <Link href="/facilities" className="inline-flex items-center gap-1.5 text-sm font-bold text-orange-300 transition hover:text-white">
                View All {liveFacilities.length} Facilities <ArrowRight className="h-4 w-4" />
              </Link>
            </RevealSection>

            <StaggerGrid className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {liveFacilities.slice(0, 8).map((fac) => (
                <StaggerCard key={fac.id} className="group overflow-hidden rounded-2xl border border-white/15 bg-white/8 backdrop-blur-xs transition hover:bg-white/12">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={fac.image}
                      alt={fac.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                      className="object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-orange-300">{fac.category}</span>
                    <h3 className="font-display mt-1 text-lg font-bold text-white">{fac.name}</h3>
                    <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-blue-100/85">{fac.summary}</p>
                  </div>
                </StaggerCard>
              ))}
            </StaggerGrid>
          </div>
        </section>
      )}

      {/* ACHIEVEMENTS & LEADERSHIP / FACULTY */}
      {(isVisible('sec-achievements') || isVisible('sec-faculty')) && (
        <section className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-22">
          <div className="grid gap-12 lg:grid-cols-12">
            {isVisible('sec-achievements') && (
              <RevealSection className="lg:col-span-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">{achCms?.subtitle || 'Proven Excellence'}</p>
                    <h2 className="font-display mt-1 text-3xl font-bold text-[#0D326D]">{achCms?.title || 'Student Achievements'}</h2>
                  </div>
                  <Link href="/achievements" className="text-xs font-bold text-[#0D326D] hover:text-[#F97316]">All Awards →</Link>
                </div>
                <StaggerGrid className="mt-6 space-y-4">
                  {liveAchievements.slice(0, 4).map((ach) => (
                    <StaggerCard key={ach.id} className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FFF7ED] text-[#F97316]">
                        <Trophy className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="text-[11px] font-bold text-[#F97316]">{ach.year}</span>
                        <h3 className="text-sm font-bold text-[#0D326D]">{ach.title}</h3>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600">{ach.detail}</p>
                      </div>
                    </StaggerCard>
                  ))}
                </StaggerGrid>
              </RevealSection>
            )}

            {isVisible('sec-faculty') && (
              <RevealSection delay={0.1} className="lg:col-span-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-widest text-[#0284C7]">{facultyCms?.subtitle || 'Mentors & Educators'}</p>
                    <h2 className="font-display mt-1 text-3xl font-bold text-[#0D326D]">{facultyCms?.title || 'Leadership & Faculty'}</h2>
                  </div>
                  <Link href="/academics/faculty" className="text-xs font-bold text-[#0D326D] hover:text-[#F97316]">Faculty Directory →</Link>
                </div>
                <StaggerGrid className="mt-6 grid gap-4 sm:grid-cols-2">
                  {liveFacultyCards.map((person) => (
                    <StaggerCard key={person.name} className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md">
                      <div className="flex items-center gap-3">
                        <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-full border border-slate-200">
                          <Image src={person.photo} alt={person.name} fill sizes="48px" className="object-cover" />
                        </div>
                        <div>
                          <h3 className="text-sm font-bold text-[#0D326D]">{person.name}</h3>
                          <p className="text-xs font-medium text-[#0284C7]">{person.role}</p>
                        </div>
                      </div>
                    </StaggerCard>
                  ))}
                </StaggerGrid>

                {isVisible('sec-testimonials') && featuredTestimonial && (
                  <div className="mt-6 rounded-2xl border border-[#0284C7]/20 bg-[#EEF4FB]/80 p-5">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#0D326D]">
                      <Award className="h-4 w-4 text-[#F97316]" />
                      Parent Community Feedback
                    </div>
                    <blockquote className="mt-2 text-sm italic leading-relaxed text-slate-700">
                      &ldquo;{featuredTestimonial.quote}&rdquo;
                      <footer className="mt-2 not-italic font-bold text-[#0D326D]">— {featuredTestimonial.authorName}</footer>
                    </blockquote>
                  </div>
                )}
              </RevealSection>
            )}
          </div>
        </section>
      )}

      {/* NEWS, EVENTS & CAMPUS GALLERY */}
      {isVisible('sec-news') && (
        <section className="border-y border-slate-200/80 bg-white py-18">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <RevealSection className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">{newsCms?.subtitle || 'Campus Updates'}</p>
                <h2 className="font-display mt-1 text-3xl font-bold text-[#0D326D]">{newsCms?.title || 'News, Events & Gallery'}</h2>
              </div>
              <div className="flex gap-5 text-xs font-bold text-[#0D326D]">
                <Link href="/news-events" className="hover:text-[#F97316]">All Updates →</Link>
                <Link href="/gallery" className="hover:text-[#F97316]">Photo Gallery →</Link>
              </div>
            </RevealSection>

            <StaggerGrid className="mt-8 grid gap-6 md:grid-cols-3">
              {blogs.filter((b) => b.status === 'published').slice(0, 3).map((post) => (
                <StaggerCard key={post.id}>
                  <Link
                    href={`/news-events/${post.slug}`}
                    className="group block h-full overflow-hidden rounded-2xl border border-slate-200/80 bg-[#F8FAFC] transition hover:bg-white hover:shadow-lg"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden">
                      <Image src={post.featuredImage} alt={post.title} fill sizes="(max-width: 768px) 100vw, 33vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    </div>
                    <div className="p-5">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#F97316]">{post.category}</span>
                      <h3 className="font-display mt-1 text-lg font-bold text-[#0D326D]">{post.title}</h3>
                      <p className="mt-2 line-clamp-2 text-xs text-slate-600">{post.excerpt}</p>
                    </div>
                  </Link>
                </StaggerCard>
              ))}
            </StaggerGrid>

            {isVisible('sec-gallery') && (
              <StaggerGrid className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-5">
                {liveGalleries.map((g) => (
                  <StaggerCard key={g.id}>
                    <Link href="/gallery" className="group relative block aspect-square overflow-hidden rounded-2xl border border-slate-200/80">
                      <Image src={g.image} alt={g.title} fill sizes="20vw" className="object-cover transition duration-500 group-hover:scale-105" />
                    </Link>
                  </StaggerCard>
                ))}
              </StaggerGrid>
            )}
          </div>
        </section>
      )}

      {/* ADMISSION PROCESS + FAQS + LOCATION MAP */}
      {(isVisible('sec-process') || isVisible('sec-contact-map')) && (
        <section className="mx-auto max-w-7xl px-5 py-18 sm:px-8 sm:py-22">
          <div className="grid gap-12 lg:grid-cols-12">
            {isVisible('sec-process') && (
              <RevealSection className="lg:col-span-6">
                <p className="text-xs font-bold uppercase tracking-widest text-[#F97316]">{processCms?.subtitle || 'Simple & Transparent'}</p>
                <h2 className="font-display mt-1 text-3xl font-bold text-[#0D326D]">{processCms?.title || '4-Step Admission Process'}</h2>
                <StaggerGrid className="mt-6 space-y-4">
                  {[
                    { step: '01', title: 'Online Enquiry or Walk-In', desc: `Submit your enquiry form or call ${settings.primaryPhone} to connect with our Admissions Counsellor.` },
                    { step: '02', title: 'Campus Tour & Counselling', desc: 'Book a dedicated time slot at Attapur Campus to meet educators and tour labs & classrooms.' },
                    { step: '03', title: 'Application & Document Verification', desc: 'Submit Birth Certificate, Aadhar, NPEN, Blood Group, Photos, and TC (Grade II+).' },
                    { step: '04', title: 'Interaction, Fee & Enrollment', desc: 'Complete student interaction, pay admission fee, and activate your Parent Portal account.' },
                  ].map((item) => (
                    <StaggerCard key={item.step} className="flex gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs transition hover:shadow-md">
                      <span className="font-display text-xl font-bold text-[#F97316]">{item.step}</span>
                      <div>
                        <h3 className="text-sm font-bold text-[#0D326D]">{item.title}</h3>
                        <p className="mt-1 text-xs text-slate-600">{item.desc}</p>
                      </div>
                    </StaggerCard>
                  ))}
                </StaggerGrid>

                {isVisible('sec-faqs') && (
                  <div className="mt-8">
                    <h3 className="font-display text-xl font-bold text-[#0D326D]">Frequently Asked Questions</h3>
                    <div className="mt-4 space-y-3">
                      {liveFaqs.map((f) => (
                        <details key={f.id} className="rounded-xl border border-slate-200/80 bg-white p-4 transition hover:border-[#0284C7]/40">
                          <summary className="cursor-pointer text-sm font-bold text-[#0D326D]">{f.question}</summary>
                          <p className="mt-2 text-xs leading-relaxed text-slate-600">{f.answer}</p>
                        </details>
                      ))}
                    </div>
                  </div>
                )}
              </RevealSection>
            )}

            {isVisible('sec-contact-map') && (
              <RevealSection delay={0.1} className="lg:col-span-6">
                <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-7">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#F97316]">{contactCms?.title || 'Visit Our Campus'}</p>
                      <h2 className="font-display text-2xl font-bold text-[#0D326D]">{contactCms?.subtitle || 'Attapur, Hyderabad'}</h2>
                    </div>
                    <Compass className="h-6 w-6 text-[#0284C7]" />
                  </div>
                  <p className="mt-3 flex items-start gap-2 text-sm text-slate-600">
                    <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#0D326D]" />
                    {settings.address}
                  </p>
                  <p className="mt-2 flex items-center gap-2 text-sm font-bold text-[#0D326D]">
                    <Phone className="h-4 w-4 text-[#F97316]" />
                    {settings.primaryPhone} • {settings.landlinePhones}
                  </p>

                  <div className="mt-5 overflow-hidden rounded-2xl border border-slate-200">
                    <iframe
                      title="Olivemount Global School Attapur Location Map"
                      src={campus.mapEmbedUrl}
                      className="h-72 w-full border-0"
                      loading="lazy"
                    />
                  </div>

                  <div className="mt-5 grid grid-cols-2 gap-3">
                    <Link href="/admissions/visit" className="inline-flex items-center justify-center gap-2 rounded-full bg-[#F97316] py-3 text-xs font-bold text-white shadow-sm transition hover:bg-[#EA580C]">
                      <Calendar className="h-4 w-4" /> Book Campus Visit
                    </Link>
                    <Link href="/mandatory-disclosure" className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 py-3 text-xs font-bold text-[#0D326D] transition hover:border-[#0D326D] hover:bg-[#EEF4FB]">
                      <GraduationCap className="h-4 w-4" /> Mandatory Disclosure
                    </Link>
                  </div>
                </div>
              </RevealSection>
            )}
          </div>
        </section>
      )}

      {/* PORTAL ACCESS STRIP */}
      <section className="border-t border-slate-200/80 bg-gradient-to-r from-[#EEF4FB] via-white to-[#FFF7ED] py-12">
        <RevealSection className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 sm:flex-row sm:px-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#0D326D] text-white shadow-md">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-display text-lg font-bold text-[#0D326D]">Olivemount Unified Portals</h3>
              <p className="text-xs text-slate-600">Parents, Students, Teachers, Admissions CRM &amp; Management Login</p>
            </div>
          </div>
          <Link href="/login" className="inline-flex items-center gap-2 rounded-full bg-[#0D326D] px-6 py-3 text-sm font-bold text-white shadow-sm transition hover:scale-[1.03] hover:bg-[#14438E]">
            <Sparkles className="h-4 w-4 text-[#F97316]" /> Access Portals
          </Link>
        </RevealSection>
      </section>
    </>
  );
}
