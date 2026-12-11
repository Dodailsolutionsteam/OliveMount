import { readDb } from '@/lib/db/store';
import {
  ACADEMIC_STAGES,
  FIVE_CS,
  INFRASTRUCTURE_SARAS,
  LEADERSHIP_TEAM,
  VERIFIED_ACHIEVEMENTS,
  VERIFIED_FACILITIES,
} from '@/lib/data/verified-school-data';

export interface RagSource {
  title: string;
  href: string;
}

export interface RagChunk {
  id: string;
  title: string;
  href: string;
  keywords: string[];
  content: string;
}

export interface RagResponse {
  reply: string;
  sources: RagSource[];
  suggestedPrompts: string[];
  mode: 'rag-llm' | 'rag-local';
}

const SYNONYMS: Record<string, string[]> = {
  fee: ['fees', 'tuition', 'payment', 'invoice', 'pay', 'cost', 'structure'],
  admission: ['admissions', 'apply', 'enquire', 'enquiry', 'join', 'enroll', 'seat', 'nursery', 'lkg', 'ukg', 'grade', 'class', 'age'],
  curriculum: ['academics', 'syllabus', 'cbse', 'nep', 'subjects', 'streams', 'science', 'commerce', 'teaching', '5c'],
  facility: ['facilities', 'lab', 'labs', 'library', 'sports', 'playground', 'transport', 'bus', 'classroom', 'smart', 'campus'],
  contact: ['phone', 'call', 'email', 'address', 'location', 'attapur', 'map', 'visit', 'tour', 'timing', 'hours', 'whatsapp'],
  portal: ['login', 'parent', 'student', 'homework', 'attendance', 'marks', 'report', 'timetable'],
  tc: ['transfer', 'certificate', 'leaving'],
  teacher: ['faculty', 'principal', 'leadership', 'staff', 'management'],
  result: ['achievements', 'board', 'topper', 'awards', 'score', 'pass'],
};

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1);
}

function expandTokens(tokens: string[]): Set<string> {
  const expanded = new Set(tokens);
  for (const token of tokens) {
    for (const [root, group] of Object.entries(SYNONYMS)) {
      if (token === root || group.includes(token)) {
        expanded.add(root);
        for (const g of group) expanded.add(g);
      }
    }
  }
  return expanded;
}

export function buildParentKnowledgeBase(): RagChunk[] {
  const db = readDb();
  const { settings, faqs, facilities, achievements, faculty, blogs, campuses } = db;
  const campus = campuses[0];

  const chunks: RagChunk[] = [
    {
      id: 'overview-contact',
      title: 'School Overview & Contact',
      href: '/contact',
      keywords: ['school', 'olivemount', 'attapur', 'hyderabad', 'cbse', 'affiliation', 'contact', 'phone', 'email', 'address', 'whatsapp'],
      content: `${settings.schoolName} is a CBSE-affiliated K-12 school (Affiliation No. ${settings.affiliationNo}, School Code ${settings.schoolCode}) located at ${settings.address}. Primary phone: ${settings.primaryPhone}, Landline: ${settings.landlinePhones}, WhatsApp: ${settings.whatsappNumber}, Email: ${settings.email}.`,
    },
    {
      id: 'admissions-enquiry',
      title: 'Admissions & Campus Visit',
      href: '/admissions/enquiry',
      keywords: ['admission', 'admissions', 'apply', 'enquiry', 'enquire', 'visit', 'tour', 'nursery', 'grade', 'age', 'criteria', 'academic', 'year'],
      content: `Admissions are ${settings.admissionsOpen ? 'currently open' : 'accepting enquiries'} for Academic Year ${settings.academicYear} from Nursery to Grade XII. Parents can submit an online admission enquiry at /admissions/enquiry, review age criteria at /admissions, or schedule a guided campus tour at /admissions/visit.`,
    },
    {
      id: 'academics-nep',
      title: 'NEP 2020 Curriculum & 5-C Philosophy',
      href: '/academics',
      keywords: ['academics', 'curriculum', 'cbse', 'nep', '2020', 'stages', 'foundational', 'preparatory', 'middle', 'secondary', '5c', 'philosophy'],
      content: `Olivemount follows the CBSE NEP 2020 framework across ${ACADEMIC_STAGES.map((s) => `${s.stage} (${s.grades})`).join(', ')}. Learning is anchored by the 5-C Philosophy: ${FIVE_CS.map((c) => c.title).join(', ')}.`,
    },
    {
      id: 'facilities-campus',
      title: 'Campus Facilities & Infrastructure',
      href: '/facilities',
      keywords: ['facilities', 'lab', 'labs', 'science', 'computer', 'robotics', 'library', 'sports', 'smart', 'classroom', 'campus', 'saras'],
      content: `Campus facilities include ${(facilities.length ? facilities : VERIFIED_FACILITIES).slice(0, 8).map((f) => f.name).join(', ')}. SARAS infrastructure highlights: ${INFRASTRUCTURE_SARAS.classroomsCount} classrooms, ${INFRASTRUCTURE_SARAS.labsCount} labs, ${INFRASTRUCTURE_SARAS.internetFacility}, teacher-section ratio ${INFRASTRUCTURE_SARAS.teacherSectionRatio}.`,
    },
    {
      id: 'achievements-results',
      title: 'Board Results & Achievements',
      href: '/achievements',
      keywords: ['achievements', 'results', 'board', 'cbse', 'topper', 'score', 'pass', 'awards', 'sports', 'olympiad'],
      content: (achievements.length ? achievements : VERIFIED_ACHIEVEMENTS)
        .slice(0, 5)
        .map((a) => `${a.year} — ${a.title}: ${a.detail}`)
        .join(' | '),
    },
    {
      id: 'leadership-faculty',
      title: 'Leadership & Faculty',
      href: '/about/leadership',
      keywords: ['principal', 'leadership', 'faculty', 'teachers', 'staff', 'management', 'director'],
      content: `School leadership includes ${LEADERSHIP_TEAM.map((l) => `${l.name} (${l.role})`).join(', ')}. Our faculty team includes ${faculty.slice(0, 6).map((f) => `${f.name} — ${f.role}`).join(', ')}.`,
    },
    {
      id: 'parent-portal-fees',
      title: 'Parent Portal, Fees & Homework',
      href: '/login?portal=parent',
      keywords: ['parent', 'portal', 'login', 'fee', 'fees', 'invoice', 'payment', 'homework', 'attendance', 'marks', 'timetable'],
      content: `Parents can sign in to the Parent Portal (/login?portal=parent) to view student attendance, daily homework, exam marks, timetables, fee invoices, and raise support requests with teachers or school administration.`,
    },
    {
      id: 'transfer-certificate',
      title: 'Transfer Certificate (TC) Verification',
      href: '/transfer-certificate',
      keywords: ['tc', 'transfer', 'certificate', 'verification', 'lookup'],
      content: `Parents can verify or look up issued Transfer Certificates online using the TC number or student details at /transfer-certificate.`,
    },
  ];

  if (campus) {
    chunks.push({
      id: 'campus-timings',
      title: 'Campus Timings',
      href: '/contact',
      keywords: ['timing', 'timings', 'hours', 'open', 'office', 'schedule'],
      content: `Campus office timings at ${campus.name}: Monday to Saturday, 8:30 AM – 4:00 PM (Phone: ${campus.phone}).`,
    });
  }

  for (const faq of faqs.filter((f) => f.isPublished)) {
    chunks.push({
      id: `faq-${faq.id}`,
      title: faq.question,
      href: '/faqs',
      keywords: [...tokenize(faq.category), ...tokenize(faq.question)],
      content: `Q: ${faq.question} A: ${faq.answer}`,
    });
  }

  for (const post of blogs.filter((b) => b.status === 'published').slice(0, 5)) {
    chunks.push({
      id: `blog-${post.id}`,
      title: post.title,
      href: `/news-events/${post.slug}`,
      keywords: [...tokenize(post.category), ...tokenize(post.title)],
      content: `${post.title}: ${post.excerpt}`,
    });
  }

  return chunks;
}

