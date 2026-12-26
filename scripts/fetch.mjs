// Downloads the live pages, photos, PDFs and Instagram images into source/. Existing files are kept.
import { writeFile, readFile, access } from 'node:fs/promises';
const B = 'https://lastradanuova.com/', U = B + 'wp-content/uploads/';
const pages = ['', 'lunch-menu', 'dinner-menu', 'gourmet-pizza-menu', 'take-out-menu', 'specials', 'catering', 'gallery', 'contact', 'privacy-policy'];
const L = '2025/04/LaStradaRestaurant_';
const photos = [
  ...['Hero1', 'CalamariFritti1', 'RiceBalls1', 'AntipastaALaStrada1-1', 'Bruschetta1', 'InsalataLaStrada1', 'MozzarellaEnCarroza1', 'Calabrese1', 'CesarSalad1', 'GardenSalad1', 'ChefSalad1', 'GrilledPortobelloMushrooms1', 'MozzarellaSticks1'].map(n => `${L}${n}-scaled.jpg`),
  '2025/04/IMG_2210-1-scaled.jpg',
  ...['broadway-pizza', 'carribbean-pizza', 'ranch-hotdog-pizza', 'garlic-knot', 'fish', 'catering', 'catering-tray-1', 'lunch-boxes', 'blackened-chicken-mango'].map(n => `2023/12/${n}.jpg`),
  ...['White-Special-Pizza-1', 'Pizza', 'clams', 'entree', 'la-strada-entree', 'heart-pizza', 'heart-ravioli'].map(n => `2023/11/${n}.jpg`),
  ...['Pie', 'Linguini-and-shrimp', 'Creamy-Tortollini', 'Inside-store-photo-1', 'Inside-back-of-store-1', 'Inside-Multi-Pizza-Display-Shot', 'Staff-with-clams-and-mussels'].map(n => `2023/11/${n}.webp`),
  '2023/12/inside-restaurant.webp', '2023/12/lastrada.webp',
  '2024/04/SalmonFiorenza.jpeg', '2024/04/MozzarellaCalabrese.jpeg', '2024/05/VealAffumicatoMadeira.jpeg', '2024/05/WholeWheatLinguiniVerdura.jpeg',
  '2024/01/AntipastoALaStrada.jpeg', '2024/01/ZuppeDeVongoliApp-1-1.jpeg', '2024/01/LexySalad-1-1.jpeg',
  '2023/05/La-Strada-Logo_teal.svg',
];
const pdfs = ['2023/12/LunchMenu.pdf', '2023/11/lastrada_dinner_menu.pdf', '2023/12/GourmetPizzaMenu.pdf', '2023/12/TakeOutMenu.pdf', '2023/11/lastrada_catering_menu.pdf', '2025/07/lastrada_catering_menu.pdf'];
const jobs = [
  ...pages.map(p => [B + (p ? p + '/' : ''), `source/snapshot/${p || 'home'}.html`]),
  ...photos.map(p => [U + p, `source/photos/${p.split('/').pop()}`]),
  ...pdfs.map(p => [U + p, `source/pdf/${p.startsWith('2025') ? 'lastrada_catering_menu_2025.pdf' : p.split('/').pop()}`]),
];
const fails = [];
async function get([url, out]) {
  try { await access(out); return; } catch {}
  for (let t = 0; ; t++) {
    try {
      const r = await fetch(url, { signal: AbortSignal.timeout(45000) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      await writeFile(out, Buffer.from(await r.arrayBuffer())); return;
    } catch (e) { if (t >= 2) { fails.push(`${url} ${e.message}`); return; } }
  }
}
const pool = async (list, n) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await get(q.shift()); })); };
await pool(jobs, 6);
const home = await readFile('source/snapshot/home.html', 'utf8');
const ig = [...home.matchAll(/href="(https:\/\/www\.instagram\.com\/p\/([^/"]+)\/)"[^>]*?data-full-res="([^"]+)"/gs)].map(m => [m[3].replace(/&#0?38;|&amp;/g, '&'), `source/instagram/${m[2]}.jpg`]);
await pool(ig, 5);
console.log({ files: jobs.length, instagram: ig.length, fails });
