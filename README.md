# RealCars

Car rental website for Real Cars Transport Mondial, a car hire business in Akure, Ondo State, Nigeria.

Live site: https://realcars-black.vercel.app/

## What it is

A single page marketing and booking site. Visitors can browse services, look through the fleet, compare daily rates and send a booking request. Booking requests open WhatsApp with the details pre-filled, so the business confirms availability and rates in chat. There is no account system, no payment step and no backend.

## Services

- Luxury car hire with a chauffeur
- Self-drive rentals
- Inter-state travel from Akure
- Contract driver services
- Buying and selling used and Tokunbo cars

## Fleet

The fleet list is hardcoded in `src/utils/mockData.ts`. It is not loaded from a database or an admin panel, so fleet changes need a code edit.

| Car | Category | Seats | Daily rate shown in the code |
|---|---|---|---|
| Toyota Prado | Luxury | 7 | ₦95,000/day |
| Toyota Corolla | Economy | 5 | ₦42,000/day |
| Honda CR-V | SUV | 5 | ₦60,000/day |
| Lexus RX 350 | Luxury | 5 | ₦110,000/day |
| Hyundai Elantra | Economy | 5 | ₦38,000/day |

Rates are the figures written in the code. They are not fetched live, so they can go out of date if the business changes its prices.

## Booking

The booking form in `src/components/BookingForm.tsx` asks for a name, phone number, pickup point, dispatch date, service and fleet category. On submit it opens WhatsApp to 2349039944383 with the request pre-filled. The business phone shown elsewhere on the site is 0706 200 2717, so the WhatsApp number and the call number are different. Please confirm both numbers with the business before relying on them.

## Highlights

- Dark luxury theme with scroll-linked animations, including a top-down car that drives along a highway as you scroll through services
- Fleet carousel and filterable fleet table with daily rates
- Animated stats, FAQ accordion and a booking form that pre-fills WhatsApp
- SEO setup in `index.html`, with Open Graph tags, JSON-LD for the business and FAQs, a sitemap and a robots file

## Tech stack

- React 19 and TypeScript
- Vite 7
- Tailwind CSS 4
- Framer Motion for animations
- Lucide React for icons

## Run it locally

```bash
pnpm install
pnpm dev
```

Then open the local address Vite prints in the terminal.

Build for production with:

```bash
pnpm build
```

## Project structure

```text
src/
  App.tsx                 Page layout and booking category state
  main.tsx                App entry point
  index.css               Tailwind setup, fonts and animations
  components/
    Header.tsx            Fixed navigation and mobile menu
    Hero.tsx              Hero section with the call hotline
    Stats.tsx             Animated client, fleet and years counters
    Services.tsx          Scroll-linked services with the driving car
    FleetCarousel.tsx     Horizontal fleet gallery
    Fleet.tsx             Filterable fleet table and cards
    BookingForm.tsx       Booking form that opens WhatsApp
    Faq.tsx               FAQ accordion
    Footer.tsx            Contact details, links and newsletter form
    TopDownCar.tsx        SVG car used in the services animation
  utils/
    mockData.ts           Services, fleet, rates and FAQs
public/
  images/                 Hero image, logo and car photos
  sitemap.xml
  robots.txt
```

## Known limits

- All fleet data, rates and FAQs are hardcoded in `src/utils/mockData.ts`. There is no backend or CMS.
- The newsletter form in the footer only shows a success message. It does not save the email anywhere.
- Some footer links point to sections that do not exist on the page, such as About, Pricing, Careers, Blog, Terms and Privacy Policy. The Twitter and LinkedIn icons in the footer link to `#`.
- The footer also lists Airport Transfers and Corporate Rentals, but those are not among the five services in the code.
- The stats say 50+ happy clients and 3+ years operating. Those figures are written in the code and are not backed by a data source in this repo.
- There are no tests and no lint script in `package.json`, even though an ESLint config file exists.
- `react-router-dom` and `vite-plugin-singlefile` are installed but not used in the code or the Vite config.
- The `realcars.json` file in the repo root is portfolio CMS data for this project. Its live and repo links are placeholders.

## Business details in the code

- Business name: Real Cars Transport Mondial
- Address in the code: Beside Oyebade close, FUTA Southgate, Stateline Road, Akure, Ondo State
- Phone in the code: 0706 200 2717
- WhatsApp in the code: 2349039944383
- Email in the code: info@realcarstransport.com
- Instagram: realcarstransport
- Facebook: realcarstransportmondial

These details come from the code only. Confirm them with the business before treating them as current.
