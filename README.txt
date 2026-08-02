PONOP — Cloudflare Pages project
==================================

WHAT THIS IS
------------
A static, production-ready rebuild of the approved Ponop mockup
(Ponop_-_Website_Design_-_Landing_Page.png), using the approved logo
(Ponop_-_Logo_-_Branding_Square.png). Pure HTML5 / CSS3 / vanilla
JavaScript. No frameworks, no build step.


DEPLOY TO CLOUDFLARE PAGES
---------------------------
1. Go to the Cloudflare dashboard -> Workers & Pages -> Create -> Pages
   -> Upload assets.
2. Drag and drop the ENTIRE contents of this folder (not the folder
   itself — its contents: index.html, style.css, script.js, images/,
   etc.) into the upload area.
3. Deploy. No build command and no output directory setting are
   needed — this is already static output.
4. Once deployed, attach your custom domain (ponop.io) under the
   project's "Custom domains" tab.

This project also works with the Cloudflare "Wrangler" CLI:
   npx wrangler pages deploy . --project-name=ponop


FILES
-----
index.html              Home page (hero, wordmark, pillars, footer)
privacy.html             Privacy policy page
404.html                 Not-found page
style.css                All styling (single stylesheet, no build step)
script.js                Footer year, scroll-reveal, reduced-motion handling
robots.txt                Crawler rules + sitemap reference
sitemap.xml               XML sitemap (index + privacy)
manifest.webmanifest       Web app manifest (name, icons, theme colors)
favicon.ico                Multi-size favicon (16/32/48px)
images/p-mark.png          The "P" mark, cut from the approved logo file
                            with the background removed, used at both
                            small size (header) and large size (wordmark)
images/icon-16.png          Favicon-family PNGs, generated from the
images/icon-32.png          approved logo (rounded-square treatment)
images/icon-48.png
images/icon-192.png
images/icon-512.png
images/apple-touch-icon.png
images/og-image.jpg        Social share preview image, cropped from the
                            approved mockup itself (hero section)


WHAT WAS BUILT FROM THE MOCKUP
-------------------------------
Every visible element in the approved mockup is implemented:
- Small "P" logo mark, top-left, no navigation (as shown)
- Large wordmark "Ponop" (purple P + white "onop")
- Two-line headline "Search less. / Build more." with the gradient
  treatment on "Search"
- Supporting sentence below the headline
- Glowing purple wave graphic behind the headline (built as an
  inline, GPU-cheap SVG + CSS radial glow — no image download needed)
- "Coming Soon" pill button with rocket icon and gradient + glow
  (implemented as a status badge, not a dead link — see note below)
- Three feature cards: Discover / Evaluate / Build, each with icon,
  title, purple divider and description, exactly as captioned in the
  mockup
- Footer: LinkedIn, Privacy Policy, hello@ponop.io, copyright line

Colors used are exactly the ones specified: #0B0B10, #111827,
#9B5CFF, #6F3DFF, #FFFFFF.


NOTES / THINGS TO CONFIRM ON YOUR SIDE
----------------------------------------
1. "Coming Soon" element: the mockup shows this as a static pill
   with no visible destination. It's implemented as a styled status
   badge (identical appearance to the mockup) rather than a link to
   nowhere, so nothing on the page is a dead/fake button. If you'd
   like it to open a mailto link, scroll to a waitlist form, or link
   out somewhere specific, that's a one-line change in index.html
   (the element with class "badge-btn").

2. LinkedIn URL: set to https://www.linkedin.com/company/ponop/ as a
   best guess from the brand name. Please confirm/correct this in
   index.html and privacy.html if your real LinkedIn page URL is
   different (search for "linkedin.com/company/ponop").

3. Typeface: the mockup's headline/wordmark font is a bold, rounded
   geometric sans that most closely matches "Baloo 2" (Google Fonts,
   loaded via CDN in index.html). Body/UI text uses "Inter". If you
   have the exact original font files, drop them into a /fonts
   folder and swap the @font-face / Google Fonts <link> in the
   <head> of each HTML file — the CSS custom properties
   --font-display and --font-body (top of style.css) are the only
   places the font family is referenced.

4. Privacy Policy content is real, original copy written for Ponop
   (not a placeholder) but has not been reviewed by a lawyer —
   please review before relying on it for compliance purposes.

5. Domain in canonical/OG tags is set to https://ponop.io — update
   if the production domain differs.


ACCESSIBILITY & PERFORMANCE
-----------------------------
- Semantic landmarks (header/main/footer), one <h1> per page, visible
  focus states, skip-to-content link.
- prefers-reduced-motion is respected (all entrance animation is
  disabled for users who request it).
- No external JS dependencies; only Google Fonts is loaded from a
  CDN. Everything else (icons, glow effects, logo mark) is inline
  SVG/CSS or a locally hosted image — no render-blocking assets
  beyond the font request.
