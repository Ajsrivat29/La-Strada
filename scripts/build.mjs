// Builds dist/ from content/, src/ and the images made by images.mjs.
import { readdir, rm, mkdir, writeFile, readFile, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';
import { layout } from '../src/templates/layout.mjs';
import { homePage } from '../src/templates/home.mjs';
import { pages } from '../src/templates/pages.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
const dist = `${root}dist/`;
const assets = `${dist}assets/`;

// Everything in dist/ is generated. The images are kept, they are slow to make.
await mkdir(assets, { recursive: true });
for (const name of await readdir(dist)) if (name !== 'assets') await rm(dist + name, { recursive: true, force: true });
for (const name of await readdir(assets)) if (name !== 'img') await rm(assets + name, { recursive: true, force: true });

await mkdir(`${assets}fonts`, { recursive: true });
for (const name of await readdir(`${root}src/fonts`)) await copyFile(`${root}src/fonts/${name}`, `${assets}fonts/${name}`);
const data = async (n) => `url(data:font/woff2;base64,${(await readFile(`${root}src/fonts/${n}.woff2`)).toString('base64')}) format("woff2")`;
const tokens = await readFile(`${root}src/css/tokens.css`, 'utf8');
const range = (n) => tokens.match(new RegExp(`${n}\\.woff2[^}]*?(unicode-range:[^;]+;)`))[1];
await writeFile(`${assets}fonts-local.css`, `@font-face{font-family:"Federo Local";src:${await data('federo')}}
@font-face{font-family:"Hanken Local";src:${await data('hanken')};font-weight:400 700;${range('hanken')}}
@font-face{font-family:"Hanken Local";src:${await data('hanken-ext')};font-weight:400 700;${range('hanken-ext')}}
html.is-file{--display:"Federo Local",Georgia,serif;--text:"Hanken Local",Arial,sans-serif}
`);
await mkdir(`${assets}pdf`, { recursive: true });
for (const name of ['LunchMenu.pdf', 'lastrada_dinner_menu.pdf', 'GourmetPizzaMenu.pdf', 'TakeOutMenu.pdf', 'lastrada_catering_menu.pdf']) {
  await copyFile(`${root}source/pdf/${name}`, `${assets}pdf/${name}`);
}
await copyFile(`${root}source/photos/La-Strada-Logo_teal.svg`, `${assets}logo.svg`);

const css = (await Promise.all(['tokens', 'base', 'components', 'home', 'pages'].map((n) => readFile(`${root}src/css/${n}.css`, 'utf8')))).join('\n');
await writeFile(`${assets}site.css`, (await esbuild.transform(css, { loader: 'css', minify: true })).code);
await esbuild.build({ entryPoints: [`${root}src/js/main.js`], bundle: true, format: 'iife', minify: true, target: ['es2020', 'safari15'], outfile: `${assets}site.js`, legalComments: 'none' });

const all = [{ path: '', base: '', make: homePage }, ...pages];
for (const { path, base, make, file } of all) {
  const out = dist + (file || (path ? `${path}/index.html` : 'index.html'));
  await mkdir(out.slice(0, out.lastIndexOf('/')), { recursive: true });
  await writeFile(out, layout({ base, ...make(base) }));
}
console.log(`Built ${all.length} pages into dist/`);