export function retrieveRelevantChunks(query: string, topK = 3): RagChunk[] {
  const chunks = buildParentKnowledgeBase();
  const rawTokens = tokenize(query);
  const expanded = expandTokens(rawTokens);

  const scored = chunks.map((chunk) => {
    const haystack = `${chunk.title} ${chunk.content}`.toLowerCase();
    let score = 0;

    for (const kw of chunk.keywords) {
      if (expanded.has(kw)) score += 3;
    }
    for (const token of rawTokens) {
      if (chunk.title.toLowerCase().includes(token)) score += 4;
      if (haystack.includes(token)) score += 1.5;
    }

    return { chunk, score };
  });

  scored.sort((a, b) => b.score - a.score);
  const matched = scored.filter((s) => s.score > 0).slice(0, topK).map((s) => s.chunk);
  return matched.length > 0 ? matched : chunks.slice(0, 2);
}

async function generateWithGemini(
  query: string,
  chunks: RagChunk[],
  history: { role: 'user' | 'assistant'; content: string }[]
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const contextBlock = chunks
    .map((c, i) => `[${i + 1}] ${c.title} (${c.href}): ${c.content}`)
    .join('\n');

  const recentHistory = history
    .slice(-4)
    .map((m) => `${m.role === 'user' ? 'Parent' : 'Assistant'}: ${m.content}`)
    .join('\n');

  const prompt = [
    'You are the Olivemount Global School Parent Assistant (Attapur, Hyderabad).',
    'Answer the parent concisely, warmly, and accurately using ONLY the retrieved school context below.',
    'If a detail is not in the context (like exact fee figures), invite the parent to submit an enquiry (/admissions/enquiry) or chat on WhatsApp.',
    '',
    'Retrieved Context:',
    contextBlock,
    recentHistory ? `\nRecent Conversation:\n${recentHistory}` : '',
    `\nParent Question: ${query}`,
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { temperature: 0.3, maxOutputTokens: 320 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = (await res.json()) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    return text || null;
  } catch {
    return null;
  }
}

export async function answerParentQuery(
  query: string,
  history: { role: 'user' | 'assistant'; content: string }[] = []
): Promise<RagResponse> {
  const chunks = retrieveRelevantChunks(query, 3);
  const sources: RagSource[] = [];
  const seenHref = new Set<string>();

  for (const c of chunks) {
    if (!seenHref.has(c.href)) {
      seenHref.add(c.href);
      sources.push({ title: c.title, href: c.href });
    }
  }

  const llmReply = await generateWithGemini(query, chunks, history);
  const suggestedPrompts = [
    'What are the admission steps & age criteria?',
    'Tell me about CBSE curriculum & facilities',
    'How do I access the Parent Portal?',
    'What are the campus timings & contact info?',
  ];

  if (llmReply) {
    return {
      reply: llmReply,
      sources,
      suggestedPrompts,
      mode: 'rag-llm',
    };
  }

  const synthesized = chunks.map((c) => c.content).join('\n\n');
  return {
    reply: `${synthesized}\n\nNeed personalized help? You can tap the WhatsApp button below to chat directly with our admissions desk.`,
    sources,
    suggestedPrompts,
    mode: 'rag-local',
  };
}
