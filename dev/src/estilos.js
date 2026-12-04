/* ===== estilos exclusivos del caso diario =====
   acuarela, plano de arquitecto, grabado de periódico, gótico de terror y western.
   Cada uno: entrada en BT (plano), conversión de colores de suelos (fx) y de objetos (furn),
   definiciones y capas extra sobre el plano (defs, post) y rótulo de las zonas (PILLS). */
const DAILY_STYLES=['acuarela','plano','grabado','gotico','western'];
const hueTo=(h,t,k)=>{const d=((t-h+540)%360)-180;return(h+d*k+360)%360};
const capW=s=>s.charAt(0).toUpperCase()+s.slice(1);
const clamp01=v=>Math.max(0,Math.min(1,v));
const hx=f=>m=>{const[h,s,l]=hex2hsl(m);const r=f(h,s,l);return hsl2hex(r[0],clamp01(r[1]),clamp01(r[2]))};
const paperF=(id,c,fq,op)=>`<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="${fq}" numOctaves="3" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 ${c[0]}  0 0 0 0 ${c[1]}  0 0 0 0 ${c[2]}  0 0 0 -${op} ${op*.75}"/></filter>`;
const vign=(id,c,o)=>`<radialGradient id="${id}" cx="50%" cy="50%" r="72%"><stop offset="55%" stop-color="${c}" stop-opacity="0"/><stop offset="100%" stop-color="${c}" stop-opacity="${o}"/></radialGradient>`;
const LBL=(t,cx,cy,font,size,fill,extra='')=>`<text x="${cx}" y="${cy+size*.36}" text-anchor="middle" font-family="${font}" font-size="${size}" fill="${fill}"${extra}>${t}</text>`;
Object.assign(BT,{
acuarela:{ink:'#4a3b52',frame:'#f7f0e3',frameLine:'#b9a68e',wall:'#5b4a63',wallLine:null,overlay:['#f3e2c8',.14],grain:0,sat:1,pill:'brush',door:'#c97b63',mark:'#c0504d',font:'Caveat,cursive',zone:'#fffaf0',gf:'wc',
  fx:hx((h,s,l)=>[h,s*.75,.34+l*.62]),bgfx:hx((h,s,l)=>[h,s*.35,.7+l*.25]),furn:hx((h,s,l)=>[h,s*.85,.18+l*.78]),
  defs:u=>`<filter id="${u}wc" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G"/></filter>${paperF(u+'pp',[.55,.42,.32],.018,1.7)}`,
  post:(u,S)=>`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" filter="url(#${u}pp)" opacity=".55" style="mix-blend-mode:multiply"/>`},
plano:{markHalo:'#0d2a4f',ink:'#e8f1ff',frame:'#123a6b',frameLine:'#e8f1ff',wall:'#e8f1ff',wallLine:null,overlay:null,grain:0,sat:1,pill:'blue',door:'#e8f1ff',mark:'#ffd23f',font:'Architects Daughter,Courier New,monospace',zone:'#e8f1ff',
  fx:hx((h,s,l)=>[212,.55,.24+l*.14]),bgfx:hx((h,s,l)=>[214,.6,.12+l*.05]),furn:hx((h,s,l)=>[hueTo(h,208,.85),.42+s*.15,.3+l*.32]),
  defs:u=>`<pattern id="${u}grid" width="60" height="60" patternUnits="userSpaceOnUse"><path d="M12 0v60M24 0v60M36 0v60M48 0v60M0 12h60M0 24h60M0 36h60M0 48h60" stroke="#e8f1ff" stroke-opacity=".09" stroke-width="1"/><path d="M0 0h60v60" fill="none" stroke="#e8f1ff" stroke-opacity=".2" stroke-width="1.2"/></pattern>`,
  post:(u,S)=>`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${u}grid)"/><path d="M0 -14h${S}M0 -18v8M${S} -18v8" stroke="#e8f1ff" stroke-width="1.2" opacity=".7"/>`},
grabado:{ink:'#141414',frame:'#f1ece1',frameLine:'#141414',wall:'#141414',wallLine:null,overlay:null,grain:0,sat:0,pill:'news',door:'#141414',mark:'#141414',font:'Old Standard TT,Georgia,serif',zone:'#141414',
  fx:hx((h,s,l)=>[h,s,.5+l*.46]),bgfx:hx((h,s,l)=>[h,s,.86+l*.1]),furn:hx((h,s,l)=>[h,s,(l-.5)*1.35+.5]),
  defs:u=>`<pattern id="${u}hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0v5" stroke="#141414" stroke-width="1.1"/></pattern><pattern id="${u}dots" width="6" height="6" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#141414"/></pattern>`,
  post:(u,S)=>`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${u}hatch)" opacity=".16" style="mix-blend-mode:multiply"/><rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${u}dots)" opacity=".07"/>`},
gotico:{ink:'#0d0a10',frame:'#0d0a10',frameLine:'#7a1f2b',wall:'#0d0a10',wallLine:'#7a1f2b',overlay:['#2a1f3a',.25],grain:0,sat:1,pill:'gothic',door:'#7a1f2b',mark:'#d1263b',font:'Pirata One,Georgia,serif',zone:'#c9b8d8',
  fx:hx((h,s,l)=>[hueTo(h,265,.5),s*.38,.08+l*.48]),bgfx:hx((h,s,l)=>[hueTo(h,265,.6),s*.3,.04+l*.16]),furn:hx((h,s,l)=>[hueTo(h,260,.35),s*.55,.12+l*.6]),
  defs:u=>`${vign(u+'vg','#000',.75)}${paperF(u+'fog',[.55,.62,.55],.012,1.2)}`,
  post:(u,S)=>`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" filter="url(#${u}fog)" opacity=".35"/><rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${u}vg)"/>`},
western:{ink:'#3b2414',frame:'#3b2414',frameLine:'#d9a35b',wall:'#3b2414',wallLine:'#d9a35b',overlay:['#e8b46a',.16],grain:.4,sat:1,pill:'wood',door:'#d9a35b',mark:'#a8321c',font:'Rye,Georgia,serif',zone:'#fff3d6',
  fx:hx((h,s,l)=>h>165&&h<255?[h,s*.4,.3+l*.55]:[hueTo(h,34,.7),.22+s*.35,.3+l*.58]),bgfx:hx((h,s,l)=>h>165&&h<255?[h,s*.45,.32+l*.5]:[38,.38,.62+l*.25]),furn:hx((h,s,l)=>h>165&&h<255?[h,s*.5,.1+l*.82]:[hueTo(h,28,.5),s*.7+.08,.1+l*.82]),
  defs:u=>`${vign(u+'vg','#3b2414',.55)}${paperF(u+'dust',[.55,.38,.2],.025,1.5)}`,
  post:(u,S)=>`<rect x="-4" y="-4" width="${S+8}" height="${S+8}" filter="url(#${u}dust)" opacity=".4" style="mix-blend-mode:multiply"/><rect x="-4" y="-4" width="${S+8}" height="${S+8}" fill="url(#${u}vg)"/>`}});
