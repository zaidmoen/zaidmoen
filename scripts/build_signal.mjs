// Run from the repository root. Build instructions are in docs/visual-identity.md.
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import opentype from 'opentype.js';

const resolve = createRequire(import.meta.url).resolve;
const face = opentype.loadSync(resolve('@fontsource/space-grotesk/files/space-grotesk-latin-700-normal.woff'));
const dir = 'assets/signal';
mkdirSync(dir, {recursive:true});

const white = '#f4f7ff', mint = '#60e6d3', lilac = '#a8b3ff', ice = '#c1cfe6';
const repeat = (n, f) => Array.from({length:n}, (_,i) => f(i)).join('\n');
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;');
function heading(s,x,y,size,max) {
  const opts = {letterSpacing:-0.035};
  const width = face.getAdvanceWidth(s,size,opts);
  const path = face.getPath(s,x,y,size*Math.min(1,max/width),opts);
  return `<path aria-label="${escape(s)}" fill="${white}" d="${path.toPathData(1)}"/>`;
}
function text(s,x,y,size,color=ice,mono=false) {
  const font = mono ? 'Consolas, Liberation Mono, monospace' : 'Arial, Helvetica, sans-serif';
  return `<text x="${x}" y="${y}" fill="${color}" font-family="${font}" font-size="${size}">${escape(s)}</text>`;
}
const line = (d,color,w=2,attr='') => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" ${attr}/>`;
const dot = (x,y,r,c,fill='#0d1628') => `<circle cx="${x}" cy="${y}" r="${r}" stroke="${c}" stroke-width="2.5" fill="${fill}"/>`;
const pulse = (d,c,t,delay,width=4) => line(d,c,width,
  `pathLength="100" stroke-dasharray="7 113" class="travel" style="animation-duration:${t}s;animation-delay:-${delay}s"`);
const track = (d,c,t,delay) => line(d,c,2.7,'opacity=".6"') + pulse(d,white,t,delay);
const ring = (x,y,c) => `<circle class="ring" cx="${x}" cy="${y}" r="11" stroke="${c}" stroke-width="2" fill="none"/>`;

const motion = `<style>
@keyframes move { from {stroke-dashoffset:8} to {stroke-dashoffset:-112} }
@keyframes echo { 0%,15% {r:10px;opacity:0} 28% {opacity:.9} 67%,100% {r:32px;opacity:0} }
@keyframes type { 0%,70% {width:202px} 79%,81% {width:0} 99%,100% {width:202px} }
.travel {animation:move 5s linear infinite}
.ring {animation:echo 4s ease-out infinite}
.typed {animation:type 11s steps(10,end) infinite}
@media (prefers-reduced-motion:reduce){.travel,.ring,.typed{animation:none}.travel{display:none}}
</style>`;

