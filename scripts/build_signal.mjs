// Run from the repository root. Build instructions are in docs/visual-identity.md.
import { mkdirSync, writeFileSync } from 'node:fs';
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
${motion}
<g clip-path="url(#crop)" stroke-linejoin="round" stroke-linecap="round">
<rect width="${w}" height="${h}" fill="url(#night)"/>
${art}
<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" stroke="#283448" stroke-width="2" fill="none"/>
</g></svg>\n`;
  writeFileSync(`${dir}/${id}.svg`,svg);
  // Serve a still image even in browsers that ignore media features within embedded SVGs.
  const still = svg.replace(motion,'').replace(/<path [^>]*class="travel"[^>]*\/>/g,'')
    .replace(/<circle class="ring"[^>]*\/>/g,'');
  writeFileSync(`${dir}/${id}-still.svg`,still);
}

// A single continuous folded Z, with parallel tracks on the upper face.
function monogram() {
  const face = 'M-112 -129 H130 V-76 L-47 68 H130 V125 H-130 V72 L47 -72 H-112 Z';
  const lanes = repeat(7,i=>{
    const j=i-3;
    const d=`M-112 ${-100+j*7} H${120-j*2} L${-122-j*2} ${97+j*7} H130`;
    return line(d,'#0a1a40',2,'opacity=".5"') + (i%2===0 ? pulse(d,'#f4ffff',5.6,0.25+i*.23,4) : '');
  });
  return `<g transform="skewX(-9)">
${repeat(12,i=>`<path transform="translate(${(i-12)*2} ${(12-i)*3})" d="${face}" fill="#0e1a34" stroke="url(#ink)" stroke-width="1.2" stroke-opacity="${i%4===0?.95:.48}"/>`)}
<path d="${face}" fill="url(#ink)" stroke="#c7e7ff" stroke-width="1.8"/>
${lanes}
</g>`;
}

function hero(mobile) {
  const [w,h]=mobile?[720,462]:[1120,438];
  const ribbon = repeat(32,i=>{
    const d=`M-430 ${60+i*6} C-225 ${60+i*8} -305 ${-215+i*7} -96 ${-166+i*5} S130 ${234-i*9} 385 ${98-i*12}`;
    return line(d,'url(#field)',1.1,`opacity="${(.09+.24*Math.sin(Math.PI*i/31)).toFixed(2)}"`);
  });
  const x=mobile?38:58;
  const top=mobile?115:127;
  const size=mobile?83:108;
  const gap=mobile?81:103;
  const role=mobile?288:302;
  const bottom=mobile?398:379;
  const command = `<clipPath id="typing"><rect class="typed" x="0" y="-36" width="260" height="50"/></clipPath>
${line('M0 -17 L10 -8 L0 1',mint,3)}
<g clip-path="url(#typing)">${text('@zaidmoen',25,0,mobile?30:24,mint,true)}</g>`;
  save(mobile?'hero-mobile':'hero','Zaid Mayyalleh · Backend engineering and applied AI · Palestine',w,h,
    `<g transform="translate(${mobile?'584 124) scale(.65':'853 206) scale(1.08'})">${ribbon}${monogram()}</g>
${heading('Zaid',x-4,top,size,w*.46)}
${heading('Mayyalleh',x-4,top+gap,size,mobile?378:550)}
${text('Backend engineering & applied AI',x,role,mobile?34:31,white)}
${line(`M${x} ${bottom-53} H${mobile?682:555}`,'#33415a',1.5)}
<g transform="translate(${x} ${bottom})">${command}</g>
<g transform="translate(${mobile?483:406} ${bottom-9})">
${line('M0 11 Q-10 0 -10 -5 A10 10 0 1 1 10 -5 Q10 0 0 11 Z',lilac,2.4)}
${dot(0,-5,2,lilac,lilac)}${text('Palestine',22,9,mobile?30:23,ice)}</g>`,true);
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
