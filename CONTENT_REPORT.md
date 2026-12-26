# La Strada Nuova: content report

Source: a snapshot of https://lastradanuova.com/ kept in `source/snapshot/`. `node scripts/check-content.mjs` compares the built pages with it; the last run checked 431 menu items, specials and policy blocks and passed.

## Please confirm with the restaurant

These looked wrong or contradicted each other. The site shows the listed value; nothing was guessed.

| Where | What we found | The site shows |
|---|---|---|
| Specials | Pork chop Giambotta: $38.95 in the heading, $35.95 in the live text | $38.95 |
| Contact page | The live Contact page leaves out the Thanksgiving closure; every footer includes it | Thanksgiving, Christmas and Easter |
| Gourmet vs Take out | Same pizzas, different prices (Combo Special $15.95 / $21.95 / $26.95 vs $14.95 / $19.95 / $23.95; Margherita $15.95 / $21.95 / $26.95 vs $13.95 / $18.95 / $20.95) | Each page keeps its own |
| Dinner vs Take out | Linguine with Meatballs $9.95 vs $8.95 | Each page keeps its own |
| Dinner | Rigatoni alla Vodka is $18.95, but its text says "With chicken or shrimp $16.95" | As listed |
| Catering | Lexy Salad and Prosciutto Salad are $55 for both Small and Large | As listed |
| Catering | Broccoli Rabe & Sausage has the same description as Rigatoni Palermo | As listed |
| Specials | NY Strip Steak is described as "ribeye steak" | As listed |
| Take out vs Dinner | Take-out Zuppe di Pesce lists scallops; dinner does not | As listed |
| Specials | Prosciutto e Melon is described as "Millburn Salad: mixed greens..." with no prosciutto or melon | As listed |
| Specials (lunch) | Fettuccine alla Porcini: "in a garlic & olive oil" reads as if a word is missing | As listed |
| Dinner | "Spicy or sweet Italian plum tomato sauce" | As listed |
| Lunch | Mozzarella Caprese includes prosciutto | As listed |
| Take out, Lunch | Mozzarella Caprese and Mozzarella Calabrese show the same photo (the file is named Calabrese). The live site pairs it this way | As the live site |
| Menus | Spellings vary: Rollatine / Rollantine / Rollatini / Rolletini, Trecolore / Tri Colore, Antipasta / Antipasti, Possillipo, Picatta, Villa Deleste | Left as each page has them |

## Printed PDF menus

The web pages win; the menu pages say "The printed PDF may show older prices than this page."

- The 2023 PDFs show lower, older prices than the web pages.
- The linked catering PDF is lower than the web (for example Chicken Parmigiana $55 / $90 against $60 / $120 online).
- A July 2025 catering PDF is on the server but is watermarked "PROOF" and says "Since 1979", so it is not linked.
- The take-out PDF says "A Millburn Tradition Since 1979", "We Now Deliver" and gives fax (973) 467-2450. None of that is on the website, so none of it was added.
- Burgers are $1 higher online than in the PDF.
- The dinner PDF labels two-price items Small / Large and its add-on prices differ. The live page has no labels, so the site has none.

## Left out, on purpose

- The template heading "Add Your Heading Text Here", the stray "lunch specia" and the second "Gluten Free and Vegan Options" line on the home page.
- `pizza.mp4`: **confirmed stock.** Its own file data names the source clip, `pexels-roman-odintsov-5898381`, a Pexels video.
- `pizza-home-hero.webp`, `pizza-home.webp` (the same picture) and `pizza-catering-party.jpg`: they look like stock, but the files carry no source data, so this is not proven. Confirm they are yours and they can go in.
- A "$1 wings Sunday" flyer from Instagram (an offer that may have ended) and a duplicate of `lastrada.webp`.
- The old "Website by New Frontier StoreFront" credit, the old Google Analytics tag and reCAPTCHA.

## Words and behaviour that are new

- Menu text, prices, the story paragraph, the three guest quotes and the privacy policy are the restaurant's. Section headings, button labels, the 404 page and short lines under page titles (such as "La Strada Nuova, Millburn, NJ") are new.
- The contact form opens the visitor's own email app, addressed to lastrada391@yahoo.com. Nothing is sent by the site.
- The offers sign-up posts to a Mailchimp form. It is switched off, and says so, until the account's address is added.
- The three guest reviews are marked "Guest review, as shown on lastradanuova.com". The current site gives no name, date or platform for any of them, so none was added.
- Every catering photo is a real one of the restaurant's, captioned and marked "Better photo needed". `"photoNotes": false` in `content/site.json` hides the marks and the shooting notes.

## Photos to re-shoot

| Photo | What to shoot |
|---|---|
| Blackened chicken with mango salsa | A larger, sharper shot |
| Three trays | Daylight, on a laid table |
| Grilled tray with mango salsa and avocado | Softer light, cleared table |
| Boxed lunches | One open box, styled |

## Switching on the sign-up

