import Link from 'next/link';
import Image from 'next/image';
import { Mail, MapPin, Phone } from 'lucide-react';
import { GlobalSettings } from '@/lib/types';

export function SiteFooter({ settings }: { settings: GlobalSettings }) {
  return (
    <footer className="border-t border-[#0D326D]/15 bg-[#0D326D] text-blue-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:grid-cols-2 sm:px-8 lg:grid-cols-4">
        <div>
          <div className="space-y-2.5">
            <div className="inline-flex rounded-xl bg-white px-3.5 py-2 shadow-sm">
              <Image src={settings.logoUrl} alt={settings.schoolName} width={155} height={56} className="h-10 w-auto object-contain" />
            </div>
            <p className="text-xs font-medium text-orange-300">CBSE Aff. No. {settings.affiliationNo} | Code {settings.schoolCode}</p>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-blue-100/85">
            {settings.tagline}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Explore School</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/about" className="transition hover:text-white">About &amp; Our Story</Link></li>
            <li><Link href="/about/vision-mission" className="transition hover:text-white">Vision, Mission &amp; 5-C&apos;s</Link></li>
            <li><Link href="/academics" className="transition hover:text-white">Academics (Nursery – XII)</Link></li>
            <li><Link href="/facilities" className="transition hover:text-white">Campus Facilities &amp; Labs</Link></li>
            <li><Link href="/achievements" className="transition hover:text-white">Student Achievements</Link></li>
            <li><Link href="/gallery" className="transition hover:text-white">Campus Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Admissions &amp; Portals</h4>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link href="/admissions" className="transition hover:text-white">Admission Procedure &amp; Age Criteria</Link></li>
            <li><Link href="/admissions/enquiry" className="transition hover:text-white">Online Admission Enquiry</Link></li>
            <li><Link href="/admissions/visit" className="transition hover:text-white">Schedule a Campus Visit</Link></li>
            <li><Link href="/mandatory-disclosure" className="transition hover:text-white">Mandatory Public Disclosure</Link></li>
            <li><Link href="/transfer-certificate" className="transition hover:text-white">Transfer Certificate Lookup</Link></li>
            <li><Link href="/login" className="transition hover:text-white">Parent, Teacher &amp; CRM Portals</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-[#F97316]">Campus Contact</h4>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex items-start gap-2.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F97316]" />
              <span>{settings.address}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Phone className="h-4 w-4 shrink-0 text-[#F97316]" />
              <span>{settings.primaryPhone} • {settings.landlinePhones}</span>
            </li>
            <li className="flex items-center gap-2.5">
              <Mail className="h-4 w-4 shrink-0 text-[#F97316]" />
              <a href={`mailto:${settings.email}`} className="transition hover:text-white">{settings.email}</a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 bg-[#082046]">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-5 py-5 text-xs text-blue-200/80 sm:flex-row sm:px-8">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 sm:justify-start">
            <p>© {new Date().getFullYear()} {settings.schoolName}, Attapur, Hyderabad. All Rights Reserved.</p>
            <span className="hidden text-blue-300/40 sm:inline">|</span>
            <p>
              Developed by{' '}
              <a
                href="https://www.dodail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-orange-300 underline-offset-2 transition hover:text-white hover:underline"
              >
                Dodail Solutions
              </a>
            </p>
          </div>
          <div className="flex gap-5">
            <Link href="/privacy-policy" className="transition hover:text-white">Privacy &amp; DPDP Policy</Link>
            <Link href="/terms" className="transition hover:text-white">Terms of Use</Link>
            <Link href="/faqs" className="transition hover:text-white">FAQs</Link>
            <Link href="/sitemap.xml" className="transition hover:text-white">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
