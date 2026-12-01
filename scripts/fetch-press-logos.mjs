// Télécharge au build les logos médias de la page séminaire La Meulerie.
// Non bloquant : un logo introuvable laisse le texte alternatif à l'écran.
import { mkdir, writeFile } from "node:fs/promises";

const OUT = "dist/meulerieseminaire/logos";
const UA = { "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131 Safari/537.36" };
const FILES = [
  ["laprovence.svg", "https://upload.wikimedia.org/wikipedia/fr/a/a7/La-provence-2023.svg"],
  ["france3.png", "https://upload.wikimedia.org/wikipedia/commons/8/82/Logo_france.tv_france_3.png"],
  ["madeinmarseille.png", "https://madeinmarseille.net/actualites-marseille/MIM_Logo-Horizontal-avec-Baseline2.png"],
  ["cotemagazine.png", "https://www.cotemagazine.com/wp-content/uploads/2026/03/LOGO-COTE-MAGAZINE_blanc.png"],
  ["airzen.png", "https://www.airzen.fr/icons/pwa/apple-touch-icon.png"],
];

await mkdir(OUT, { recursive: true });
for (const [name, url] of FILES) {
  try {
    const r = await fetch(url, { headers: UA });
    if (!r.ok) throw new Error(String(r.status));
    await writeFile(`${OUT}/${name}`, Buffer.from(await r.arrayBuffer()));
    console.log(`[logos] ${name} ok`);
  } catch (e) {
    console.warn(`[logos] ${name} échec : ${e.message}`);
  }
}
// Gault&Millau : logo en SVG inline dans l'en-tête de leur site.
try {
  const html = await (await fetch("https://fr.gaultmillau.com/fr/news/il-quitte-tout-pour-le-fromage-et-cartonne-a-marseille", { headers: UA })).text();
  const m = html.match(/<svg[^>]*viewBox="0 0 501\.3 70\.4"[\s\S]*?<\/svg>/);
  if (!m) throw new Error("svg introuvable");
  let svg = m[0].replace(/fill="currentColor"/, 'fill="#10104A"');
  if (!/xmlns=/.test(svg)) svg = svg.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
  await writeFile(`${OUT}/gaultmillau.svg`, svg);
  console.log("[logos] gaultmillau.svg ok");
} catch (e) {
  console.warn(`[logos] gaultmillau.svg échec : ${e.message}`);
}