Object.assign(PILLS,{
brush:(t,cx,cy,k)=>{const w=t.length*9.5+26;return`<path d="M${cx-w/2} ${cy+2}c4-13 ${w*.3}-14 ${w/2} -12s${w*.42}-2 ${w/2} 9-${w*.35} 13-${w/2} 12-${w*.45} 3-${w/2}-9z" fill="#fffaf0" opacity=".88"/><path d="M${cx-w/2+8} ${cy+9}q${w/2} 6 ${w-16} -1" stroke="#c97b63" stroke-width="2" fill="none" opacity=".6"/>`+LBL(capW(t.toLowerCase()),cx,cy,'Caveat,cursive',21,'#4a3b52',' font-weight="700"')},
blue:(t,cx,cy)=>{const w=t.length*9.4+20;return`<rect x="${cx-w/2}" y="${cy-10}" width="${w}" height="20" fill="#123a6b" stroke="#e8f1ff" stroke-width="1.2"/><path d="M${cx-w/2-6} ${cy}h4M${cx+w/2+2} ${cy}h4" stroke="#e8f1ff" stroke-width="1.2"/>`+LBL(t,cx,cy,'Architects Daughter,Courier New,monospace',13,'#e8f1ff',' letter-spacing="1.2"')},
news:(t,cx,cy)=>{const w=t.length*9+18;return`<rect x="${cx-w/2}" y="${cy-10}" width="${w}" height="20" fill="#141414"/><rect x="${cx-w/2+2}" y="${cy-8}" width="${w-4}" height="16" fill="none" stroke="#f1ece1" stroke-width=".8"/>`+LBL(t,cx,cy,'Old Standard TT,Georgia,serif',12.5,'#f1ece1',' font-weight="700" letter-spacing="1.4"')},
gothic:(t,cx,cy)=>{const tt=capW(t.toLowerCase()),w=tt.length*9+28;return`<path d="M${cx-w/2} ${cy-11}h${w}l-6 11 6 11h-${w}l6-11z" fill="#1a1220" stroke="#7a1f2b" stroke-width="1.6"/>`+LBL(tt,cx,cy,'Pirata One,Georgia,serif',18,'#e8d9c0')},
wood:(t,cx,cy,k)=>{const w=t.length*10.5+24;return`<g transform="rotate(${(k%3)-1} ${cx} ${cy})"><rect x="${cx-w/2}" y="${cy-11}" width="${w}" height="22" rx="2" fill="#8a5a32" stroke="#3b2414" stroke-width="2"/><path d="M${cx-w/2+3} ${cy-3}h${w-6}M${cx-w/2+3} ${cy+5}h${w*.6}" stroke="#6e4426" stroke-width="1"/><circle cx="${cx-w/2+5}" cy="${cy}" r="1.6" fill="#3b2414"/><circle cx="${cx+w/2-5}" cy="${cy}" r="1.6" fill="#3b2414"/>`+LBL(t,cx,cy,'Rye,Georgia,serif',11.5,'#f6e3c0')+'</g>'}});
{const prev=setBoardTheme;setBoardTheme=function(t){if(!DAILY_STYLES.includes(t))return prev(t);const F=BT[t].furn,f=s=>s.replace(/#[0-9a-fA-F]{6}\b/g,m=>m.toLowerCase()===INK?m:F(m));
  for(const k in OB)OB[k][4]=f(ORIG.OB[k]);for(const k in DECO)DECO[k]=f(ORIG.DECO[k]);for(const k in WICON)WICON[k]=f(ORIG.WICON[k])}}