1. The restaurant makes a Mailchimp account (mailchimp.com), with its own email and mailing address. A free plan exists; check its current contact limit.
2. In Mailchimp, create an embedded signup form and copy the address in its `<form action="...">`. It looks like `https://....list-manage.com/subscribe/post?u=...&id=...`.
3. Paste it into `"signupAction"` in `content/site.json` and run `npm run build`.
4. Check that the hidden anti-bot field in Mailchimp's code is named `b_<u>_<id>`, then sign up once with a test address and confirm it arrives.

## Before going live

1. The owner's approval to use the name, logo and photos.
2. The privacy policy still describes the old site's cookies and logging. This build sets no cookies and has no analytics; it keeps two settings in the visitor's browser (reduced motion, intro already seen) and contacts Google only when someone opens the map. The owner should update the text; a draft has been prepared for the owner.
3. A host, a domain (needed for a sitemap and canonical links), a form service if email links are not enough, and a decision on analytics.
4. `404.html` expects the site at the root of the domain.
5. Better originals: a storefront photo, the patio, staff at work, catering trays and, most of all, a 10 to 20 second kitchen video. The Instagram images are 640px and the tray photos about 830px, so they look soft on large high-density screens.

## Corrections made to menus

| Menu | Field | Live site | Now | Times | Why |
|---|---|---|---|---|---|
| Lunch | price | $1295 | $12.95 | 1 | Missing decimal point |
| Lunch | name | Mozarella | Mozzarella | 2 | Spelling |
| Lunch | name | Pomodore | Pomodoro | 1 | Spelling |
| Lunch | name | or ala Primavera | or alla Primavera | 1 | Spelling |
| Lunch | desc | raddichio | radicchio | 1 | Spelling |
| Lunch | desc | macarpone | mascarpone | 1 | Spelling |
| Lunch | desc | parmegiano | parmigiano | 2 | Spelling |
| Lunch | desc | San marzano | San Marzano | 1 | Capital letter |
| Dinner | desc | raddichio | radicchio | 1 | Spelling |
| Dinner | desc | greeens | greens | 1 | Spelling |
| Dinner | note | For all Salad: Add Chicken $4 Add Shrimp $5 | For all salads: add chicken $4, add shrimp $5 | 1 | Grammar and punctuation |
| Dinner | note | For all Pasta: Add Chicken $2.95 Add Shrimp $3.90 | For all pasta: add chicken $2.95, add shrimp $3.90 | 1 | Punctuation |
| Dinner | title | Platti di Familia | Piatti di Famiglia | 1 | Spelling |
| Dinner | name | Spinach Stracciatela | Spinach Stracciatella | 1 | Spelling |
| Dinner | name | Penne Arrabiata | Penne Arrabbiata | 1 | Spelling |
| Dinner | price (Linguine alle Vongole (red or white)) | 23.95 | $23.95 | 1 | Missing $ sign |
| Dinner | name | spicy rigatoni | Spicy Rigatoni | 1 | Capital letters |
| Dinner | desc | sauteed in a tomato cream sauce | Sautéed in a tomato cream sauce | 1 | Capital letter and accent |
| Dinner | desc | sautéed in basil pesto | Sautéed in basil pesto | 1 | Capital letter |
| Dinner | desc | italian plum | Italian plum | 2 | Capital letter |
| Dinner | name | Backed Ravioli | Baked Ravioli | 1 | Spelling |
| Dinner | desc | basli | basil | 1 | Spelling |
| Dinner | name | almond crusted branzino | Almond Crusted Branzino | 1 | Capital letters |
| Dinner | desc | pan seared almond | Pan seared almond | 1 | Capital letter |
| Dinner | price (Almond Crusted Branzino) | 29.95 | $29.95 | 1 | Missing $ sign |
| Dinner | name | Saltimbocca alla Romano | Saltimbocca alla Romana | 1 | Spelling |
| Dinner | desc | scalloine | scallopine | 1 | Spelling |
| Dinner | name | Tortelline with Cheese | Tortellini with Cheese | 1 | Spelling |
| Gourmet pizza | note | Toppings – 2.50 per item | Toppings – $2.50 per item | 1 | Missing $ sign |
| Gourmet pizza | note | pepperoni, sausage | Pepperoni, sausage | 1 | Capital letter |
| Gourmet pizza | note | spinash | spinach | 1 | Spelling |
| Gourmet pizza | note | extra, cheese | extra cheese | 1 | Stray comma |
| Gourmet pizza | name | Arugola | Arugula | 1 | Spelling |
| Gourmet pizza | desc | Arugola | Arugula | 1 | Spelling |
| Take out | note | Add Chicken 2.95 • Add Shrimp 4.95 | Add Chicken $2.95 • Add Shrimp $4.95 | 1 | Missing $ signs |
| Take out | note | Toppings – 2.50 per item | Toppings – $2.50 per item | 1 | Missing $ sign |
| Take out | note | Chicken 4.00 • Shrimp 6.00 | Chicken $4.00 • Shrimp $6.00 | 1 | Missing $ signs |
| Take out | desc | raddichio | radicchio | 1 | Spelling |
| Take out | title | La Strada “FOCCACIO SANDWICHES” | La Strada Focaccia Sandwiches | 1 | Spelling and capitals |
| Take out | title | HOT SANDWICHES | Hot Sandwiches | 1 | Capitals |
| Take out | title | TRADITIONAL PASTA | Traditional Pasta | 1 | Capitals |
| Take out | title | VEAL DINNERS | Veal Dinners | 1 | Capitals |
| Take out | title | CHICKEN DINNERS | Chicken Dinners | 1 | Capitals |
| Take out | title | Fish DINNERS | Fish Dinners | 1 | Capitals |
| Take out | title | SIDE DISHES | Side Dishes | 1 | Capitals |
| Take out | name | Pomodore | Pomodoro | 1 | Spelling |
| Take out | name | Broccoli e Poli | Broccoli e Pollo | 1 | Spelling |
| Take out | name | Quatro | Quattro | 1 | Spelling |
| Take out | name | Saltimbocca alia Romano | Saltimbocca alla Romana | 1 | Spelling |
| Take out | name | Madiera | Madeira | 1 | Spelling |
| Take out | desc | madiera | madeira | 1 | Spelling |
| Take out | name | Zuppe de Pesce | Zuppe di Pesce | 1 | Spelling |
| Take out | desc | white cream sauce Add Chicken 2.95 - Add Shrimp 4.95 | white cream sauce. Add Chicken $2.95 - Add Shrimp $4.95 | 1 | Punctuation and missing $ signs |
| Take out | price | Small (6) 8.95 / Large (10) 13.95 | Small (6) $8.95 / Large (10) $13.95 | 1 | Missing $ signs |
| Take out | price | Kids 8.95 / Regular 14.95 | Kids $8.95 / Regular $14.95 | 1 | Missing $ signs |
| Take out | name | Arugola | Arugula | 1 | Spelling |
| Take out | desc | Arugola | Arugula | 1 | Spelling |
| Take out | name | Tortelline with Cheese | Tortellini with Cheese | 1 | Spelling |
| Catering | desc | pepers | peppers | 1 | Spelling |
| Catering | desc | shaved parmigana | shaved Parmigiano | 1 | Spelling |
| Catering | desc | prosciutto fi parma | prosciutto di Parma | 1 | Spelling |

