# TK Agricultural Equipment Supplier

React and TypeScript website for TK Agricultural Equipment Supplier, Harare, Zimbabwe.

## GitHub Pages

The published site is built into `docs/`. In repository Settings → Pages, the source is **GitHub Actions**. The included `.github/workflows/pages.yml` deploys `docs/` automatically when it changes on `main`. GitHub Pages hosts static content; it cannot run the email API.

To update the website:

1. Run `npm install`.
2. Edit `lib/company.ts` for official contact details, services, categories and confirmed products.
3. Run `npm run build` and `node pages.mjs`.
4. Commit the source and updated `docs/` folder.

Run `npm run dev` for local preview at http://localhost:5173. Run `npx tsc --noEmit` and `node --experimental-strip-types --test tests/enquiry.test.ts` for validation.

## Business information

All unsupplied contact details remain clearly identified placeholders. Products render only when confirmed. Do not add unverified availability, prices, testimonials or business history. Current agricultural imagery is AI-generated illustration, not TK stock or customer projects.

Set `WHATSAPP_NUMBER` in international digits without spaces or a plus sign. Add official social URLs to enable social links. Add verified company history, physical address, business hours and reviewed legal policies before launch use.

## Secure email service

GitHub Pages cannot deliver email server-side. Until configured, the form explicitly says the enquiry has not been sent. Visitors can download their enquiry or use WhatsApp after the official number is supplied.

The full build produces `dist/server/index.js`, a self-contained Cloudflare Worker including the website and `/api/enquiry`. Set runtime secrets `RESEND_API_KEY`, `COMPANY_EMAIL`, and `EMAIL_FROM` (a verified sender) to enable secure email delivery on that host. Secrets must never be committed or placed in `lib/company.ts`.

To connect an external enquiry endpoint to the Pages frontend, set `ENQUIRY_ENDPOINT` and configure the backend to allow the exact Pages origin through CORS and server-side origin validation. The included same-origin Worker API is ready for deployment of the complete app on a Worker host.

The API validates fields, quantity and body size; checks a honeypot and minimum fill time; and applies best-effort per-isolate IP rate limiting. Add platform rate limiting or CAPTCHA before high-volume public use. Provider acceptance is reported as submission to the email service, never guaranteed inbox delivery.


## Equipment catalogue

The supplied equipment list contains 292 entries, presented as 263 distinct products across 14 categories. Shared products belong to every relevant category and equipment type. Catalogue data is maintained in lib/catalogue.ts and connected through lib/company.ts. Visitors can search, filter, browse 12 items per page, view product details and request a product-specific quote. Product imagery, specifications, prices and stock status are omitted until supplied.

