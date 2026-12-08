import type { Metadata } from 'next';
import { Mail, MapPin, Phone } from 'lucide-react';
import { EnquiryForm } from '@/components/public/EnquiryForm';
import { PageHero } from '@/components/public/PageHero';
import { getCmsHero } from '@/lib/cms/server-page';
import { readDb } from '@/lib/db/store';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Us — Attapur Campus',
  description: 'Reach Olivemount Global School, Street No. 15, Nalanda Nagar, Hyderguda, Attapur, Hyderabad 500048.',
};

export default function ContactPage() {
  const { settings, campuses } = readDb();
  const campus = campuses[0];
  const hero = getCmsHero('/contact', {
    eyebrow: 'Get In Touch',
    title: 'Contact Olivemount Global School',
    subtitle: 'Admissions, Campus Visits, Transport, or General Inquiries — our team in Attapur is here to assist you.',
  });

  return (
    <>
      <PageHero
        eyebrow={hero.eyebrow}
        title={hero.title}
        subtitle={hero.subtitle}
        crumbs={[{ label: 'Contact', href: '/contact' }]}
      />
      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-14 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-xs">
            <h2 className="font-display text-2xl font-bold text-[#0D326D]">{campus.name}</h2>
            <div className="mt-4 space-y-3 text-sm text-[#475569]">
              <p className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" /> {settings.address}</p>
              <p className="flex items-center gap-2.5"><Phone className="h-4 w-4 shrink-0 text-[#F97316]" /> {settings.primaryPhone} • {settings.landlinePhones}</p>
              <p className="flex items-center gap-2.5"><Mail className="h-4 w-4 shrink-0 text-[#F97316]" /> {settings.email}</p>
            </div>
          </div>
          <div className="overflow-hidden rounded-3xl border border-[#0D326D]/10 bg-white">
            <iframe
              title="Olivemount Global School Map"
              src={campus.mapEmbedUrl}
              className="h-72 w-full border-0"
              loading="lazy"
            />
          </div>
        </div>
        <div className="rounded-3xl border border-[#0D326D]/10 bg-white p-6 shadow-sm sm:p-8 lg:col-span-7">
          <h2 className="font-display mb-4 text-2xl font-bold text-[#0D326D]">Send an Enquiry</h2>
          <EnquiryForm landingPage="/contact" />
        </div>
      </section>
    </>
  );
}
