---
name: fe-css-style
description: Tailwind and CSS styling rules. Use whenever styling or laying out UI.
---

# Frontend: CSS Style
- Tailwind utilities only. No inline `style` and no separate CSS files except `globals.css`.
- Colors come from the tokens in `brand-guideline`, defined once in the Tailwind theme. No raw hex in components.
- Spacing on the 4px scale. No arbitrary values such as `w-[437px]` unless unavoidable.
- Mobile first, then `md:` and `lg:`.
- Flex or grid for layout. Wide tables scroll inside `overflow-x-auto`.
- Put variants (primary, secondary, danger) in the shared component, not at call sites.
- Always keep a visible `focus-visible` ring.
- No gradients, decorative animation or dark mode.