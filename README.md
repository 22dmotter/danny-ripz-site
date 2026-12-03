# Danny Ripz — website

A small, static fan/creator hub for the **Danny Ripz** Pokémon TCG YouTube channel
([@dannyripzreal](https://www.youtube.com/@dannyripzreal)). Plain HTML, CSS and JavaScript:
no framework and no build step, so it runs on GitHub Pages, Netlify, Cloudflare Pages or any static host.

## What's included

| File | What it is |
|---|---|
| `index.html` | Home: hero, channel stats, latest Shorts, latest videos and live replays, subscribe banner |
| `videos.html` | All recent Shorts, videos and live replays, with click-to-play embeds |
| `collection.html` | Card moments from recent Shorts, plus 8 **placeholder** "Top pulls" slots for you to fill |
| `guides.html` | Guides hub (Grading, Value & Selling, Care & Shipping, Card Basics) with a card for each guide and an ItemList in JSON-LD |
| `guide-psa-grading.html`, `guide-cgc-grading.html`, `guide-tag-grading.html`, `guide-beckett-grading.html` | One step-by-step grading guide per company: prep, how to submit, service levels with prices and turnaround, what you get back, FAQ |
| `guide-which-grading-company.html` | Side-by-side comparison of the four companies and how to choose |
| `guide-pokemon-card-centering.html`, `guide-is-my-pokemon-card-worth-grading.html`, `guide-how-to-check-pokemon-card-value.html`, `guide-how-to-store-pokemon-cards.html`, `guide-how-to-ship-pokemon-cards.html`, `guide-pokemon-card-condition.html`, `guide-how-to-tell-if-a-pokemon-card-is-fake.html`, `guide-pokemon-card-rarity-symbols.html` | Search-targeted guides added Dec 3, 2026. Each has FAQ + Article + Breadcrumb JSON-LD, a table of contents, an original SVG figure and linked official sources. |
| `about.html` | Channel bio (from the YouTube About text), facts, alt spelling "Danny Ripps" |
| `contact.html` | YouTube link and how to reach the business email (via YouTube's About page) |
| `blog.html` | Simple News page with one starter post |
| `merch.html` | Merch "coming soon" page |
| `shop.html` | Demo card shop (placeholder listings, sample prices). Cart and checkout are static: no payment is taken and orders are not saved. |
| `privacy.html`, `terms.html` | Privacy policy (written with AdSense in mind) and terms |
| `404.html` | Not-found page |
| `assets/style.css` | All styles |
| `assets/site.js` | Menu, video rendering, click-to-play embeds, ad slots |
| `assets/videos.js` | Video list (generated, see below) |
| `assets/ads-config.js` | Ad settings (all **off**) |
| `assets/logo.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`, `og-image.png` | Original logo, icons and social share image |
| `assets/avatar.jpg` | The channel's public YouTube profile photo |
| `robots.txt`, `sitemap.xml`, `ads.txt`, `.nojekyll` | Hosting / SEO files |
| `tools/update-videos.py` | Refreshes `assets/videos.js` from YouTube |

All artwork is original (CSS/SVG). The site uses **no** official Pokémon, Nintendo or The Pokémon Company
logos, character art or card images. Video thumbnails come from YouTube for Danny's own uploads.
The footer carries an "unaffiliated fan channel" notice.

## Live site

The site is published on GitHub Pages at
[https://22dmotter.github.io/danny-ripz-site/](https://22dmotter.github.io/danny-ripz-site/).
Canonical links, social share tags, `sitemap.xml` and `robots.txt` already use
`https://22dmotter.github.io/danny-ripz-site` (no trailing slash in that base URL).

If you later add a custom domain, find-and-replace
`https://22dmotter.github.io/danny-ripz-site` with the new address the same way
(for example `https://dannyripz.com`), so
`https://22dmotter.github.io/danny-ripz-site/` becomes `https://dannyripz.com/`
and `https://22dmotter.github.io/danny-ripz-site/videos.html` becomes `https://dannyripz.com/videos.html`.

## Updating the videos

Video titles, IDs and dates live in `assets/videos.js`. To refresh them from YouTube:

```bash
python3 tools/update-videos.py
```

The script reads the channel's public RSS feeds (Shorts, long-form videos and live replays, 15 most
recent of each) and rewrites `assets/videos.js`. Then upload or commit again. Home, Videos and News pick up the change
automatically. Channel ID: `UCGFN8rgOpMAME-dVU-cleNw`.

The subscriber, view and video counts on Home and About are typed in by hand (they were taken from
YouTube on Dec 2, 2026). Search the HTML for `17.2K` / `40,221,545` / `325` to update them.


The homepage “Road to 50K” bar is driven by one config object in `assets/subgoal.js`:

```js
window.DR_SUBGOAL = { current: 17200, goal: 50000, asOf: "Dec 2, 2026" };
```

Change `current`, `goal`, and `asOf` there. The percentage, remaining count, and bar width are
computed automatically. YouTube showed **17.2K** subscribers on Dec 2, 2026 — that is YouTube’s
rounded public figure, not a precise live count, and the site does not fetch a live total.
To keep the no-JavaScript fallback in sync, also update the visible numbers in the `#subgoal`
block in `index.html` (17,200, 50,000, 34%, 32,800 to go, and the as-of date).


## Keeping the grading guides current

Each guide has a "Prices and turnaround checked Dec 1, 2026" note that links to the company's official page.
Grading fees, tiers and wait times change often, so re-check those pages and update the price tables
(and the date) every month or two. Official pages used: psacard.com/services/tcgcardgrading,
cgccards.com/services, taggrading.com/pages/pricing and beckett.com/grading. SGC is not covered because its
official pricing page could not be verified when the guides were written (it still refused automated access on Dec 3, 2026).

The newer guides quote facts from official pages too (TCGplayer conditioning and Market Price help pages,
PriceCharting's methodology, Pokémon Support and pokemon.com, PSA's security and grading-standard pages, USPS
Notice 123 and the eBay Standard Envelope help page). USPS letter prices (effective July 12, 2026), the eBay
Standard Envelope limits, and Ground Advantage details in the shipping guide are the most likely to change, so re-check them
along with the grading fees. When you add a guide: list it in the nav dropdown on every page, the hub, the hub's
ItemList JSON-LD and `sitemap.xml`.

## Filling the collection showcase

In `collection.html`, each placeholder slot has a comment above it. Put your own card photo in
`assets/pulls/` (create the folder), replace the slot's `.frame` contents with
`<img src="assets/pulls/your-photo.jpg" alt="Card name">`, then edit the title and note and remove
the "Placeholder" badge. Use photos you took yourself, not official card scans.

## Hosting

The site is already live on **GitHub Pages** from this repo's `main` branch, published from the repository root (`/`).
Page-to-page links are relative, so they work at the project Pages URL
`https://22dmotter.github.io/danny-ripz-site/` and would also work on a custom domain.

If you later want a different host such as **Netlify**, drag this folder onto app.netlify.com → "Add new site" → "Deploy manually", or connect the
GitHub repo with no build command and publish directory `.`. Netlify serves `404.html` automatically.

After you attach a custom domain (on GitHub Pages or elsewhere), replace
`https://22dmotter.github.io/danny-ripz-site` with that domain as described under "Live site".

## Adding ads later (Google AdSense)

Ad spots are already in the layout: a **header banner** on every page, a **sidebar** on About, Videos and
News (desktop), **in-content** slots on Home, Videos, About, Collection and News, and an optional
**mobile anchor** bar. While ads are off, they show as dashed "Ad space" boxes.

1. Publish the site on your domain and apply at <https://adsense.google.com>. The privacy policy is at `/privacy.html`.
2. After approval, open `assets/ads-config.js`:
   - set `publisherId` to your own ID (`ca-pub-` followed by your digits, as shown in AdSense),
   - create a display ad unit for each spot in AdSense and paste its slot number into `slots`,
   - set `enabled: true` (and `mobileAnchor: true` if you want the sticky phone bar).
3. Replace the comment in `ads.txt` with the exact line AdSense gives you
   (it looks like `google.com, pub-…, DIRECT, f08c47fec0942fa0`).
4. To hide the dashed boxes without turning ads on, set `showPlaceholders: false`.

No AdSense code loads until `enabled` is `true` and a valid publisher ID is set. If you serve visitors in the EEA/UK,
turn on Google's consent message (Privacy & messaging) in AdSense.

## Demo shop

`shop.html` is a **static preview** of a future card shop so you can try the flow on GitHub Pages
(add to cart, checkout form, a sample confirmation with a fake `DR-YYYYMMDD-XXXXXX` number).
The four listings are clearly marked placeholders with sample prices and original placeholder art.
Nothing is sent or stored on a server; the cart lives in your browser, and checkout details are
cleared after the confirmation page. The checkout, cart and confirmation pages are marked `noindex`.

The self-hosted shop app that can actually capture orders is a separate project and is not deployed
with this site.

