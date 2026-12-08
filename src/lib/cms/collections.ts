export type FieldType = 'text' | 'textarea' | 'select' | 'checkbox' | 'image' | 'number' | 'date';

export interface CollectionField {
  name: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: string[];
}

export interface CollectionConfig {
  slug: 'pages' | 'blogs' | 'media' | 'faqs' | 'testimonials' | 'facilities' | 'faculty' | 'achievements';
  label: string;
  singular: string;
  description: string;
  fields: CollectionField[];
}

export const PAYLOAD_COLLECTIONS: CollectionConfig[] = [
  {
    slug: 'pages',
    label: 'Pages (Page Builder)',
    singular: 'Page',
    description: 'Dynamic pages with visual block builder, SEO metadata, revisions & live preview',
    fields: [
      { name: 'title', label: 'Page Title', type: 'text', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'status', label: 'Publish Status', type: 'select', options: ['published', 'draft', 'scheduled'] },
      { name: 'metaTitle', label: 'SEO Meta Title', type: 'text' },
      { name: 'metaDescription', label: 'SEO Meta Description', type: 'textarea' },
    ],
  },
  {
    slug: 'blogs',
    label: 'Blogs & News',
    singular: 'Post',
    description: 'News, events, board results & editorial articles with categories and featured images',
    fields: [
      { name: 'title', label: 'Post Title', type: 'text', required: true },
      { name: 'slug', label: 'URL Slug', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'featuredImage', label: 'Featured Image', type: 'image' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
      { name: 'content', label: 'Article Content', type: 'textarea', required: true },
      { name: 'status', label: 'Status', type: 'select', options: ['published', 'draft'] },
    ],
  },
  {
    slug: 'facilities',
    label: 'Campus Facilities',
    singular: 'Facility',
    description: 'Labs, library, sports arenas, transport & safety infrastructure',
    fields: [
      { name: 'name', label: 'Facility Name', type: 'text', required: true },
      { name: 'slug', label: 'Slug', type: 'text', required: true },
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'image', label: 'Photograph', type: 'image', required: true },
      { name: 'summary', label: 'Description', type: 'textarea', required: true },
    ],
  },
  {
    slug: 'faculty',
    label: 'Faculty Directory',
    singular: 'Faculty Member',
    description: 'Educators, HODs, coordinators & leadership profiles',
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', required: true },
      { name: 'role', label: 'Role / Designation', type: 'text', required: true },
      { name: 'department', label: 'Department', type: 'text', required: true },
      { name: 'qualification', label: 'Qualification', type: 'text' },
      { name: 'email', label: 'Email', type: 'text' },
      { name: 'photo', label: 'Portrait Photo', type: 'image' },
    ],
  },
  {
    slug: 'achievements',
    label: 'Achievements & Awards',
    singular: 'Achievement',
    description: 'Academic board results, sports medals & olympiad recognitions',
    fields: [
      { name: 'year', label: 'Academic Year', type: 'text', required: true },
      { name: 'title', label: 'Award Title', type: 'text', required: true },
      { name: 'detail', label: 'Details', type: 'textarea', required: true },
    ],
  },
  {
    slug: 'faqs',
    label: 'FAQs (AEO)',
    singular: 'FAQ',
    description: 'Structured FAQPage JSON-LD answers for parents and search engines',
    fields: [
      { name: 'category', label: 'Category', type: 'text', required: true },
      { name: 'question', label: 'Question', type: 'text', required: true },
      { name: 'answer', label: 'Answer', type: 'textarea', required: true },
    ],
  },
  {
    slug: 'testimonials',
    label: 'Parent Testimonials',
    singular: 'Testimonial',
    description: 'Verified parent community reviews and ratings',
    fields: [
      { name: 'authorName', label: 'Parent Name', type: 'text', required: true },
      { name: 'relation', label: 'Relation / Wing', type: 'text', required: true },
      { name: 'quote', label: 'Quote', type: 'textarea', required: true },
      { name: 'rating', label: 'Rating (1-5)', type: 'number' },
    ],
  },
];
