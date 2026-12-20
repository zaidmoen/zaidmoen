import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('../',import.meta.url)))
const out='assets/final-form/'
mkdirSync(out,{recursive:true})
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let seed=130
const rand=()=> (seed=seed*16807%2147483647)/2147483647
const defs=`<defs>
<radialGradient id="halo"><stop stop-color="white"/><stop offset=".07" stop-color="#eacfff"/><stop offset=".25" stop-color="#aa68ff" stop-opacity=".87"/><stop offset=".58" stop-color="#7737ed" stop-opacity=".37"/><stop offset="1" stop-color="#472596" stop-opacity="0"/></radialGradient>
<radialGradient id="glass" cx=".38" cy=".3" r=".76"><stop stop-color="#493970"/><stop offset=".32" stop-color="#080615"/><stop offset=".66" stop-color="#110b29"/><stop offset=".89" stop-color="#7b36bd"/><stop offset=".96" stop-color="#f3ebff"/><stop offset="1" stop-color="#764ac6"/></radialGradient>
<linearGradient id="ice" x2=".8" y2="1"><stop stop-color="#70608d"/><stop offset=".42" stop-color="#fff"/><stop offset=".6" stop-color="#b29ae3"/><stop offset="1" stop-color="#502888"/></linearGradient>
<linearGradient id="fade"><stop stop-color="#080710" stop-opacity="0"/><stop offset=".4" stop-color="#ad80ff"/><stop offset=".68" stop-color="#fff"/><stop offset="1" stop-color="#9f78ff" stop-opacity="0"/></linearGradient>
<path id="star" d="M0 -16L1 -2L13 0L1 2L0 16L-1 2L-13 0L-1 -2Z" fill="white"/>
</defs>`
const css=`<style>@media(prefers-reduced-motion:no-preference){
.light{animation:breathe 4s ease-in-out infinite alternate}
.drift{animation:float 6s ease-in-out infinite alternate}
.ring{animation:spin 40s linear infinite}
.stream{stroke-dasharray:4 48;animation:run 5s linear infinite}
.ticks{animation:count 1.25s steps(10,end) both}
@keyframes count{from{transform:translateY(900px)}to{transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes run{to{stroke-dashoffset:-208}}
@keyframes float{to{transform:translateY(-8px)}}
@keyframes breathe{from{opacity:.64}to{opacity:1}}
}</style>`
const glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#halo)"/>`
const group=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`
const stars=(n,w,h)=>'<g class="light">'+seq(n,i=>`<circle cx="${Math.floor(rand()*w)}" cy="${Math.floor(rand()*h)}" r="${i%7?'.7':'1.6'}" fill="#e1c6ff" opacity="${rand().toFixed(2)}"/>`)+'</g>'
const shards=n=>'<g class="drift">'+seq(n,i=>{
 const a=rand()*6.28,r=125+rand()*152
 return `<g transform="translate(${Math.round(r*Math.cos(a))} ${Math.round(.68*r*Math.sin(a))}) rotate(${Math.round(a*57+rand()*65)}) scale(${(.23+rand()*.97).toFixed(2)})"><path d="M-29 0L21 -8L8 5Z" fill="url(#ice)"/><path d="M-29 0L21 -8L5 -1Z" fill="#100c1c" stroke="#e2d5ff" stroke-width=".65"/></g>`
})+'</g>'
function jewel(){
 return glow(0,0,180)+`<g class="ring" fill="none" stroke="#b898ee"><circle r="101" stroke-dasharray="1 7"/><circle r="94" stroke-dasharray="130 40 12 117"/><circle cy="-94" r="4" fill="white"/></g>
 <circle r="67" fill="url(#glass)" stroke="url(#ice)" stroke-width="2"/>
 <path d="M-52 -22Q-40 -65 16 -55Q-26 -42 -52 -22" fill="white" opacity=".65"/>
 <g class="light">${glow(0,0,53)}<use href="#star" transform="scale(1.8)"/></g>
 <ellipse rx="122" ry="22" transform="rotate(-22)" fill="none" stroke="url(#ice)" stroke-width="1.5"/>`+group(0,0,.57,shards(11))
}
function scene(i){
 if(i===0)return seq(27,j=>`<path d="M-260 ${j*3} C-90 ${-160+j*6} -104 ${180-j*3} 18 ${-54+j*4} S163 ${113-j*9} 267 ${-23+j*2}" fill="none" stroke="url(#fade)" stroke-width="1.6"/>`)+glow(18,-54,56)+'<use href="#star" x="18" y="-54"/>'
 if(i===1)return '<path d="M0 -120V120" stroke="white" class="stream"/>'+seq(3,j=>group(0,58-j*58,1,`<path d="M-123 0L0 -48L123 0V10L0 58L-123 10Z" fill="#24103e" stroke="#c29aff"/><path d="M-123 0L0 -48L123 0L0 48Z" fill="url(#glass)" stroke="white"/><path d="M-76 0L0 -30L76 0L0 30Z" fill="none" stroke="#cdadff"/>${glow(0,0,35)}`))
 if(i===2)return seq(2,j=>`<g transform="scale(1 ${j?-1:1})"><path d="M-205 74H-100C-28 74 -52 0 40 0H210" stroke="url(#fade)" stroke-width="7" fill="none"/><path class="stream" d="M-205 74H-100C-28 74 -52 0 40 0H210" stroke="white" stroke-width="3" fill="none"/>${group(-103,74,.27,jewel().split('<ellipse')[0])}</g>`)+group(44,0,.49,jewel().split('<ellipse')[0])
 return seq(4,j=>seq(6,k=>`<path d="M${j*88-176} ${k*36-90}${seq(4,l=>'L'+(j*88-88)+' '+(l*52-78)+' M'+(j*88-176)+' '+(k*36-90))}" fill="none" stroke="#bc88ff" opacity=".32"/>`))+seq(5,j=>seq(6,k=>glow(j*88-176,k*36-90,(k+j)%4?10:23)))
}
const text=(x,y,size,t,attrs='')=>`<text x="${x}" y="${y}" font-size="${size}" ${attrs}>${t}</text>`
function updateStars(svg) {
 const total = 230
 return svg.replace(/<g class="ticks">.*?<\/g>/, group => {
  let step = 10
  return group.replace(/>\d+<\/text>/g, () => '>' + Math.round(total * step-- / 10) + '</text>')
 }).replace('>225</text>', '>' + total + '</text>').replaceAll('n225', 'n' + total)
}
const keys=['flowguard','release','merge','telecom']
for(const mobile of [false,true]){
 const w=mobile?640:1200,suf=mobile?'-mobile':''
 const frame=(h,title,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" fill="#faf7ff" font-family="Arial,sans-serif"><title>${title}</title>${defs}<rect width="100%" height="100%" rx="16" fill="#07060e"/>${body}<rect x="1" y="1" width="${w-2}" height="${h-2}" rx="16" fill="none" stroke="#31293f" stroke-width="2"/></svg>`
 const variantSeed=seed
 for(const still of [false,true]){
 seed=variantSeed
 const name=k=>k+suf+(still?'-still':'')+'.svg'
 const old=k=>readFileSync('assets/transcendence/'+name(k),'utf8').replace(/<style>[\s\S]*?<\/style>/,'')
 const save=(k,s)=>writeFileSync(out+name(k),s.replace('</svg>',(still?'':css)+'</svg>'))
 const h=mobile?700:472,x=mobile?320:895,y=mobile?183:195
 const moon=group(x,y,1,`<g class="light">${glow(0,0,348)}</g>
 <circle r="126" stroke="#dcc8ff" opacity=".38" fill="none"/>
 <circle r="110" fill="#080611" stroke="url(#ice)" stroke-width="4"/>
 <path d="M-106 -28A110 110 0 0 1 102 -42Q-10 -196 -106 -28" fill="white"/>
 ${shards(29)}${glow(86,-69,69)}<use href="#star" transform="translate(86 -69) scale(2)"/>
 <path d="M-306 145l612 .2" stroke="url(#fade)" stroke-width="2"/>
 <g class="light">${seq(34,j=>{let a=Math.round(15+rand()*127);return `<path d="M${-a} ${148+j*3}l${a*2} .2" stroke="url(#fade)" opacity="${(1-j/36).toFixed(2)}"/>`})}</g>`)
 const a=mobile?'text-anchor="middle"':'',tx=mobile?320:57
 const ser=a+' font-family="Georgia,Liberation Serif,serif"'
 save('hero',frame(h,'Zaid Mayyalleh · Backend engineering and applied AI',stars(135,w,h)+moon+
 text(tx,mobile?426:80,17,'T R A N S C E N D E N C E',a+' fill="#ceafff"')+
 text(tx,mobile?509:204,92,'Zaid',ser)+text(tx,mobile?596:310,105,'Mayyalleh',ser+' font-style="italic"')+
 text(tx,mobile?659:398,27,'Backend engineering   /   Applied AI',a)))
 keys.forEach((k,i)=>{
 const svg=old(k)
 const labels=svg.match(/<text [^>]*>.*?<\/text>/g).join('').replaceAll('#d1aaff','#c9bcde')
 save(k,frame(mobile?376:260,k,group(mobile?513:956,mobile?102:130,mobile?.44:.92,glow(0,0,206)+'<g class="drift">'+scene(i)+'</g>')+labels+`<path d="M${w-54} 40l18 -18h-16m16 0v16" stroke="#d2c1ef" stroke-width="2" fill="none"/>`))
 })
 let stat=updateStars(old('stats'))
 save('stats',stat.slice(0,stat.indexOf('<g transform')).replace('#0c0914','#07060e')+defs+group(mobile?280:600,mobile?159:165,1,jewel()+`<circle r="55" fill="#100922" stroke="#c8a5ff" stroke-width="1.4"/><text y="9" text-anchor="middle" font-family="Arial,sans-serif" font-weight="700" font-size="49" fill="#fff">A−</text><text y="31" text-anchor="middle" font-family="Arial,sans-serif" font-size="12" letter-spacing="2" fill="#dbc4ff">RANK</text>`)+stat.slice(stat.indexOf('<text')))
 save('stack',old('stack').replace('#090711','#07060e'))
 save('footer',frame(152,'Beyond the limits of perception.',stars(50,w,152)+group(0,80,.68,shards(12))+group(w,80,.68,shards(12))+text(w/2,89,mobile?31:44,'Beyond the limits of perception.','text-anchor="middle" font-family="Georgia,serif" font-style="italic"')))
 }
}
