# Aurélia — Coffee & Kitchen

A client demonstration built with Next.js App Router, TypeScript, Tailwind CSS, Framer Motion, GSAP and Lucide. Assets and fonts are bundled. No API keys or external services are required for the core demo.

## Run the source

Use Node.js 22.12+ or Node.js 24 with npm. Run `npm ci`, then `npm run dev` and visit http://localhost:3000. For the optimized version, stop the development server, then run `npm run build` and `npm start`. Set SITE_ORIGIN to the full public origin before building to configure Open Graph links.

| Page | Standard route | Demo feature |
| --- | --- | --- |
| Home | / | Film, story, searchable menu, ordering, gallery, events, social and newsletter |
| Reservations | /reserve | Table request or open Reserve a Table from any page |
| Contact | /contact | Contact form, hours and directions |
| Dashboard | /admin | Orders, revenue, bookings, messages, menu, photos and business details |

## Five-minute presentation

1. Play **Watch Our Film** for the silent 24-second café montage. Use the hero arrows to switch scenes. The first scene features an animated steam loop on larger screens. Smaller screens, reduced motion and detected slow connections use the optimized still instead.
2. In the menu, search for Spanish Latte. Choose hot, an extra shot and two servings. The total is ₹656. Change the quantity and switch between dine-in and takeaway at checkout. Use sample contact information only.
3. Request a table for a future date. The sample schedule uses daily hours of 8 AM to 10 PM India time with half-hour intervals. Opening and closing times and seating choices can be changed in Business settings.
4. Submit a proposed event or contact enquiry. Open the dashboard in the same browser and origin. Mark the order completed to update demo revenue. Change the table request status and check the Events and Enquiries tabs.
5. Load example records for the activity chart. They are labeled separately and can be removed. Edit the menu price or availability and upload a gallery photo. The changes appear on the visitor site in the same browser.

## Configuration

- Source defaults live in lib/cafe.ts. The browser database takes precedence after a write. Clear site data to start fresh, which removes all local demo records. A new browser profile, hostname or port uses separate storage.
- Configure phone, WhatsApp with international country code, email, address, HTTPS Google Maps and Instagram links, opening hours and seating through Business settings. Until supplied, the site displays placeholders and a WhatsApp message preview.
- The generated concept photography in public/photos is illustrative. Replace it and the two silent MP4s in public with approved client media before launch. The film is an animated photo montage. The website does not claim to show an existing venue or genuine customer testimonials.
- NEXT_PUBLIC_EXPORT=1 switches the build to a static export. NEXT_PUBLIC_BASE_PATH may be set to a path such as /aurelia when building for a subdirectory. Serve the contents of out from that directory via HTTP. Use index.html for static route links.

## Verification and production work

Run `npm run typecheck`. With the app running, run `npx playwright install chromium` then `npm test`. Optionally set CHROMIUM_PATH for an installed Chromium and BASE_URL for another server address with a trailing slash. Set STATIC=1 when testing a static build. Playwright uses an isolated browser profile.

The browser-only IndexedDB adapter is in lib/store.ts. There is no authentication, shared order processing, real payment collection, outbound mail or table availability service. Anyone using this browser profile can view the dashboard. The demo must use sample data only. Before real use, implement authenticated server endpoints and owner roles, server-side pricing and validation, database storage, secure uploads, real table inventory, fulfilment, consent, security and retention controls. Confirm dietary details, allergens, pricing, business hours, event offerings, policies and contact details with the café.