function save(id,title,w,h,art,hero=false) {
  const css = hero ? `<style>
@keyframes move {from{stroke-dashoffset:8}to{stroke-dashoffset:-112}}
@keyframes flash {0%,55%,100%{opacity:.06} 72%{opacity:.95}}
.travel {animation:move 3.2s linear infinite}
.spark {animation:flash 3.2s ease-in-out infinite}
@media (prefers-reduced-motion: reduce){.travel,.spark{animation:none;display:none}}
</style>` : motion;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-labelledby="title">
<title id="title">${escape(title)}</title>
<defs>
<linearGradient id="ink" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#b5a6ff"/><stop offset=".52" stop-color="#7cacff"/><stop offset="1" stop-color="#59f2d5"/></linearGradient>
<linearGradient id="field"><stop stop-color="#939cff" stop-opacity="0"/><stop offset=".16" stop-color="#939cff" stop-opacity="0"/><stop offset=".39" stop-color="#939cff"/><stop offset="1" stop-color="#5ee7e2"/></linearGradient>
<radialGradient id="night" cx="${hero?'.80':'.16'}" cy=".45" r="${hero?'.56':'.33'}">
<stop stop-color="${hero?'#233461':'#17253f'}"/><stop offset="1" stop-color="#0b101a"/>
</radialGradient>
<clipPath id="crop"><rect width="${w}" height="${h}" rx="17"/></clipPath>
</defs>
${css}
<g clip-path="url(#crop)" stroke-linejoin="round" stroke-linecap="round">
<rect width="${w}" height="${h}" fill="url(#night)"/>
${art}
<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" stroke="#283448" stroke-width="2" fill="none"/>
</g></svg>\n`;
  writeFileSync(`${dir}/${id}.svg`,svg);
  // Serve a still image even in browsers that ignore media features within embedded SVGs.
  const still = svg.replace(css,'').replace(/<circle class="spark"[^>]*\/>/g,'').replace(/<path [^>]*class="travel"[^>]*\/>/g,'')
    .replace(/<circle class="ring"[^>]*\/>/g,'');
  writeFileSync(`${dir}/${id}-still.svg`,still);
}

// The server and brain artwork is embedded so GitHub only needs the SVG itself.
const illustration = readFileSync(`${dir}/neural.jpg`).toString('base64');
const colors = ['#55b5ff','#ae91ff','#39e2d0','#ffc16d'];
const inputs = ['Python','TypeScript','SQL','C++'];
const outputs = ['Backend APIs','ML models','Data pipelines','Dev tools'];
const symbols = [
  'M-13 -10 L-3 0 -13 10 M1 10 H14',
  'M-8 -8 L-16 0 -8 8 M8 -8 L16 0 8 8 M3 -13 L-3 13',
  'M-12 -9 A12 5 0 1 0 12 -9 A12 5 0 1 0 -12 -9 V9 A12 5 0 0 0 12 9 V-9 M-12 0 A12 5 0 0 0 12 0',
  'M0 -14 L13 -7 V7 L0 14 -13 7 V-7 Z M-13 -7 L0 0 13 -7 M0 0 V14',
  'M-8 -13 H8 Q12 -13 12 -9 V-3 H-12 V-9 Q-12 -13 -8 -13 Z M-12 3 H12 V9 Q12 13 8 13 H-8 Q-12 13 -12 9 Z M-7 -8 h2 M-7 8 h2',
  'M-7 -9 L5 -3 M-7 9 L5 3 M-14 -10 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M-14 10 a4 4 0 1 0 8 0 a4 4 0 1 0 -8 0 M4 0 a5 5 0 1 0 10 0 a5 5 0 1 0 -10 0',
  'M-14 -12 H-5 V-3 H-14 Z M5 3 H14 V12 H5 Z M-5 -8 H5 Q10 -8 10 -3 V2 M-14 8 H-3 M-7 4 L-3 8 -7 12',
  'M-12 7 L0 -5 A9 9 0 0 1 11 -14 L5 -8 10 -3 16 -9 A9 9 0 0 1 5 0 L-7 12 Q-13 17 -15 11 Z'
];

function label(x,y,i,right) {
  const c=colors[i], w=right?244:210;
  return `<g transform="translate(${x} ${y})">
<rect y="-29" width="${w}" height="58" rx="11" fill="${c}" fill-opacity=".13" stroke="${c}" stroke-opacity=".58" stroke-width="1.5"/>
<rect y="-29" width="57" height="58" rx="11" fill="${c}" fill-opacity=".14"/>
<g transform="translate(28 0)">${line(symbols[i+(right?4:0)],c,2.5)}</g>
${text((right?outputs:inputs)[i],71,9,24,white)}</g>`;
}

function connection(d,c,i,arrow=false) {
  return line(d,c,8,'opacity=".14" filter="url(#blur)"')+line(d,c,2.4,'opacity=".94"')+
    pulse(d,white,3.2,.3+i*.58,3.6)+(arrow?line(arrow,c,2.8):'');
}

function neuralArt(x,y,width) {
  // Coordinates follow the three most visible optical fibers on the original 1902 x 827 plate.
  const paths = [
    'M612 245 C754 261 785 397 1006 320',
    'M613 325 C760 314 825 460 1033 390',
    'M614 545 C754 530 821 362 1053 451'
  ];
  const sparks=[[1092,333],[1342,300],[1506,110],[1377,450],[1575,355],[1643,312],[1148,456]];
  return `<g transform="translate(${x} ${y}) scale(${width/1902})">
<image width="1902" height="827" href="data:image/jpeg;base64,${illustration}" mask="url(#fade)"/>
${paths.map((d,i)=>pulse(d,'#ffffff',3.2,1.05+i*.78,5)).join('\n')}
${sparks.map(([px,py],i)=>`<g transform="translate(${px} ${py})"><circle class="spark" r="18" fill="#fff" opacity=".12" filter="url(#bloom)" style="animation-delay:-${i*.43}s"/></g>`).join('\n')}
</g>`;
}

function hero(mobile) {
  const [w,h]=mobile?[840,758]:[1320,522];
  const defs = `<defs>
<filter id="blur" x="-50%" y="-100%" width="200%" height="300%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="bloom" x="-150%" y="-150%" width="400%" height="400%"><feGaussianBlur stdDeviation="9"/></filter>
<linearGradient id="edges"><stop stop-color="black"/><stop offset=".055" stop-color="white"/><stop offset=".955" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
<linearGradient id="ends" x2="0" y2="1"><stop stop-color="black"/><stop offset=".06" stop-color="white"/><stop offset=".94" stop-color="white"/><stop offset="1" stop-color="black"/></linearGradient>
<mask id="vertical"><rect width="1902" height="827" fill="url(#ends)"/></mask>
<mask id="fade"><rect width="1902" height="827" mask="url(#vertical)" fill="url(#edges)"/></mask>
<radialGradient id="sky" cx=".52" cy="0" r=".93"><stop stop-color="#081c32"/><stop offset=".40" stop-color="#010b1c"/><stop offset="1" stop-color="#010916"/></radialGradient>
</defs>
<rect width="${w}" height="${h}" fill="url(#sky)"/>`;
  const header = mobile ?
    heading('Zaid Mayyalleh',36,92,81,755)+text('Backend Engineering  /  Applied AI',40,150,38,ice):
    heading('Zaid Mayyalleh',38,81,70,635)+text('Backend Engineering  /  Applied AI',42,132,31,ice)+
    text('@zaidmoen',1131,70,28,mint,true)+text('Palestine',1176,112,25,ice)+
    line('M1151 112 Q1140 98 1140 93 A11 11 0 1 1 1162 93 Q1162 98 1151 112 Z',ice,2.3)+dot(1151,93,2,ice,ice);
  const desktop = () => neuralArt(258,147,778)+repeat(4,i=>{
    const y=212+i*78;
    const dest=263+i*47;
    const sx=[940,977,956,914][i],sy=[261,309,352,389][i];
    return connection(`M248 ${y} C294 ${y} 286 ${dest} 332 ${dest}`,colors[i],i)+
      connection(`M${sx} ${sy} C1014 ${sy} 994 ${y} 1028 ${y}`,colors[i],i+2,`M1019 ${y-7} l9 7 -9 7`)+
      label(38,y,i,false)+label(1038,y,i,true);
  });
  const phone = () => neuralArt(8,247,824)+repeat(4,i=>{
    const cx=111+i*206, c=colors[i];
    const ax=96+i*55, bx=538+i*57;
    const top=[313,288,290,303][i], bottom=[473,491,527,520][i];
    return connection(`M${cx} 244 C${cx} 272 ${ax} 254 ${ax} ${top}`,c,i)+
      connection(`M${bx} ${bottom} C${bx} 599 ${cx} 566 ${cx} 622`,c,i+1)+
      repeat(2,j=>`<g transform="translate(${cx} ${j?652:216})"><rect x="-98" y="-28" width="196" height="56" rx="12" stroke="${c}" stroke-opacity=".55" fill="${c}" fill-opacity=".14"/>
<text text-anchor="middle" y="10" font-size="32" fill="${white}" font-family="Arial,sans-serif">${(j?['APIs','ML models','Pipelines','Dev tools']:inputs)[i]}</text></g>`);
  })+text('@zaidmoen',32,733,28,mint,true)+text('Palestine',689,733,28,ice);
  save(mobile?'hero-mobile':'hero','Zaid Mayyalleh · Backend engineering and applied AI · Palestine',w,h,
    defs+header+(mobile?phone():desktop()),true);
}

function water() {
  const graph = [
    'M35 105 H82 L121 66 H179 L220 107 H286',
    'M82 105 L123 146 H180 L220 107',
    'M121 66 V32 H238 L270 64',
    'M123 146 V180 H232 L266 146',
    'M179 66 V146'
  ];
  return graph.map((d,i)=>track(d,i%2?lilac:mint,4+i*.3,1+i*.85)).join('')+
    [[35,105],[82,105],[121,66],[179,66],[220,107],[286,107],[123,146],[180,146],[270,64],[266,146]].map(([x,y])=>dot(x,y,6,mint)).join('')+
    ring(220,107,'#ffb588')+dot(220,107,10,'#ffd3a4','#ff9964');
}
function release() {
  const routes=['M26 92 H289','M82 92 C113 92 98 36 133 36 H194 C230 36 212 92 250 92',
    'M82 92 C113 92 98 157 133 157 H238'];
  return routes.map((d,i)=>track(d,[ice,mint,lilac][i],5.3,i===1?4.7:1)).join('')+
    [38,82,250,289].map(x=>dot(x,92,7,ice)).join('')+
    dot(152,36,8,mint,mint)+dot(152,157,8,lilac,lilac)+
    text('B',144,23,22,mint,true)+text('A',144,193,22,lilac,true)+
    line('M226 142 V172 M238 142 V172',lilac,4);
}
function merge() {
  return track('M34 105 H72 C111 105 92 48 135 48 H208 L265 105',mint,4,0)+
    track('M72 105 C111 105 92 162 135 162 H208 L265 105',lilac,4,.26)+
    dot(34,105,6,ice)+dot(72,105,7,ice)+[135,197].map(x=>dot(x,48,7,mint)+dot(x,162,7,lilac)).join('')+
    '<rect x="242" y="76" width="48" height="58" rx="6" fill="#112139" stroke="#cdd9ff" stroke-width="3"/>'+
    line('M253 92 H278 M253 105 H271 M253 118 H278',mint,3)+
    line('M168 78 v54 M154 93 h28 M154 117 h28','#7c8eae',2,'stroke-dasharray="2 6"');
}
function split() {
  const grid=(x,y,n,m,color) => repeat(n*m,k=>`<rect x="${x+k%n*17}" y="${y+Math.floor(k/n)*17}" width="12" height="12" rx="2.5" fill="${color}" opacity="${[.55,1,.78,.38,.65][k%5]}"/>`);
  return grid(21,49,4,7,lilac)+
    track('M101 105 C153 105 140 66 186 66 H202',mint,4.8,0)+
    track('M101 105 C153 105 140 159 186 159 H202',lilac,4.8,1)+
    grid(216,26,5,5,mint)+grid(216,137,5,3,lilac);
}

const projects = [
  ['flowguard','APEX FlowGuard','Flags pressure drops that may indicate water leaks.','FastAPI   /   WNTR   /   React',water],
  ['release','Library Release Orchestrator','Checks dependencies before releasing changes out of order.','Python   /   Git   /   CLI',release],
  ['merge','MergeWitness','Shows which files changed on both branches.','Rust   /   Git   /   JSON',merge],
  ['telecom','TelecomGuard AI','Prepares churn data for model comparison.','Django REST Framework   /   scikit-learn',split]
];

function project([id,name,summary,stack,graphic],mobile) {
  const [w,h]=mobile?[720,368]:[1120,222];
  const x=mobile?34:365;
  const title=mobile?72:68;
  const start=mobile?148:115;
  const words=summary.split(' ');
  const rows=[''];
  for(const word of words) {
    if((rows.at(-1)+' '+word).length>(mobile?22:62)) rows.push('');
    rows[rows.length-1]=(rows.at(-1)+' '+word).trim();
  }
  const arrow=`<g transform="translate(${w-68} ${title-26})">${line('M0 24 L24 0 M1 0 H24 V23',ice,3.3)}</g>`;
  save(id+(mobile?'-mobile':''),name+' — '+summary,w,h,
    `<g transform="translate(${mobile?'389 95':'13 6'})">${graphic()}</g>
${heading(name,x-1,title,mobile?46:41,w-x-100)}
${rows.map((s,i)=>text(s,x,start+i*39,mobile?31:25,ice)).join('\n')}
${text(stack,x,mobile?324:179,mobile?27:22,mint,true)}
${arrow}`);
}
for(const mobile of [false,true]) {
  hero(mobile);
  projects.forEach(p=>project(p,mobile));
}
