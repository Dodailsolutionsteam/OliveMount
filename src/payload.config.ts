import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { buildConfig } from 'payload';
import { pushDevSchema } from '@payloadcms/drizzle';
import { sqliteAdapter } from '@payloadcms/db-sqlite';
import { lexicalEditor } from '@payloadcms/richtext-lexical';
import { ADMIN_MODULE_DEFS } from './lib/cms/admin-modules';

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export default buildConfig({
  routes: {
    admin: '/payload-admin',
    api: '/api/payload-cms',
  },
  admin: {
    user: 'users',
    meta: {
      titleSuffix: '— Olivemount Payload CMS',
    },
  },
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || 'olivemount-payload-secret-2026-attapur',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: sqliteAdapter({
    client: {
      url:
        process.env.DATABASE_URI ||
        (process.env.VERCEL ? 'file:/tmp/payload.db' : 'file:./data/payload.db'),
    },
  }),
  onInit: async (payload) => {
    try {
      const dbAny = payload.db as unknown as {
        client?: { execute: (sql: string) => Promise<{ rows: unknown[] }> };
      };
      if (dbAny.client) {
        const res = await dbAny.client.execute(
          "SELECT name FROM sqlite_master WHERE type='table' AND name='users';"
        );
        if (!res.rows || res.rows.length === 0) {
          await pushDevSchema(payload.db as never);
        }
      }
    } catch (err) {
      payload.logger.error({ err, msg: 'Failed to initialize SQLite schema' });
    }
  },
  sharp,
  collections: [
    {
      slug: 'users',
      auth: true,
      admin: {
        useAsTitle: 'email',
        group: 'System',
      },
      fields: [
        { name: 'fullName', type: 'text', required: true, defaultValue: 'Olivemount Admin' },
        {
          name: 'role',
          type: 'select',
          defaultValue: 'super_admin',
          options: [
            { label: 'Super Admin', value: 'super_admin' },
            { label: 'School Admin', value: 'school_admin' },
            { label: 'Content Editor', value: 'content_editor' },
          ],
        },
      ],
    },
    {
      slug: 'media',
      upload: {
        staticDir: path.resolve(dirname, '../public/media/payload'),
        imageSizes: [
          { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
          { name: 'card', width: 768, height: 512, position: 'centre' },
          { name: 'hero', width: 1600, height: 900, position: 'centre' },
        ],
        adminThumbnail: 'thumbnail',
        mimeTypes: ['image/*', 'application/pdf'],
      },
      admin: {
        group: 'Website & Media',
      },
      fields: [
        { name: 'alt', type: 'text', required: true },
        { name: 'caption', type: 'text' },
      ],
    },
    {
      slug: 'pages',
      admin: {
        useAsTitle: 'title',
        group: 'Website & Media',
        defaultColumns: ['title', 'slug', 'status', 'updatedAt'],
      },
      versions: {
        drafts: true,
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'metaDescription', type: 'textarea' },
        {
          name: 'layout',
          type: 'blocks',
          blocks: [
            {
              slug: 'heroBlock',
              labels: { singular: 'Hero Section', plural: 'Hero Sections' },
              fields: [
                { name: 'badge', type: 'text' },
                { name: 'heading', type: 'text', required: true },
                { name: 'subheading', type: 'textarea' },
                { name: 'backgroundImage', type: 'upload', relationTo: 'media' },
                { name: 'ctaLabel', type: 'text' },
                { name: 'ctaHref', type: 'text' },
              ],
            },
            {
              slug: 'richContentBlock',
              labels: { singular: 'Rich Text Section', plural: 'Rich Text Sections' },
              fields: [
                { name: 'heading', type: 'text' },
                { name: 'body', type: 'richText', required: true },
              ],
            },
            {
              slug: 'cardsGridBlock',
              labels: { singular: 'Cards / Highlights Grid', plural: 'Cards Grids' },
              fields: [
                { name: 'heading', type: 'text', required: true },
                {
                  name: 'cards',
                  type: 'array',
                  fields: [
                    { name: 'title', type: 'text', required: true },
                    { name: 'description', type: 'textarea' },
                    { name: 'image', type: 'upload', relationTo: 'media' },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      slug: 'blogs',
      admin: {
        useAsTitle: 'title',
        group: 'Website & Media',
      },
      versions: {
        drafts: true,
      },
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'slug', type: 'text', required: true, unique: true },
        { name: 'category', type: 'text', defaultValue: 'School News' },
        { name: 'excerpt', type: 'textarea' },
        { name: 'coverImage', type: 'upload', relationTo: 'media' },
        { name: 'content', type: 'richText', required: true },
        { name: 'publishedAt', type: 'date' },
      ],
    },
    {
      slug: 'school-modules',
      admin: {
        useAsTitle: 'title',
        group: 'All 37 School Modules',
        defaultColumns: ['title', 'moduleType', 'sortOrder', 'status'],
      },
      versions: {
        drafts: true,
      },
      fields: [
        {
          name: 'moduleType',
          type: 'select',
          required: true,
          options: ADMIN_MODULE_DEFS.map((m) => ({ label: m.label, value: m.slug })),
        },
        { name: 'title', type: 'text', required: true },
        { name: 'subtitle', type: 'text' },
        { name: 'category', type: 'text' },
        { name: 'year', type: 'text' },
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'externalImageUrl', type: 'text' },
        { name: 'linkUrl', type: 'text' },
        { name: 'sortOrder', type: 'number', defaultValue: 1 },
        {
          name: 'status',
          type: 'select',
          defaultValue: 'Active',
          options: [
            { label: 'Active', value: 'Active' },
            { label: 'InActive', value: 'InActive' },
          ],
        },
        { name: 'details', type: 'richText' },
      ],
    },
  ],
  globals: [
    {
      slug: 'site-settings',
      admin: {
        group: 'System',
      },
      fields: [
        { name: 'schoolName', type: 'text', defaultValue: 'Olivemount Global School' },
        { name: 'affiliationNo', type: 'text', defaultValue: '3630314' },
        { name: 'schoolCode', type: 'text', defaultValue: '57838' },
        { name: 'primaryPhone', type: 'text', defaultValue: '+91 97778 57778' },
        { name: 'email', type: 'email', defaultValue: 'info@olivemountglobalschool.com' },
        { name: 'announcementText', type: 'text' },
      ],
    },
  ],
});