## Daily specials, rewritten item by item

The live page repeats each name and price inside the description.

| List | Live name | Now | Price | What changed |
|---|---|---|---|---|
| dinner | SOUPS | Soups | $5.95 | '5.95 to $5.95, capitals, spacing |
| dinner | Seafood salad: | Seafood salad | $18.95 | Removed repeated name and price, added $ |
| dinner | Prosciutto e Melon | Prosciutto e Melon | $17.95 | Removed repeated price, added $, Milburn to Millburn |
| dinner | Melissa Salad: | Melissa Salad | $17.95 | 17,95 to $17.95, removed repeated name and price |
| dinner | Fettucine al pesto pistachio | Fettuccine al pesto pistachio | $32.95 | Fettucine to Fettuccine, grilles to grilled, removed repeats, added $ |
| dinner | Shrimp risotto Alla Pomodoro: | Shrimp risotto alla Pomodoro | $38.95 | Removed repeated name and price, added $ |
| dinner | Monkfish Ala picatta: | Monkfish alla picatta | $38.95 | Ala to alla, removed repeats, added $ |
| dinner | Pork shop Giambotta: | Pork chop Giambotta | $38.95 | Pork shop to Pork chop. CONFLICT: description said $35.95 |
| dinner | Stuffed Salmon: pan seared | Stuffed Salmon | $38.95 | Fixed broken title, mash to mashed, added $ |
| dinner | Ny strip 12 oz Ny strip steak | NY Strip Steak 12 oz | $41.95 | Removed repeated name and price, sauteed to sautéed, added $ |
| lunch | SOUPS | Soups | $5.95 | '5.95 to $5.95, capitals |
| lunch | Avocado Salad With Grilled Chicken: | Avocado Salad With Grilled Chicken | $15.95 | Removed repeated name, added $ |
| lunch | Mango Salad with shrimp: | Mango Salad with shrimp | $15.95 | Removed repeated name, added $ |
| lunch | Melissa Salad grilled shrimp: | Melissa Salad grilled shrimp | $15.95 | Removed repeated name, added $ |
| lunch | Fettuccine A’la Porcini with Shrimp: | Fettuccine alla Porcini with Shrimp | $16.95 | A'la to alla, spacing, added $. The live text looks cut off |
| lunch | Gnocchi ala Pomodoro with grilled chicken, | Gnocchi alla Pomodoro with grilled chicken | $16.95 | ala to alla, removed repeated name, added $ |
| lunch | Chicken Sorrentino: | Chicken Sorrentino | $16.95 | Removed repeated name, added $ |
| lunch | Chicken Marsala: | Chicken Marsala | $16.95 | Removed repeated name, added $ |
| lunch | Wrap Sorrento: | Wrap Sorrento | $12.95 | Removed repeated name, added $ |
| lunch | Wrap Napolitano: | Wrap Napolitano | $12.95 | Removed repeated name, added $ |
| lunch | Wrap Palermo: | Wrap Palermo | $12.95 | Removed repeated name, added $ |
