# Olivemount Global School — Brand Strategy & Design System

## 1. Logo Audit & Lockup Rules
Audited from the official migrated master asset: `public/media/migrated/olivemountschool_com/images/Olivemount-Logo-1024x379_b54718f9.png` (`1024 × 379`, `2.70 : 1` horizontal lockup).

- **Emblem (Concentric Globe Ripple):** Five outer concentric C-rings in **Royal Navy (`#1B3687` / `#0D326D`)** transitioning inward to **Vibrant Sky Cyan (`#0284C7` / `#0095DA`)** inner globe waves — symbolizing the **5-C Philosophy** (*Communication, Confidence, Creativity, Competency, Character*) radiating out to form Global Citizens.
- **Wordmark:** Bold italic geometric sans `OLIVEMOUNT` in Royal Navy (`#1B3687`), paired with wide-tracked `S C H O O L` in Charcoal Slate (`#334155`).
- **Strict Rendering Rules:**
  1. **Never compress into a 1:1 square container.** Always render at intrinsic `2.7:1` aspect ratio (`h-10` to `h-12`, `w-auto`, `object-contain`).
  2. **No duplicate adjacent title text.** Because the horizontal lockup already reads `OLIVEMOUNT SCHOOL`, never repeat the full school name directly beside the logo in the header.
  3. **Dark Surfaces:** On `#0D326D` Navy backgrounds (e.g., Portal Sidebar and Site Footer), place the logo inside a crisp white rounded container (`bg-white rounded-xl px-3.5 py-2 shadow-sm`) to preserve contrast on the navy wordmark.

---

## 2. Official Brand Color Palette

| Token | Hex | Role & Usage |
| :--- | :--- | :--- |
| **Brand Navy (Primary)** | `#0D326D` | Primary headers, portal sidebar, primary buttons, headings, trust badges |
| **Deep Midnight Navy** | `#082046` | High-contrast dark sections (Facilities showcase, Footer base, Hero gradient overlay) |
| **Interactive Royal Blue** | `#14438E` | Hover state for primary navy buttons and interactive cards |
| **Globe Sky Cyan (Secondary)** | `#0284C7` | Derived from inner logo waves; used for eyebrow accents, location tags, subtle highlights |
| **Action Orange (Conversion CTA)** | `#F97316` | High-visibility conversion CTAs (`Enquire Now`, `+ Add Banner`, active sidebar pill, carousel indicators), hover `#EA580C` |
| **Ice Blue Tint** | `#EEF4FB` | Soft brand surface tint for hero gradients, testimonial callouts, and stat badges |
| **Warm Apricot Tint** | `#FFF7ED` | Soft warm accent surface for CTA strips and award icon badges |
| **Clean Slate Canvas** | `#F8FAFC` | Default page background for breathing room and visual clarity |
| **Ink & Muted Slate** | `#0F172A` / `#475569` | High-legibility body copy (WCAG AA/AAA compliant) |

> **Deprecated Legacy Colors Removed:** All legacy forest-green (`#133A2E`, `#0B241C`) and muted gold (`#C58B2B`) tokens have been purged across 100% of public pages, forms, and portals.

---

## 3. Typography & Spatial Hierarchy
- **Display Headings (`--font-serif` / `.font-display`):** *Fraunces / Georgia* — authoritative institutional warmth for H1/H2 titles (`tracking-tight`, `#0D326D`).
- **UI & Body (`--font-sans`):** *Plus Jakarta Sans / Segoe UI* — clean geometric legibility across forms, DataTables, CRM cards, and mobile views.
- **Anti-Clutter Header Architecture:**
  - Top bar limited to 1 concise announcement pill + CBSE Affiliation & primary phone.
  - Primary navbar limited to **5 top-level destinations** (`About`, `Academics`, `Admissions`, `Campus Life`, `Contact`) with generous pill padding (`px-3.5 py-2`) and **2 primary pill CTAs** (`Enquire Now` in `#F97316` + `Portals` in `#0D326D`).

---

## 4. Motion & Micro-Interaction Guidelines (Framer Motion)
- **Scroll Section Reveals (`RevealSection`):** Gentle `24px` upward reveal (`duration: 0.5s`, custom cubic-bezier `[0.22, 1, 0.36, 1]`, `once: true`) so pages feel alive without layout shift.
- **Staggered Grids (`StaggerGrid` + `StaggerCard`):** `70ms` stagger across 5-C cards, Academic Stages, Facilities, Achievements, and Faculty cards, paired with `-4px` hover lift.
- **Tactile CTA Micro-Interactions:** `scale: 1.03` on hover and `scale: 0.97` on tap for primary header and hero conversion buttons.
