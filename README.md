# Lumos Clinics landing page

A single campaign page for Lumos Dental & Aesthetic Clinic: the clinic in one scroll, with
the booking form at the top and a call to action at the end. It is a separate project from
the main website (`D:\Lumos-Clinics`) and shares its theme, sections and content source.

## How it works

- **Content** comes from the same WordPress document as the main website
  (`/wp-json/lumos/v1/content`). Edit text, photos, doctors, offers or FAQs in WordPress and
  both sites update. There is no local copy of the content.
- **Links** to treatments, doctors, the privacy policy and terms open on the main website
  (`MAIN_SITE_URL`). The landing page itself has one page, `/`.
- **The booking form** is the main website's form: same fields, validation, limits and
  Brevo emails (`app/api/consultation/route.ts`). It appears in the hero and as the dialog
  opened by every "Book a consultation" button.
- **Search engines**: the page is marked `noindex` so it does not compete with the main
  website. Remove `robots` in `app/layout.tsx` if it should be indexed.

## Run it

1. Copy `.env.example` to `.env.local` and fill in the values. The form only sends once the
   four Brevo values are set (use the main website's).
2. Start WordPress, then:

```bash
npm run dev     # http://localhost:3003
npm run build   # production build
npm run lint
node --experimental-strip-types --test tests/consultation.mjs   # form tests
```

`SITE_URL` must match the address the page is opened at, or the form refuses the request.

## Where things are

| Path | What it holds |
| --- | --- |
| `app/page.tsx` | The order of the sections on the page |
| `components/landing/` | Landing-only pieces: header, hero with form, closing call to action, footer |
| `components/sections/` | Sections shared with the main website (specialties, doctors, offers, reviews, FAQ…) |
| `app/landing.css` | Styles for the landing-only pieces |
| `app/globals.css` | Theme and section styles, the same file as the main website |
| `lib/cms.ts` | Loads the WordPress content and points internal links at the main website |

Landing-only labels (header links, "Book a Consultation", "Visit the main website") have
built-in text and can be overridden from WordPress with a `landing` copy group
(`text_1` to `text_10`).
