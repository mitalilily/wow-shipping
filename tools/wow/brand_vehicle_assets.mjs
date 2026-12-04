/** Match every code-native vehicle decal to the supplied navy/orange aircraft wordmark. */
import fs from 'node:fs/promises';
import path from 'node:path';
const base=path.resolve(import.meta.dirname,'../../public/assets/wow/brand');
const emblem=`data:image/webp;base64,${(await fs.readFile(path.join(base,'emblem-small.webp'))).toString('base64')}`;
const wordmark=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 760 110"><title>WOW Shippings vehicle wordmark</title><image x="0" y="10" width="90" height="90" href="${emblem}"/><text x="108" y="84" fill="#081e45" font-family="Arial,Helvetica,sans-serif" font-size="80" font-weight="800" letter-spacing="-2.7">wow<tspan fill="#d4610c">shippings</tspan></text></svg>`;
await fs.writeFile(path.join(base,'vehicle-wordmark.svg'),wordmark);
const wordmarkUrl=`data:image/svg+xml;base64,${Buffer.from(wordmark).toString('base64')}`;
const side=await fs.readFile(path.join(base,'truck-branded-blue.svg'),'utf8');
const sideClean=side.replace(/<image x="719\.280[^>]+\/>/,'').replace(/<image id="wow-vehicle-wordmark"[^>]+\/>/,'').replace(/<text\b[^>]*>WOWSHIPPINGS<\/text>/,'');
await fs.writeFile(path.join(base,'truck-branded-blue.svg'),sideClean.replace('</svg>',`<image id="wow-vehicle-wordmark" x="650" y="135" width="1240" height="207" href="${wordmarkUrl}"/></svg>`));
const container=await fs.readFile(path.join(base,'container-branded.svg'),'utf8');
const containerClean=container.replace(/<image\b[^>]*x="255"[^>]*\/>/,'').replace(/<image id="wow-vehicle-wordmark"[^>]+\/>/,'').replace(/<text\b[^>]*>WOWSHIPPINGS<\/text>/,'');
await fs.writeFile(path.join(base,'container-branded.svg'),containerClean.replace('</svg>',`<image id="wow-vehicle-wordmark" x="280" y="85" width="1880" height="313" href="${wordmarkUrl}"/></svg>`).replace(/[\t ]+$/gm,''));
console.log('Matched truck and container decals to the aircraft wordmark.');
