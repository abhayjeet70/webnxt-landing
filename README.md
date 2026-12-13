# Webnxt grand opening

Frontend restored from 7aa1aa8. Run npm ci and npm run dev. Use npm run build for production and node verify.mjs with Chrome installed for responsive and fallback checks.

Package data and WhatsApp enquiries live in main.jsx. The studio and project reel use World.jsx and world.js with local image fallbacks. The percentage sculpture uses art.js. Portfolio projects are listed by category in data.js, with their images in public/work/<category>.

## Animated headings and studio

Run `npm ci` and `npm run dev` with Node 22.12 or newer. Use `npm run typecheck` for the TypeScript components and `npm run build` for production.

Shared React components live in `components/ui`, the destination configured for the shadcn CLI in `components.json`. The Vite and TypeScript aliases resolve `@/` to the repository root. The project already includes TypeScript and the Tailwind Vite plugin. Tailwind utilities are scoped to component sources in `ui.css` and the existing page styles remain in `style.css` and `launch.css`.

Use `Draw` for stroke-and-fill section headings and `InnerTitle` for slide-up card titles. Both are exported from `@/components/ui/draw`. Use the hero prop only for the opening sequence. Reduced motion and print use normal text. The studio camera in `world.js` follows the scrolling grid on desktop and the visible room on narrow screens.
