# DAM Constructions — demo website

A hand-built static website for **DAM Constructions**, a fictional building
contractor in Chennai. Plain HTML, CSS, JavaScript and images. No framework,
no build step to run it, no external services, nothing to npm-install. It will
run on any host, and it is ready to drag onto Netlify exactly as it is.

---

## ⚠️ Read this first — it is a demo

Everything that looks like a company record is **invented for this
demonstration**:

* the address, phone numbers, email, GSTIN and registration numbers
* the 480 projects, the 1.92 million sq ft, the 96% on-time figure
* all fourteen project case studies
* all twelve client reviews and the 4.8/214 rating
* the four team members

The photographs are real photographs from free-commercial-licence stock
libraries (Unsplash and Pexels), used to illustrate **types of construction
work**. They are not photographs of the company's own projects, and the people
in them have no connection to a company called DAM Constructions.

Before this goes anywhere near a real business, replace the items in
[Going live: the replacement checklist](#going-live-the-replacement-checklist).
The privacy page already carries a visible notice about this.

---

## 1. Putting it online (Netlify drag-and-drop)

1. Log in to Netlify → **Sites** → **Add new site** → **Deploy manually**.
2. Drag the **`dam-constructions` folder itself** (not the zip file) onto the
   drop zone.

   If you only have the zip: unzip it once, then drag the resulting folder.

3. Netlify uploads ~14 MB and gives you a URL like
   `https://random-name-123.netlify.app` within a few seconds.

The included **`netlify.toml`** automatically applies caching headers,
security headers, extension-less URLs (`/contact` as well as `/contact.html`)
and the styled 404 page. You do not need to configure anything.

### Connecting the enquiry form

1. After the first deploy, open **Site configuration → Forms**.
2. The form is named `enquiry`. Netlify should have detected it on deploy —
   if it has not appeared, click **Forms → Add form → Detect forms**.
3. Set **Form notifications → Add notification → Email notification** to send
   submissions to the office address.
4. Submit a test enquiry from the live site to confirm it arrives.

Without step 3, submissions are still stored in the Netlify dashboard but no
email is sent. The form already includes a hidden honeypot field for spam
filtering, so you do not need a captcha.

### Adding your own domain

**Domain management → Add a domain**, point the DNS at Netlify, then edit the
`domain` value in `build.py` (or search-and-replace
`https://www.damconstructions.in` across the HTML files) so the canonical,
Open Graph and sitemap URLs use the real domain.

---

## 2. How to change the text

Every page is plain HTML. Open the file in any text editor — VS Code,
Notepad++, even TextEdit — find the words, change them, save, re-upload.

| Page | File | What is on it |
|---|---|---|
| Home | `index.html` | Hero, four differentiators, services, process, six projects, team strip, review strip, clients, six FAQs, service areas, closing CTA |
| About | `about.html` | Company story, numbers, principles, team of four, safety, handover pack |
| Services | `services.html` | Six services in detail, "four things we will not do", getting started |
| Projects | `projects.html` | All 14 projects with filters, before/after slider |
| Reviews | `reviews.html` | Rating breakdown, 12 full reviews, review policy |
| FAQ | `faq.html` | 12 questions in an accordion |
| Contact | `contact.html` | Enquiry form, office details, map, next steps |
| Privacy | `privacy.html` | Privacy note, website terms, demo disclaimer |
| Thank you | `thank-you.html` | Shown after a form submission |
| Not found | `404.html` | Styled 404 |

**Phone, email and address** appear in four places: the top bar, the footer and
the contact card on `contact.html`, and inside the structured data in the
`<head>`. Search each file for the old value and replace every occurrence.

---

## 3. How to swap the photographs

Every photo is a **named slot**. To change one, drop a replacement into
`assets/img/` using the **same filename** — the page picks it up with no code
change at all.

Photographs are labelled by *purpose*, not by subject, so `proj-07.jpg` is
"the seventh project card" wherever it appears.

### Hero and banner images — full width, use landscape 3:2

| File | Where it appears | Size |
|---|---|---|
| `hero-home.jpg` | Home page hero (the first thing anyone sees) | 1800×1200 |
| `page-about.jpg` | About page banner | 1800×1200 |
| `page-services.jpg` | Services page banner | 1800×1202 |
| `page-projects.jpg` | Projects page banner | 1800×1350 |
| `page-contact.jpg` | Contact page banner | 1800×1200 |
| `page-privacy.jpg` | Privacy page banner | 1800×1013 |

### Service cards and images

| File | Service | Suggested crop |
|---|---|---|
| `svc-residential.jpg` | Residential construction | 4:5 portrait |
| `svc-commercial.jpg` | Commercial & office builds | 3:2 landscape |
| `svc-interiors.jpg` | Interior fit-outs & joinery | 3:2 landscape |
| `svc-renovation.jpg` | Renovation & retrofit | 4:3 landscape |
| `svc-infrastructure.jpg` | Infrastructure & civil works | 4:3 landscape |
| `svc-design.jpg` | Design-build & turnkey | 3:2 landscape |

### Project cards

`proj-01.jpg` through `proj-14.jpg` — one per project, in the order the
projects appear on `projects.html`. Landscape (3:2) and portrait crops both
work; the card crops to 4:3 automatically. To change which image belongs to
which project, edit the `img` value in the `PROJECTS` list in `site/config.py`
and rebuild, or simply replace the file of that name.

### About page images

| File | Where it appears | Suggested crop |
|---|---|---|
| `about-crew.jpg` | Home page "who builds it" split | 3:2 landscape |
| `about-engineers.jpg` | Home page process section | 3:2 landscape |
| `about-lead.jpg` | About page founder portrait | 2:3 portrait |
| `about-safety.jpg` | About page safety section | 4:3 landscape |

### Before / after slider

| File | Purpose |
|---|---|
| `before-reno.jpg` | The "before" frame — use a photo taken from a similar angle |
| `after-reno.jpg` | The "after" frame — same angle is what sells the comparison |

### Other

| File | Purpose |
|---|---|
| `og-cover.jpg` | 1200×630 social share card, generated at build time from the hero |
| `logo-dam.png` | 512×512 logo used by search engines |
| `../apple-touch-icon.png` | 180×180 iOS home screen icon |
| `../favicon.svg` | Browser tab icon (editable text file) |

### About the `-960` and `-640` files

Every large image also exists as `name-960.jpg` / `name-960.webp` and
`name-640.jpg` / `name-640.webp`. These are the mobile versions, chosen
automatically by the browser. **When you replace a master image you must also
replace its smaller versions**, or phones will show the old photograph.

The easy way (needs Python and Pillow, one command):

```bash
cd /path/to/dam-constructions
python3 - <<'EOF'
from PIL import Image
import glob, os
for f in glob.glob("assets/img/*.jpg"):
    if "-960" in f or "-640" in f or f.endswith("og-cover.jpg"):
        continue
    name = f[:-4]
    im = Image.open(f)
    for w in (960, 640):
        if im.width <= w:
            continue
        sm = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
        sm.save(f"{name}-{w}.jpg", "JPEG", quality=80, optimize=True, progressive=True)
        sm.save(f"{name}-{w}.webp", "WEBP", quality=78, method=6)
print("done")
EOF
```

**Always use your own photographs of your own completed work** when this goes
live. Stock imagery of generic construction sites is fine for a demo, but it
undermines trust on a real contractor's site, and photographs of your actual
projects are the single strongest thing a builder can show.

---

## 4. Changing colours, fonts and spacing

Open `assets/css/site.css`. The first block is the design token set — change a
value there and it updates everywhere.

```css
:root{
  --ink:#0E1116;        /* near-black, used for headers and the footer */
  --safety:#C2410C;     /* the safety orange, at AA contrast with white text */
  --safety-hi:#EA580C;  /* the brighter orange, used on dark backgrounds only */
  --paper:#F8FAFC;      /* section background */
  --card:#FFFFFF;       /* card background */
  --container:1240px;   /* page width */
  --r-md:5px;           /* corner radius on buttons, cards, inputs */
}
```

If you change `--safety`, check that white text on it still passes WCAG AA
(4.5:1). The original safety orange `#EA580C` does not, which is why the
button colour is the slightly darker `#C2410C`.

**Fonts** are self-hosted in `assets/fonts/` as woff2 subsets — Inter (body and
headings), JetBrains Mono (small labels and figures) and Playfair Display
italic (review pull quotes). No Google Fonts request is made at runtime, so the
site works offline and loads faster. To change a font, drop the new woff2 files
in, update the `@font-face` blocks at the top of the CSS, and update the three
`feat:`-style preloads in each HTML `<head>`.

**Spacing** uses a fixed scale — `--sp-1` (4px) through `--sp-9` (96px).
Section padding is controlled by `--sp-9` and the `clamp()` values on
`.section`.

---

## 5. What is already handled

**Search engines (SEO)**

* Unique title and meta description on all ten pages, all within recommended
  length; one `<h1>` per page; logical heading order.
* Canonical URLs, Open Graph and Twitter card tags with a generated 1200×630
  share image.
* Structured data (schema.org JSON-LD): `GeneralContractor` with address, geo
  coordinates, opening hours, service catalogue and all reviews; plus
  `WebSite`, `BreadcrumbList` on every page, `FAQPage` on the FAQ page and
  `ItemList` for services and projects.
* `sitemap.xml` and `robots.txt` (the thank-you page is excluded from both).
* Semantic landmarks: `<header>`, `<nav>`, `<main id="main">`, `<footer>`,
  `<article>`, `<blockquote>`, `<time>`.

**Accessibility**

* Visible focus ring on every interactive element, never removed.
* Skip-to-content link as the first tab stop.
* Mobile menu traps focus, closes on Escape, and restores focus to the button.
* Form: real `<label>` for every field, inline errors tied to their inputs via
  `aria-describedby`, and a focusable error summary with links into the fields.
* Colour contrast meets WCAG AA; `prefers-reduced-motion` disables all
  animation and shows the final state immediately.
* WCAG-friendly alternatives: the before/after slider has a real
  `<input type="range">`, reviews use `<blockquote>`, ratings carry text labels.

**Performance**

* Self-hosted woff2 font subsets — no third-party requests at all.
* Every photo served as WebP with a JPEG fallback via `<picture>`, sized to the
  viewport with `srcset`. Home page is around 500 KB of the critical path.
* Hero image preloaded per breakpoint; everything below the fold lazy-loads.
* One CSS file and one JS file, both minified, no dependencies.
* Animations use `transform` and `opacity` only, so nothing triggers layout.

**Print** — a dedicated print stylesheet strips the navigation, reveals all
content and prints the phone number and address.

---

## 6. Going live: the replacement checklist

- [ ] Replace the address, phone numbers, email and GSTIN (four locations each,
      plus the structured data in every `<head>`)
- [ ] Replace `og-cover.jpg` with a graphic carrying the real company name
- [ ] Replace the 480 / 1.92M / 96% figures with real ones
- [ ] Replace all 14 project case studies with real projects — including the
      "complications" sections, which are what make the page credible
- [ ] Replace all 12 reviews with real, permissioned reviews (keep the
      four-star and three-star ones — removing them makes the page less
      believable, not more)
- [ ] Replace the team names and the founder's story
- [ ] Replace every photograph with your own work
- [ ] Set the real domain in `robots.txt`, `sitemap.xml` and all canonical tags
- [ ] Connect the Netlify form to the office inbox
- [ ] Remove or reword the demo notice on `privacy.html` and the "Demo
      website" line in the footer of every page
- [ ] Register the site with Google Search Console and submit `sitemap.xml`
- [ ] Create a Google Business Profile with the same address and hours as the
      structured data

---

## 7. Rebuilding from source (optional)

You do not need this to edit the site — the HTML is the deliverable. But if you
would rather edit content in one place and regenerate all ten pages, the
generator is in the companion `dam-build` folder:

```
dam-build/
  site/config.py     ← all text, services, projects, reviews and FAQs live here
  site/layout.py     ← head, SEO tags, header, footer, inline SVG icons
  site/blocks.py     ← reusable sections (cards, stats, accordion, CTA bands)
  site/pages_a.py    ← home, about, services
  site/pages_b.py    ← projects, reviews, faq, contact, privacy, 404, thank-you
  src/site.css       ← the stylesheet, with the token block at the top
  src/site.js        ← nav, scroll animations, counters, filters, form validation
  build.py           ← renders everything into ../dam-constructions/
  verify.py          ← static QA: links, images, alt text, JSON-LD, heading order
```

```bash
cd dam-build
python3 build.py     # regenerates the whole site
python3 verify.py    # should print "PROBLEMS: 0"
```

Editing `config.py` is much faster than editing ten HTML files, and `verify.py`
catches broken links and missing images before you deploy.

---

## 8. Browser support and known limits

* Chrome, Edge, Firefox and Safari, current and previous two versions; iOS
  Safari 14+ and Chrome Android.
* Internet Explorer is not supported (it cannot render the grid layout or the
  `<picture>` element) and the site degrades to unstyled content there.
* With JavaScript disabled everything is readable and every link works. The
  counters, filters, accordion animation and before/after slider are
  enhancements, not requirements — except the filters, which simply show all
  projects.
* The Google Map on `contact.html` is the only third-party request on the site.
  It is lazy-loaded, so no request is made until the visitor scrolls to it. If
  you would rather make no third-party requests at all, replace the `<iframe>`
  with a static image of the location.

---

## 9. Licence

The site code, copy and layout are yours to use and modify for this project.
Photographs are used under the free commercial licences of Unsplash and Pexels
(no attribution required, though it is good practice). Fonts are SIL Open Font
Licensed and are redistributed here in subset form.
