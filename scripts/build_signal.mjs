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

// One bent strip. The two returns sit behind the diagonal face.
function monogram() {
  const cap = 'M-123 -62 L-94 -101 Q-89 -108 -78 -108 H98 Q120 -108 120 -89 L78 -50 H-117 Q-131 -50 -123 -62 Z';
  const fold = 'M98 -108 Q119 -108 120 -90 Q122 -78 108 -65 L-67 91 Q-85 108 -98 108 Q-119 108 -120 90 Q-122 78 -108 65 L67 -91 Q85 -108 98 -108 Z';
  const rim = 'M-91 -104 Q-87 -108 -78 -108 H98 Q119 -108 120 -90 Q122 -78 108 -65 L-67 91 Q-85 108 -98 108';
  return `<defs>
<linearGradient id="top" x1="0" x2="1" y2=".3">
 <stop stop-color="#dedfff"/><stop offset=".25" stop-color="#a89dff"/><stop offset=".6" stop-color="#6564dd"/><stop offset=".86" stop-color="#242d82"/>
</linearGradient>
<linearGradient id="base" x1="0" x2="1" y2=".4">
 <stop stop-color="#b3fff5"/><stop offset=".29" stop-color="#52dfd4"/><stop offset=".62" stop-color="#138caa"/><stop offset=".9" stop-color="#183869"/>
</linearGradient>
<linearGradient id="bend" x1=".14" y1="1" x2=".84" y2="0">
 <stop stop-color="#78f6ee"/><stop offset=".18" stop-color="#4ed9e9"/><stop offset=".46" stop-color="#5393f9"/><stop offset=".74" stop-color="#9c9bff"/><stop offset=".94" stop-color="#cbd4ff"/><stop offset="1" stop-color="#eceaff"/>
</linearGradient>
<linearGradient id="specular" x1="0" y1="0" x2="1" y2="1">
 <stop stop-color="#ffffff" stop-opacity="0"/><stop offset=".43" stop-color="#d9ffff" stop-opacity=".05"/>
 <stop offset=".49" stop-color="#e3faff" stop-opacity=".38"/><stop offset=".5" stop-color="#ffffff" stop-opacity=".44"/>
 <stop offset=".502" stop-color="#2548a8" stop-opacity=".1"/><stop offset=".58" stop-color="#1b437e" stop-opacity=".17"/>
</linearGradient>
<clipPath id="mark"><path d="${cap}"/><path d="${fold}"/><path d="${cap}" transform="rotate(180)"/></clipPath>
<filter id="sheen" x="-45%" y="-45%" width="190%" height="190%"><feGaussianBlur stdDeviation="18"/></filter>
<filter id="shadow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="12"/></filter>
</defs>
<g transform="skewX(-6)">
<g fill="#020716" opacity=".7" transform="translate(0 14)" filter="url(#shadow)"><path d="${cap}"/><path d="${fold}"/><path d="${cap}" transform="rotate(180)"/></g>
<path d="${cap}" fill="url(#top)"/><path d="${cap}" transform="rotate(180)" fill="url(#base)"/>
${line('M-119 -51 H36 M119 51 H-36','#d0f8ff',1,'opacity=".38"')}
<path d="${fold}" fill="url(#bend)"/><path d="${fold}" fill="url(#specular)"/>
${line('M-91 -104 Q-87 -108 -78 -108 H98 Q119 -108 120 -90 Q122 -78 108 -65 L-67 91 M91 104 Q87 108 78 108 H-98 Q-119 108 -120 90 Q-122 78 -108 65 L67 -91','#edffff',1.25,'opacity=".67"')}
${pulse(rim,'#ffffff',6.4,1,2.5)}
<g clip-path="url(#mark)" opacity=".58">
<g filter="url(#sheen)">${pulse('M-145 -79 H69 Q100 -79 76 -54 L-76 77 Q-80 80 -63 80 H155','#faffff',6.4,1,60)}</g>
</g>
</g>`;
}

function hero(mobile) {
  const [w,h]=mobile?[720,404]:[1120,356];
  const [cx,cy,k]=mobile?[559,125,.81]:[882,178,1.03];
  const x=mobile?38:64;
  const info=mobile?351:269;
  const role=mobile?269:191;
  const field=repeat(26,i=>{
    const d=`M-395 ${200+i*5} C-198 ${190-i*3} -230 ${-108-i*8} -9 ${-58-i*3} S189 ${264-i*10} 371 ${-179-i*5}`;
    return line(d,'url(#mist)',.9,`opacity="${(.08+.28*Math.sin(Math.PI*i/26)).toFixed(2)}"`);
  });
  const wordmark = mobile ?
    heading('Zaid',x-3,103,84,345)+heading('Mayyalleh',x-3,183,84,373):
    heading('Zaid Mayyalleh',x-4,133,83,605);
  save(mobile?'hero-mobile':'hero','Zaid Mayyalleh · Backend engineering and applied AI · Palestine',w,h,
    `<defs>
<linearGradient id="mist"><stop stop-color="#8282ff" stop-opacity="0"/><stop offset=".2" stop-color="#8887ff" stop-opacity="0"/><stop offset=".42" stop-color="#899aff"/><stop offset=".76" stop-color="#61d8ff"/><stop offset="1" stop-color="#60f4d4" stop-opacity=".4"/></linearGradient>
</defs>
<g transform="translate(${cx} ${cy}) scale(${k})">${field}${monogram()}</g>
${wordmark}
${text('Backend Engineering',x,role,mobile?34:31,ice)}
${dot(x+(mobile?346:318),role-10,2.6,mint,mint)}
${text('Applied AI',x+(mobile?371:343),role,mobile?34:31,ice)}
<g transform="translate(${x} ${info})">
${line('M0 -17 L10 -8 L0 1 M17 1 H29',mint,3)}
${text('@zaidmoen',45,0,mobile?29:23,ice,true)}
${line(`M${mobile?235:201} -21 v24`,'#46516a',1.5)}
<g transform="translate(${mobile?278:239} -9)">
${line('M0 12 Q-10 0 -10 -4 A10 10 0 1 1 10 -4 Q10 0 0 12 Z',mint,2.2)}
${dot(0,-4,2,mint,mint)}${text('Palestine',23,9,mobile?29:23,ice)}</g></g>`,true);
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
