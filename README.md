# SEYOFI concept redesign: Masar Al-Ebtecar (masaralebtecar.sa)

Live preview: **https://seyofi.github.io/seyofi-masar-ebtecar/**

> **Notice.** This is a **conceptual redesign** prepared by SEYOFI for an existing website, to show a possible look only. It is **not approved by the company** and is not their official site. All texts, photographs, logos and contact details are taken from the client's own site (https://www.masaralebtecar.sa/) exactly as they are; only the visual design changed. **No AI-generated images are used.** The page is marked `noindex`.

## What was kept, what changed

| Kept (from the client's site) | Changed (design only) |
|---|---|
| Every text of the six pages (الرئيسية، من نحن، خدماتنا، أعمالنا، المشاريع، مؤهلون لدى), word for word | Layout: one scrolling page instead of six, same sections and same order |
| The client's logo, hero banner, project photos, logo walls (as images), QR code, building photo | Black and yellow taken from the client's logo, Zain typeface, glass panels, tilt-on-hover cards |
| Address, phone, e-mail, WhatsApp, X, Instagram, TikTok links, map location, QR link | A live WebGL night city (towers edged in the client's yellow) that the camera flies through as you scroll |

Left out because they are Google Sites chrome, not content: the search box, "Google Sites / Report abuse" footer, the site-name sidebar.
The "المزيد" button on the engineering services block leads to a sub-page on the original site whose only content is its own title, so here it points to that same block.
The Google map loads only when the pin button is pressed (no request to Google before that).

Text check: a script compared every text fragment of the original pages (72 unique fragments) with this page; all are present. The only added text is the two notices, the credit line and the contact box below.

**Contact box (added by SEYOFI, not on the original site).** A "تواصل معنا" form at the bottom: name, phone, message. It only builds a ready message and opens WhatsApp (to the number already published on the client's site) or the visitor's mail program (to the published e-mail). Nothing is sent or stored by the page, there is no server and no tracking; the visitor reviews and sends the message themselves.

## Quality

Plain HTML, CSS and JavaScript: no build step, no libraries, no analytics, no external requests on load. Keyboard operable with visible focus, skip link, `prefers-reduced-motion` respected (the 3D scene draws one still frame and nothing animates), no-WebGL fallback (CSS grid), mobile menu, responsive from 360 px, render scale adapts to slow GPUs.

## Files

`index.html`, `css/style.css`, `js/scene.js` (WebGL, one fragment shader), `js/app.js`, `img/` (the client's images, resized to WebP), `fonts/` (Zain, SIL OFL 1.1).
`tools/build-images.cjs` resizes the originals (kept locally in `photos-in/`, not committed). `tools/serve.mjs` is a tiny local server: `node tools/serve.mjs`.

## ملخص بالعربية

هذه إعادة تصميم **تصورية** أعدّتها SEYOFI لموقع شركة مسار الابتكار القائم، لعرض شكل مقترح فقط، ولم تعتمدها الشركة. النصوص والصور والشعارات وبيانات التواصل مأخوذة من موقع العميل كما هي، والتغيير اقتصر على التصميم. لم تُستخدم صور مولّدة بالذكاء الاصطناعي، والصفحة غير مفهرسة.

© 2026 Seyofi Intelligent Core. See `LICENSE`.
