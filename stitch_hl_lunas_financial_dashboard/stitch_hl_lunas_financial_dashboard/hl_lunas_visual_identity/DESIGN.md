---
name: HL Lunas Visual Identity
colors:
  surface: '#fdf8f8'
  surface-dim: '#ddd9d8'
  surface-bright: '#fdf8f8'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f3f2'
  surface-container: '#f1edec'
  surface-container-high: '#ebe7e6'
  surface-container-highest: '#e5e2e1'
  on-surface: '#1c1b1b'
  on-surface-variant: '#444748'
  inverse-surface: '#313030'
  inverse-on-surface: '#f4f0ef'
  outline: '#747878'
  outline-variant: '#c4c7c7'
  surface-tint: '#5f5e5e'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#1c1b1b'
  on-primary-container: '#858383'
  inverse-primary: '#c8c6c5'
  secondary: '#006c49'
  on-secondary: '#ffffff'
  secondary-container: '#6cf8bb'
  on-secondary-container: '#00714d'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#2a1700'
  on-tertiary-container: '#b87500'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e5e2e1'
  primary-fixed-dim: '#c8c6c5'
  on-primary-fixed: '#1c1b1b'
  on-primary-fixed-variant: '#474646'
  secondary-fixed: '#6ffbbe'
  secondary-fixed-dim: '#4edea3'
  on-secondary-fixed: '#002113'
  on-secondary-fixed-variant: '#005236'
  tertiary-fixed: '#ffddb8'
  tertiary-fixed-dim: '#ffb95f'
  on-tertiary-fixed: '#2a1700'
  on-tertiary-fixed-variant: '#653e00'
  background: '#fdf8f8'
  on-background: '#1c1b1b'
  surface-variant: '#e5e2e1'
typography:
  display-lg:
    fontFamily: Geist
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Geist
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Geist
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  body-base:
    fontFamily: Geist
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-sm:
    fontFamily: Geist
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  data-lg:
    fontFamily: JetBrains Mono
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  data-md:
    fontFamily: JetBrains Mono
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  data-sm:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-caps:
    fontFamily: Geist
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base-unit: 4px
  container-max: 1280px
  gutter: 24px
  margin-mobile: 16px
  margin-desktop: 40px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 32px
---

## Brand & Style
The design system is engineered for high-precision financial management, blending the utilitarian clarity of developer tools with the refined aesthetic of premium fintech. The brand personality is authoritative yet approachable, prioritizing immediate legibility of debt and payment statuses. 

The visual style is **High-Contrast Minimalism**. It utilizes heavy whitespace, razor-sharp typography, and a "precision-first" layout. Drawing inspiration from modern component libraries like shadcn/ui, the system employs subtle borders and extremely soft shadows to create a sense of organized depth without visual clutter. The emotional response should be one of control, transparency, and professional reliability.

## Colors
The palette is functional and semantic. 
- **Core Neutrals:** #FAFAFA provides a clean, paper-like foundation, while #111111 ensures maximum contrast for primary text and structural elements.
- **Semantic Statuses:** Emerald (#10B981) represents "Lunas" (Paid), Amber (#F59E0B) indicates "Piutang" (Owed), and Indigo (#6366F1) is reserved for bonus structures or secondary highlights.
- **Support Tones:** Use a mid-grey (#6B7280) for secondary metadata and a light grey (#E5E7EB) for UI borders. Surfaces should remain white (#FFFFFF) against the off-white background to create subtle layered depth.

## Typography
This design system employs a dual-font strategy to separate interface navigation from financial data.
- **Interface (Geist):** Used for all headings, labels, and instructional text. It offers a contemporary, technical feel with exceptional clarity.
- **Financial Data (JetBrains Mono):** **Strictly** use this for all currency values (IDR), percentages, and dates. The monospaced nature ensures that decimal points and digits align perfectly in tables and lists, preventing "shimmer" when numbers update.
- **Scale:** On mobile devices, `display-lg` should downscale to 32px to maintain viewport integrity.

## Layout & Spacing
The layout follows a **Fixed-Fluid Hybrid** model. Content is contained within a 1280px max-width wrapper on desktop, centered with generous 40px outer margins. Inside the container, a 12-column grid is used for dashboard widgets, while data tables utilize a flexible fluid layout to maximize horizontal scan-room.

- **Rhythm:** An 8px linear scale (4px, 8px, 16px, 24px, 32px, 48px, 64px) governs all padding and margins.
- **Mobile:** Elements reflow to a single column. Horizontal margins compress to 16px. Internal card padding reduces from 24px to 16px to conserve screen real estate.

## Elevation & Depth
Depth is communicated through **Low-Contrast Outlines** and **Ambient Shadows**. This design system avoids heavy shadows to maintain its minimalist aesthetic.
- **Tier 1 (Flat):** The background (#FAFAFA).
- **Tier 2 (Raised):** White surfaces (#FFFFFF) with a 1px solid border (#E5E7EB).
- **Tier 3 (Overlay):** Used for dropdowns and modals. Features a 1px border and a soft, highly diffused shadow: `0 10px 15px -3px rgba(0, 0, 0, 0.05)`.
- **Interactivity:** Elements should feel tactile through subtle hover states, such as a shift in border color from #E5E7EB to #D1D5DB.

## Shapes
The design system uses a **Soft** shape language. This provides a professional, geometric look that isn't as severe as sharp corners but remains more serious than "pill-shaped" consumer apps.
- **Standard (0.25rem):** Used for input fields, checkboxes, and small buttons.
- **Large (0.5rem):** Used for dashboard cards and primary containers.
- **Extra Large (0.75rem):** Reserved for major modal containers or large empty-state illustrations.

## Components
- **Buttons:** Primary buttons are solid #111111 with white text. Secondary buttons use a white background with a 1px border. "Lunas" actions can use a subtle emerald ghost-style button (emerald text, no background until hover).
- **Financial Tables:** Use `data-md` (JetBrains Mono) for all row values. Headers should be `label-caps` (Geist) in mid-grey. Use zebra-striping with #F9FAFB or simple 1px dividers.
- **Status Chips:** Small, low-saturation backgrounds with high-saturation text. For example, a "Lunas" chip has a light mint background and #10B981 text.
- **Input Fields:** 1px #E5E7EB border, Geist for text, 0.25rem corner radius. Focus state uses a 1px #111111 border—no heavy glow.
- **Dashboard Cards:** White background, 1px border, 0.5rem radius. Use `stack-md` (16px) for internal padding. Include a "Data Header" area using `label-caps` for the metric title.
- **Currency Display:** Always prefix with "IDR" in the same Monospace font to ensure alignment.