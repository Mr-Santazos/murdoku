const canStand=o=>!o||OB[o][3]===1;
const BLOCKISH=o=>!o||OB[o][3]===0;
const STAND=Object.keys(OB).filter(o=>OB[o][3]);
// piezas pintadas por los autores en el creador de casos: se registran en OB con la clave u_<id>.
// d=[nombre, "un X", "ningún X", se puede pisar, plural]. No cambia nada de los casos que no las usan.
function regPiece(k,d){if(!OB[k])OB[k]=[d[0],d[1],d[2],d[3]?1:0,''];else{OB[k][0]=d[0];OB[k][1]=d[1];OB[k][2]=d[2];OB[k][3]=d[3]?1:0}
  const i=STAND.indexOf(k);if(OB[k][3]&&i<0)STAND.push(k);else if(!OB[k][3]&&i>=0)STAND.splice(i,1);if(d[4])NOCOUNT.add(k);else NOCOUNT.delete(k)}

// habitaciones: n=[artículo, nombre en frase, etiqueta], f=suelo, c=colores, b=muebles que bloquean {tipo:máximo}, s=muebles pisables {tipo:máximo}
const THEMES={
cocina:{must:['fogon'],n:['la','cocina','Cocina'],f:'checker',c:['#f6efe8','#e3c4c9'],b:{fogon:1,nevera:1,encimera:2,mesa:1,planta:1},s:{silla:3,alfombra:1}},
salon:{must:['piano'],n:['el','salón','Salón'],f:'checker',c:['#eadcf0','#d0b8e0'],b:{piano:1,radio:1,chimenea:1,estanteria:1,mesa:1,planta:2},s:{sillon:3,alfombra:2}},
dormitorio:{n:['el','dormitorio principal','Dormitorio'],f:'planks',c:['#c9848f','#a8646f'],b:{armario:1,comoda:1,mesita:2,planta:1,estanteria:1},s:{cama:1,alfombra:2,sillon:1}},
bano:{must:['banera'],n:['el','baño','Baño'],f:'tiles',c:['#f3d3e0','#e3a6c0'],b:{banera:1,lavabo:1,inodoro:1,planta:1},s:{alfombra:2}},
biblioteca:{n:['la','biblioteca','Biblioteca'],f:'planks',c:['#a06e5a','#7f5444'],b:{estanteria:3,mesa:1,globo:1,planta:1},s:{sillon:2,alfombra:2}},
estudio:{n:['el','estudio','Estudio'],f:'diamond',c:['#9ea9e0','#bfc8f0'],b:{escritorio:1,cajafuerte:1,estanteria:2,planta:1},s:{silla:2,alfombra:1}},
invernadero:{n:['el','invernadero','Invernadero'],f:'tiles',c:['#c4e0b2','#94c47e'],b:{planta:4,macetero:1,fuente:1},s:{silla:2}},
garaje:{n:['el','garaje','Garaje'],f:'concrete',c:['#cfcbc8','#a9a4a0'],b:{banco:1,cajas:2,barril:2,estanteria:1},s:{silla:1}},
atico:{n:['el','ático','Ático'],f:'planks',c:['#dcb98f','#bf986b'],b:{baul:2,cajas:2,maniqui:1,estanteria:1},s:{sillon:1,alfombra:1}},
comedor:{n:['el','comedor','Comedor'],f:'checker',c:['#f2cdd6','#dea0b0'],b:{mesa:2,aparador:1,planta:2},s:{silla:4,alfombra:1}},
invitados:{n:['el','cuarto de invitados','Cuarto de invitados'],f:'tiles',c:['#f6caa8','#e8ad84'],b:{estanteria:1,mesita:1,comoda:1,planta:1},s:{cama:2,sillon:1}},
// tren
loco:{must:['caldera'],n:['la','locomotora','Locomotora'],f:'metal',c:['#8f8a94','#6c6773'],b:{caldera:1,carbon:2},s:{}},
equipajes:{n:['el','furgón de equipajes','Equipajes'],f:'planks',c:['#9b7556','#7f5c40'],b:{maletas:2,baul:2,cajas:1},s:{}},
cochecama:{n:['el','coche cama','Coche cama'],f:'carpet',c:['#8e2f3c','#c9a14a'],b:{lavabo:1,maletas:1,mesita:1},s:{cama:2,sillon:1}},
restaurante:{must:['mesa'],n:['el','vagón restaurante','Restaurante'],f:'checker',c:['#f6efe8','#d7c0a8'],b:{mesa:2,barra:1,planta:1},s:{silla:4}},
salontren:{n:['el','coche salón','Coche salón'],f:'planks',c:['#b07a54','#8f5f3e'],b:{piano:1,radio:1,billar:1,planta:2},s:{sillon:4,alfombra:1}},
correo:{n:['el','vagón de correo','Correo'],f:'metal',c:['#a9a4a0','#8f8a86'],b:{sacas:2,cajas:2,escritorio:1},s:{silla:1}},
// barco
camarote:{n:['el','camarote','Camarote'],f:'carpet',c:['#2f5d7c','#c9a14a'],b:{lavabo:1,armario:1,maletas:1,mesita:1},s:{cama:1,sillon:1}},
paseo:{n:['el','paseo de cubierta','Paseo'],f:'deck',c:['#e2c08e','#c9a36b'],b:{salvavidas:2,cuerda:1,planta:2},s:{hamaca:4}},
puente:{must:['timon'],n:['el','puente de mando','Puente'],f:'deck',c:['#d4b07c','#b8945f'],b:{timon:1,escritorio:1,globo:1},s:{silla:1}},
barb:{n:['el','bar','Bar'],f:'planks',c:['#7f5444','#5f3c30'],b:{barra:1,barril:1,planta:1},s:{silla:3}},
salonb:{n:['el','salón','Salón'],f:'checker',c:['#eadcf0','#d0b8e0'],b:{piano:1,mesa:1,planta:2},s:{sillon:3,alfombra:1}},
comedorb:{n:['el','comedor','Comedor'],f:'checker',c:['#f2cdd6','#dea0b0'],b:{mesa:2,aparador:1},s:{silla:4}},
maquinas:{must:['motor'],n:['la','sala de máquinas','Máquinas'],f:'metal',c:['#8f8a94','#6c6773'],b:{motor:2,barril:2,cajas:1},s:{}},
// mansión
estudioM:{must:['escritorio'],n:['el','estudio','Estudio'],f:'diamond',c:['#9ea9e0','#bfc8f0'],b:{escritorio:1,cajafuerte:1,estanteria:2,dictafono:1},s:{sillon:1,alfombra:1}},
billar:{must:['billar'],n:['la','sala de billar','Billar'],f:'planks',c:['#7f5444','#5f3c30'],b:{billar:1,reloj:1,planta:1,estanteria:1},s:{sillon:2}},
vestibulo:{n:['el','vestíbulo','Vestíbulo'],f:'checker',c:['#f4f0ea','#8d8794'],b:{reloj:1,armadura:2,planta:2},s:{alfombra:2}},
despensa:{n:['la','despensa','Despensa'],f:'tiles',c:['#e8dcc6','#c9b08a'],b:{estanteria:2,barril:2,cajas:2},s:{}},
terraza:{n:['la','terraza','Terraza'],f:'tiles',c:['#e3d6c3','#c9b8a0'],b:{planta:3,mesa:1,fuente:1},s:{hamaca:2,silla:2}}};
const HOUSE=['cocina','salon','dormitorio','bano','biblioteca','estudio','invernadero','garaje','atico','comedor','invitados'];
const MANSION=['billar','vestibulo','despensa','terraza','salon','comedor','biblioteca','cocina','dormitorio','invitados','bano'];

const NAMES=[['Adrián','m'],['Álvaro','m'],['Bruno','m'],['Carlos','m'],['César','m'],['Daniel','m'],['David','m'],['Diego','m'],['Eduardo','m'],['Enrique','m'],['Fermín','m'],['Fernando','m'],['Gonzalo','m'],['Guillermo','m'],['Héctor','m'],['Hugo','m'],['Ignacio','m'],['Iván','m'],['Javier','m'],['Jorge','m'],['Julio','m'],['Lucas','m'],['Luis','m'],['Manuel','m'],['Mario','m'],['Martín','m'],['Mateo','m'],['Miguel','m'],['Nico','m'],['Óscar','m'],['Pablo','m'],['Pedro','m'],['Raúl','m'],['Ramón','m'],['Rubén','m'],['Samuel','m'],['Sergio','m'],['Tomás','m'],['Víctor','m'],['Ana','f'],['Alba','f'],['Beatriz','f'],['Blanca','f'],['Carmen','f'],['Clara','f'],['Cristina','f'],['Diana','f'],['Elena','f'],['Eva','f'],['Gala','f'],['Gloria','f'],['Inés','f'],['Irene','f'],['Isabel','f'],['Julia','f'],['Laura','f'],['Lola','f'],['Lucía','f'],['Marta','f'],['María','f'],['Nerea','f'],['Noelia','f'],['Olga','f'],['Paula','f'],['Pilar','f'],['Raquel','f'],['Rocío','f'],['Rosa','f'],['Sara','f'],['Silvia','f'],['Sofía','f'],['Teresa','f'],['Valeria','f'],['Vera','f']];
const NAME_POOL=k=>{const sh=shuffle(NAMES.slice()),used=new Set(),o=[];const ini=n=>n.normalize('NFD')[0].toUpperCase();for(const x of sh){if(o.length>=k)break;if(used.has(ini(x[0])))continue;used.add(ini(x[0]));o.push(x)}return o};
const AC_NAMES=[['Lady Ashford','Ashford','f'],['Mr. Blake','Blake','m'],['El coronel Crane','Crane','m'],['Madame Delacroix','Delacroix','f'],['Miss Everett','Everett','f'],['El doctor Fairfax','Fairfax','m'],['Mrs. Greaves','Greaves','f'],['Mr. Hollis','Hollis','m'],['Fräulein Ingram','Ingram','f'],['El conde Jansky','Jansky','m'],['Herr Kessler','Kessler','m'],['Mrs. Lambert','Lambert','f'],['Signor Moretti','Moretti','m'],['Miss Novak','Novak','f'],['El mayor Osborne','Osborne','m'],['Lady Pemberton','Pemberton','f'],['Don Quiroga','Quiroga','m'],['Mrs. Rourke','Rourke','f'],['Mr. Sinclair','Sinclair','m'],['Miss Thorne','Thorne','f'],['Mr. Vance','Vance','m'],['Mrs. Whitmore','Whitmore','f']];
const VICTIMS=[['el señor Ortega','Ortega','m'],['la condesa Valdés','Valdés','f'],['el doctor Ibarra','Ibarra','m'],['la señora Montero','Montero','f'],['el notario Saldaña','Saldaña','m'],['la coronela Urquijo','Urquijo','f']];
const COLORS=['#e8813a','#5b8fd6','#9a4fb0','#3f9a5c','#c9475c','#d9b43a','#3fb3ad','#8a5a3c','#e57ab8','#6c7a89','#2f4f9f','#a3c94a'];
const SKIN=['#f1c7a5','#e0a983','#c68a62','#8d5a3b','#f5d3b8'],HAIR=['#2b2028','#6b3e26','#c98f3b','#efd57e','#8a3324','#55505c','#d8d4d0'],SHIRT=['#f3efe6','#2b2028','#6a8fc7','#e7a3ae','#9fc58a','#f6d98b'];
const W_STD={facil:{roomP:4,roomN:.5,rowcol:1.2,onP:4,onN:.5,adjP:3,adjN:.8,edge:1.5,same:2,diff:.7,ns:.2,ew:.2,rhas:2.5,corner:1.2,line:1.2,diag:1,count:1},
medio:{roomP:2,roomN:2,rowcol:0,onP:2,onN:1.5,adjP:3,adjN:2,edge:2,same:2,diff:2,ns:.25,ew:.25,rhas:2.5,corner:1.8,line:1.8,diag:1.5,count:1.5},
dificil:{roomP:.6,roomN:3,rowcol:0,onP:1,onN:2,adjP:2,adjN:3,edge:2,same:1.5,diff:3,ns:.3,ew:.3,rhas:2.5,corner:2,line:2.2,diag:2,count:2}};
const CFG={facil:{N:6,K:5,given:true,extras:4,blockP:.33,label:'Fácil',W:W_STD.facil},
medio:{N:7,K:6,given:true,extras:3,blockP:.32,label:'Medio',W:W_STD.medio},
dificil:{N:8,K:7,given:false,extras:2,blockP:.3,label:'Difícil',W:W_STD.dificil},
agatha:{N:11,given:true,extras:5,blockP:.3,label:'Agatha Christie',W:{roomP:1,roomN:2,rowcol:0,onP:1.5,onN:1.5,adjP:2.5,adjN:2,edge:1.5,same:1.5,diff:2,ns:.25,ew:.25,rhas:2.5,corner:1.8,line:2,diag:1.8,count:1.8}}};
const SCEN={
tren:{title:'Asesinato en el Orient Express',short:'el tren',bg:'snow',edge:['estaba junto a una ventanilla','no estaba junto a ninguna ventanilla'],edgeRule:'«Ventanilla» es cualquier casilla en el borde del tren.',victim:['el magnate Samuel Rassmore','Rassmore','m'],
  story:(v,ppl)=>`Pasada la medianoche, el expreso queda atrapado por la nieve en mitad de los Balcanes. Al amanecer encuentran ${v}. Nadie ha podido bajar del tren: el asesino sigue a bordo. Viajaban en él ${ppl}.`},
barco:{title:'Muerte en el Nilo',short:'el barco',bg:'water',edge:['estaba junto a la borda','no estaba junto a la borda'],edgeRule:'«Borda» es cualquier casilla en el borde del barco.',victim:['la heredera Celia Rowe','Rowe','f'],
  story:(v,ppl)=>`Un vapor de ruedas remonta el Nilo rumbo a Abu Simbel. Bajo un cielo sin luna encuentran ${v}. Ningún pasajero ha podido abandonar el barco: ${ppl}.`},
mansion:{title:'El asesinato de Roger Ackroyd',short:'la mansión',bg:'lawn',edge:['estaba junto a una pared exterior','no tocaba ninguna pared exterior'],edgeRule:'Una pared exterior es cualquier casilla en el borde de la mansión.',victim:['el industrial Edmund Harrow','Harrow','m'],
  story:(v,ppl)=>`En una mansión de un pequeño pueblo inglés, poco después de la cena, encuentran ${v} en su propia casa. Las puertas estaban cerradas y esa noche solo había en la casa: ${ppl}.`}};

let rnd;
const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=n=>Math.floor(rnd()*n),pick=a=>a[ri(a.length)];
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=ri(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
function nbs(N,i){const r=Math.floor(i/N),c=i%N,o=[];if(r)o.push(i-N);if(r<N-1)o.push(i+N);if(c)o.push(i-1);if(c<N-1)o.push(i+1);return o}
const edgeCell=(G,i)=>{const N=G.N,r=Math.floor(i/N),c=i%N;return r===0||c===0||r===N-1||c===N-1||nbs(N,i).some(j=>!G.mask[j])};

function growRooms(N,mask,K,minS,maxS){
  const cells=range(N*N).filter(i=>mask[i]);
  for(let t=0;t<400;t++){const room=Array(N*N).fill(-1);shuffle(cells.slice()).slice(0,K).forEach((s,k)=>room[s]=k);let left=cells.length-K;
    while(left){const fr=cells.filter(i=>room[i]<0&&nbs(N,i).some(j=>room[j]>=0));const i=pick(fr);room[i]=room[pick(nbs(N,i).filter(j=>room[j]>=0))];left--}
    const sz=range(K).map(k=>room.filter(x=>x===k).length);if(Math.min(...sz)>=minS&&Math.max(...sz)<=maxS)return room}
  return null}
function bspRooms(N,K,mask){const b0=x=>x.h*x.w;
  const rects=[{r:0,c:0,h:N,w:N}];
  while(rects.length<K){
    rects.forEach(x=>x.j=b0(x)+(rnd()-.5)*4);rects.sort((a,b)=>b.j-a.j);let ok=false;
    for(let k=0;k<rects.length&&!ok;k++){const R=rects[k];let vert=R.w>R.h?true:R.h>R.w?false:rnd()<.5;
      if((vert?R.w:R.h)<4)vert=!vert;const L=vert?R.w:R.h;if(L<3||(L===3&&(vert?R.h:R.w)<3))continue;const cut=L>=4?2+ri(L-3):1+ri(2);
      const a=vert?{r:R.r,c:R.c,h:R.h,w:cut}:{r:R.r,c:R.c,h:cut,w:R.w},b=vert?{r:R.r,c:R.c+cut,h:R.h,w:R.w-cut}:{r:R.r+cut,c:R.c,h:R.h-cut,w:R.w};
      rects.splice(k,1,a,b);ok=true}
    if(!ok)break}
  const lab=Array(N*N).fill(-1);rects.forEach((R,k)=>{for(let r=R.r;r<R.r+R.h;r++)for(let c=R.c;c<R.c+R.w;c++)if(mask[r*N+c])lab[r*N+c]=k});
  // componentes conexas: cada trozo separado es una sala; trozos de 1 casilla se unen a una vecina
  const room=Array(N*N).fill(-1);let id=0;
  for(let i=0;i<N*N;i++){if(lab[i]<0||room[i]>=0)continue;const st=[i];room[i]=id;const comp=[i];
    while(st.length){const x=st.pop();for(const j of nbs(N,x))if(lab[j]===lab[i]&&room[j]<0){room[j]=id;st.push(j);comp.push(j)}}
    if(comp.length<2){const n=nbs(N,i).find(j=>room[j]>=0&&room[j]!==id);if(n!==undefined){room[i]=room[n];continue}}id++}
  const ids=[...new Set(room.filter(x=>x>=0))];return room.map(x=>x<0?-1:ids.indexOf(x));
}
function named(th,num){const n=THEMES[th].n;return{th,n:num?[n[0],n[1]+' '+num,n[2]+' '+num]:n}}
function numberRooms(list){const tot={},cnt={};list.forEach(t=>tot[t]=(tot[t]||0)+1);return list.map(t=>tot[t]>1?named(t,cnt[t]=(cnt[t]||0)+1):named(t))}

/* ----- distribuciones ----- */
function layoutHouse(N,K){const mask=Array(N*N).fill(true),room=bspRooms(N,K,mask),n=Math.max(...room)+1;
  return{mask,room,rooms:shuffle(HOUSE.slice()).slice(0,n).map(t=>named(t)),ov:{}}}
function layoutMansion(N){
  const mask=Array(N*N).fill(true),cut=(r0,r1,c0,c1)=>{for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++)mask[r*N+c]=false};
  const a=ri(2);cut(0,1,a?8:0,a?10:2);cut(9,10,a?0:8,a?2:10);cut(4,6,4,6);if(ri(2))cut(10,10,4,6);else cut(0,0,4,6);
  const room=bspRooms(N,9,mask),n=Math.max(...room)+1;const list=['estudioM'].concat(shuffle(MANSION.slice()));while(list.length<n)list.push('invitados');
  return{mask,room,rooms:numberRooms(list.slice(0,n)),ov:{}}}
function layoutTrain(N){
  const mask=Array(N*N).fill(false),room=Array(N*N).fill(-1);
  const bands=[{r:0,from:2,to:10},{r:3,from:10,to:0},{r:6,from:0,to:10},{r:9,from:10,to:1}];
  const cars=[];
  bands.forEach(b=>{const cols=[],st=b.from<b.to?1:-1;for(let c=b.from;c!==b.to+st;c+=st)cols.push(c);
    let k=0;while(k<cols.length){let L=3+ri(2);if(cols.length-k-L<2)L=cols.length-k;const seg=cols.slice(k,k+L);k+=L;
      const id=cars.length,cells=[];seg.forEach(c=>{for(const r of[b.r,b.r+1]){mask[r*N+c]=true;room[r*N+c]=id;cells.push(r*N+c)}});cars.push(cells)}});
  for(const[r,cs]of[[2,[9,10]],[5,[0,1]],[8,[9,10]]])cs.forEach(c=>{mask[r*N+c]=true;room[r*N+c]=room[(r-1)*N+c]});
  const K=cars.length,mid=shuffle(['restaurante','salontren'].concat(Array(K-6).fill('cochecama')));
  const seq=['loco','equipajes'].concat(mid.slice(0,Math.floor(mid.length/2)),['cochecama'],mid.slice(Math.floor(mid.length/2)),['correo']).slice(0,K);
  return{mask,room,rooms:numberRooms(seq),ov:{}}}
function layoutShip(N){
  const mask=Array(N*N).fill(false),room=Array(N*N).fill(-1),ov={},hulls=[];
  const decks=[[[0,2,6],[1,1,9],[2,1,7]],[[4,1,9],[5,0,10],[6,1,9]],[[8,2,8],[9,0,9],[10,2,7]]];
  const kinds=[];
  decks.forEach((rows,d)=>{rows.forEach(([r,a,b])=>{for(let c=a;c<=b;c++)mask[r*N+c]=true});
    const[t,m,bt]=rows,top=t[0]*60,mid=(m[0]+.5)*60,bot=(bt[0]+1)*60,tip=(m[2]+1)*60+(m[2]<N-1?40:4),st=m[1]*60-(m[1]>0?14:4);
    hulls.push(`M${t[1]*60} ${top}H${(t[2]+1)*60}L${tip} ${mid}L${(bt[2]+1)*60} ${bot}H${bt[1]*60}Q${st} ${bot} ${st} ${mid}Q${st} ${top} ${t[1]*60} ${top}Z`);
    const lo=Math.min(...rows.map(x=>x[1])),hi=Math.max(...rows.map(x=>x[2]));let c=lo;const segs=[];
    while(c<=hi){let L=2+ri(3);if(hi-(c+L)+1<2)L=hi-c+1;segs.push([c,c+L-1]);c+=L}
    segs.forEach(([a,b],k)=>{const id=kinds.length;rows.forEach(([r])=>{for(let cc=a;cc<=b;cc++)if(mask[r*N+cc])room[r*N+cc]=id});
      kinds.push(d===0?(k===segs.length-1?'puente':k===1?'barb':'paseo'):d===1?(k===1?'salonb':k===2?'comedorb':'camarote'):(k===0?'maquinas':'camarote'))})});
  for(const r of[3,7]){const c=2+ri(5),i=r*N+c;mask[i]=true;room[i]=room[i-N];ov[i]='stairs'}
  return{mask,room,rooms:numberRooms(kinds),ov,hulls}}
function placeSolution(G){
  const N=G.N,cnt=r=>range(N).filter(c=>G.mask[r*N+c]).length,rows=shuffle(range(N)).sort((a,b)=>cnt(a)-cnt(b)),used=[],sol=[];
  const go=k=>{if(k===N)return true;const r=rows[k];for(const c of shuffle(range(N)))if(!used[c]&&G.mask[r*N+c]&&!(G.blk&&G.blk[r*N+c])){used[c]=1;sol[k]=r*N+c;if(go(k+1))return true;used[c]=0}return false};
  return go(0)?shuffle(sol):null;
}
function furnish(G,cfg){
  const {N,room,pos}=G,obj=Array(N*N).fill(null);
  G.rooms.forEach((rm,R)=>{const T=thv(rm.th,G.opts&&G.opts.v),qb={...T.b},qs={...T.s},cells=shuffle(range(N*N).filter(i=>room[i]===R&&!G.ov[i]));
    const take=q=>{const ks=Object.keys(q).filter(k=>q[k]>0);if(!ks.length)return null;const k=pick(ks);q[k]--;return k};
    for(const o of T.must||[]){const i=cells.find(j=>!pos.includes(j)&&!obj[j]);if(i!==undefined){obj[i]=o;qb[o]--}}
    for(const i of cells){if(obj[i])continue;if(pos.includes(i)){if(rnd()<.45)obj[i]=take(qs)}
      else{const r=rnd();if(r<cfg.blockP*(T.dense?.5:1))obj[i]=take(qb);else if(r<cfg.blockP+(T.dense||.22))obj[i]=take(qs)}}});
  return obj;
}

const isBin=c=>c.t==='same'||c.t==='north'||c.t==='west'||c.t==='diag';
const isCount=c=>c.t==='count';
const roomHas=(G,R,o)=>{for(const j of G.cells)if(G.room[j]===R&&G.obj[j]===o)return true;return false};
const roomCount=(G,R,o)=>{let n=0;for(const j of G.cells)if(G.room[j]===R&&G.obj[j]===o)n++;return n};
const NOCOUNT=new Set(['fogon','cajas','maletas','sacas','lingotes','carbon','alfombra']);
const roomCorner=(G,i)=>{const N=G.N,r=Math.floor(i/N),c=i%N,R=G.room[i],out=j=>j<0||!G.mask[j]||G.room[j]!==R;
  return(out(r?i-N:-1)||out(r<N-1?i+N:-1))&&(out(c?i-1:-1)||out(c<N-1?i+1:-1))};
const lineHas=(G,i,o,col)=>{const N=G.N,r=Math.floor(i/N),c=i%N;for(let k=0;k<N;k++){const j=col?k*N+c:r*N+k;if(j!==i&&G.obj[j]===o)return true}return false};
function unary(G,c,i){const N=G.N,r=Math.floor(i/N),k=i%N;switch(c.t){
  case'given':return i===c.cell;case'room':return(G.room[i]===c.R)!==c.neg;
  case'row':return r===c.v;case'col':return k===c.v;case'on':return(G.obj[i]===c.o)!==c.neg;
  case'adj':return nbs(N,i).some(j=>G.obj[j]===c.o)!==c.neg;
  case'edge':return edgeCell(G,i)!==c.neg;
  case'rhas':return(c.k!=null?roomCount(G,G.room[i],c.o)===c.k:roomHas(G,G.room[i],c.o))!==c.neg;case'corner':return roomCorner(G,i)!==c.neg;
  case'half':{const h=Math.floor(N/2);return c.d==='n'?r<h:c.d==='s'?r>N-1-h:c.d==='w'?k<h:k>N-1-h}
  case'rowobj':return lineHas(G,i,c.o,false)!==c.neg;case'colobj':return lineHas(G,i,c.o,true)!==c.neg;
  case'wit':{const w=G.witness.cell,wr=Math.floor(w/N),wc=w%N,v=c.k==='room'?G.room[i]===G.room[w]:c.k==='near'?Math.max(Math.abs(r-wr),Math.abs(k-wc))<=2:c.k==='row'?r===wr:c.k==='col'?k===wc:c.k==='n'?r<wr:c.k==='s'?r>wr:c.k==='w'?k<wc:k>wc;return v!==!!c.neg}
  case'was':{const Rf=G.room[i];return(Rf===c.R||G.radj[c.R].includes(Rf))!==!!c.neg}
  case'ev':{const e=c.e,er=Math.floor(e/N),ec=e%N;return(c.k==='room'?G.room[i]===G.room[e]:Math.max(Math.abs(r-er),Math.abs(k-ec))<=1)!==!!c.neg}}}
function binary(G,c,a,b){const N=G.N;switch(c.t){case'same':return(G.room[a]===G.room[b])!==c.neg;case'north':return Math.floor(a/N)<Math.floor(b/N);case'west':return a%N<b%N;case'diag':return(Math.abs(Math.floor(a/N)-Math.floor(b/N))===1&&Math.abs(a%N-b%N)===1)!==c.neg}}

// búsqueda con propagación: cuenta soluciones hasta `limit`; complete=false si se agota el presupuesto.
// Con arma: el arma (índice N) va en la sala del cadáver, en casilla libre y junto al asesino.
function solve(G,clues,limit,budget=12000){
  const N=G.N,R=G.room,dom=[],WI=G.weapon?N:-1,isW=c=>WI>=0&&(c.p===WI||c.q===WI);
  if(!G.free)G.free=G.cells.filter(i=>canStand(G.obj[i]));
  const okOf=c=>{if(!c._ok){c._ok=new Uint8Array(N*N);for(const i of G.free)c._ok[i]=unary(G,c,i)?1:0}return c._ok};
  const un=range(N).map(()=>[]),wcl=[];const cnt=clues.filter(isCount);for(const c of clues){if(isCount(c))continue;if(isW(c)){wcl.push(c);continue}if(!isBin(c))un[c.p].push(okOf(c))}
  for(let p=0;p<N;p++){const u=un[p];dom[p]=G.free.filter(i=>{for(const m of u)if(!m[i])return false;return true});if(!dom[p].length)return{count:0,complete:true}}
  const wun=wcl.filter(c=>!isBin(c)).map(okOf),wbin=wcl.filter(isBin);
  const binOf=range(N).map(()=>[]);for(const c of clues)if(isBin(c)&&!isW(c)){binOf[c.p].push(c);binOf[c.q].push(c)}
  const asg=Array(N).fill(-1),rc=Array(G.rooms.length).fill(0),usedR=[],usedC=[],sols=[];let count=0,nodes=0,abort=false,sol=null;
  function leaf(){for(const c of cnt)if((rc[c.R]===c.k)===!!c.neg)return 0;const vr=R[asg[0]];let n=0,mur=-1;for(let q=0;q<N;q++)if(R[asg[q]]===vr){n++;if(q)mur=q}if(n!==2)return 0;
    if(WI<0){if(!sol)sol=asg.slice();if(sols.length<limit)sols.push(asg.slice());return 1}
    let k=0;for(const w of nbs(N,asg[mur])){if(R[w]!==vr||!canStand(G.obj[w])||asg.includes(w))continue;
      if(!wun.every(m=>m[w]))continue;if(!wbin.every(c=>c.p===WI?binary(G,c,w,asg[c.q]):binary(G,c,asg[c.p],w)))continue;
      if(!sol)sol=asg.concat([w]);if(sols.length<limit)sols.push(asg.concat([w]));k++}
    return k}
  function rec(dom){
    if(++nodes>budget){abort=true;return true}
    let p=-1,bl=1e9;for(let q=0;q<N;q++)if(asg[q]<0&&dom[q].length<bl){p=q;bl=dom[q].length}
    if(p<0){count+=leaf();return count>=limit}
    for(const i of dom[p]){
      const r=(i/N)|0,c=i%N;asg[p]=i;rc[R[i]]++;usedR[r]=usedC[c]=1;
      const vroom=asg[0]>=0?R[asg[0]]:-1,vcnt=vroom>=0?rc[vroom]:0;let fail=vcnt>2;for(const c of cnt)if(!c.neg&&rc[c.R]>c.k)fail=true;const nd=[];
      if(!fail)for(let q=0;q<N;q++){if(asg[q]>=0)continue;
        nd[q]=dom[q].filter(j=>{if(((j/N)|0)===r||j%N===c)return false;
          for(const b of binOf[p]){if(b.p===q){if(!binary(G,b,j,i))return false}else if(b.q===q&&!binary(G,b,i,j))return false}
          if(vroom>=0&&vcnt===2&&R[j]===vroom)return false;if(q===0&&rc[R[j]]>1)return false;return true});
        if(!nd[q].length){fail=true;break}}
      if(!fail){const cr=[],cc=[];for(let q=0;q<N;q++)if(asg[q]<0)for(const j of nd[q]){cr[(j/N)|0]=1;cc[j%N]=1}
        for(let k=0;k<N&&!fail;k++)if((!usedR[k]&&!cr[k])||(!usedC[k]&&!cc[k]))fail=true}
      if(!fail&&vroom>=0&&vcnt===1){let any=false;for(let q=0;q<N&&!any;q++)if(asg[q]<0&&nd[q].some(j=>R[j]===vroom))any=true;if(!any)fail=true}
      const stop=!fail&&rec(nd);
      asg[p]=-1;rc[R[i]]--;usedR[r]=usedC[c]=0;if(stop)return true}
    return false}
  rec(dom);return{count,complete:!abort,sol,sols};
}
// ¿se cumple la pista en una solución concreta?
function holds(G,c,pos){if(isCount(c)){let n=0;for(let p=0;p<G.N;p++)if(G.room[pos[p]]===c.R)n++;return(n===c.k)!==c.neg}return isBin(c)?binary(G,c,pos[c.p],pos[c.q]):unary(G,c,pos[c.p])}
function negate(c){const n={...c};delete n._ok;delete n.lie;if(c.t==='north'||c.t==='west'){n.p=c.q;n.q=c.p}else n.neg=!c.neg;return n}
const unique=(G,cl,b)=>{const r=solve(G,cl,2,b);return r.complete&&r.count===1};


// vestuario de época para los casos de Agatha Christie
function dressFor(sc,name,g){
  const P={tren:{body:{m:['suit','overcoat','suit'],f:['fur','dress','fur']},hat:{m:['fedora','homburg',null],f:['cloche','feather',null]},col:['#2b2a3a','#3d2f2a','#4a5a6a','#5a2a35','#2f3d2f','#6b5a4a']},
    barco:{body:{m:['linen','linen','suit'],f:['dress','dress','linen']},hat:{m:['panama','pith','panama'],f:['sunhat','sunhat','cloche']},col:['#efe6cf','#dfe8ee','#f3d5c0','#e8e0f0','#d5e3c4','#f6e7a6']},
    mansion:{body:{m:['tweed','suit','tweed','cardigan'],f:['cardigan','dress','dress']},hat:{m:['flatcap',null,null],f:[null,null,'cloche']},col:['#8a6a44','#6b7a4a','#5a4a3a','#7a3b45','#3f4f6a','#a3906a']},
    gala:{body:{m:['tux'],f:['gown']},hat:{m:[null],f:[null,null,'feather']},col:['#2b2028','#5a2a35','#2f3d5a','#3f5a4a','#6e1f2a','#c9a14a']},
    galaV:{body:{m:['tux'],f:['gown']},hat:{m:['tophat',null],f:['tiara',null,'feather']},col:['#2b2028','#5a2a35','#2f3d5a','#3f5a4a','#6e1f2a','#c9a14a']},
    victorian:{body:{m:['frock'],f:['vicdress']},hat:{m:['tophat','bowler',null],f:['bonnet',null]},col:['#2b2a3a','#3d2f2a','#4a3a5a','#5a2a35','#2f3d2f','#6b5a4a']},
    monk:{body:{m:['habit']},hat:{m:['hood']},col:['#5a3f2a','#2b2826','#e8e2d6','#6b5a44']}}[SCEN[sc].dress||sc];
  const o={body:pick(P.body[g]),col:pick(P.col),hat:pick(P.hat[g]),hatCol:pick(['#b3122a','#3f4f6a','#7a3b45','#d9b43a','#2b2a3a','#5a8a6a']),tie:rnd()<.5?'bow':'tie',tieCol:pick(['#b3122a','#d9b43a','#2f4f9f','#2b2028','#3f9a5c']),acc:[]};
  const add=a=>{if(!o.acc.includes(a))o.acc.push(a)};
  if(g==='m'){if(rnd()<.35)add('mustache');if(sc!=='tren'&&rnd()<.18)add('pipe');if(rnd()<.15)add('glasses')}
  else{if(o.body!=='linen'&&rnd()<.5)add('pearls');if(rnd()<.1)add('glasses')}
  if(sc==='barco'&&rnd()<.3){o.acc=o.acc.filter(a=>a!=='glasses');add('sunglasses')}
  if(o.body==='habit'){o.acc=[];if(rnd()<.2)add('glasses');return o}
  if(/coronel|mayor|capitán/i.test(name)){o.body='uniform';o.hat=sc==='barco'||sc==='isla'?'pith':'military';add('mustache')}
  if(/reverendo/i.test(name)){o.body='clergy';o.hat=null}
  if(/profesor/i.test(name))add('glasses');
  if(/vizconde/i.test(name)){o.body=/gala/.test(SCEN[sc].dress)?'tux':'frock';add('sash');add('monocle')}
  if(/^(Lord|Sir) /.test(name)&&SCEN[sc].dress==='victorian')o.hat='tophat';
  if(/^Monsieur/.test(name)&&SCEN[sc].dress==='victorian'&&rnd()<.6)o.hat='bowler';
  if(/doctor/i.test(name)){add('stethoscope');if(!o.acc.includes('sunglasses'))add('glasses')}
  if(/^Lady/.test(name)){add('pearls');o.hat=SCEN[sc].dress==='barco'?'sunhat':SCEN[sc].dress==='victorian'?'bonnet':'feather'}
  if(/conde\b/i.test(name)){o.body='suit';o.tie='bow';add('sash');add('monocle')}
  if(/^Herr/.test(name)){o.acc=o.acc.filter(a=>!/glasses/.test(a));add('monocle')}
  if(/^Madame/.test(name)&&!/victorian|gala/.test(SCEN[sc].dress)){if(SCEN[sc].dress!=='barco')o.hat='beret';add('pearls')}
  if(/^(Signor|Don) /.test(name))add('mustache');
  if(/magnate|industrial/.test(name)){o.body=sc==='tren'?'overcoat':'tweed';add('mustache')}
  if(/heredera|actriz/.test(name)){o.body='dress';o.hat='sunhat';add('pearls')}
  if(o.acc.includes('monocle'))o.acc=o.acc.filter(a=>!/glasses/.test(a));
  return o}

/* rasgos visibles en las polaroids, para las pistas físicas */
const TRAITS=[['pipe','ceniza de pipa','f',a=>a.o&&a.o.acc.includes('pipe')],['monocle','un monóculo','m',a=>a.o&&a.o.acc.includes('monocle')],
  ['pearls','una perla de collar','f',a=>a.o&&a.o.acc.includes('pearls')],['glasses','una patilla de gafas','f',a=>a.o&&a.o.acc.some(x=>/glasses|pasta/.test(x))],
  ['stetho','un estetoscopio','m',a=>a.o&&a.o.acc.includes('stethoscope')],['mustache','cera de bigote','f',a=>a.o&&a.o.acc.includes('mustache')],
  ['feather','una pluma de tocado','f',a=>a.o&&a.o.hat==='feather'],['tiara','una piedra de tiara','f',a=>a.o&&a.o.hat==='tiara'],['sash','un trozo de banda de condecoración','m',a=>a.o&&a.o.acc.includes('sash')],
  ['beard','pelos de barba','mp',a=>a.st==='beard'],['curly','un cabello rizado','m',a=>a.st==='curly'&&!(a.o&&a.o.hat)],['long','un cabello largo','m',a=>a.st==='long'&&!(a.o&&a.o.hat&&a.o.hat!=='feather'&&a.o.hat!=='tiara')],['bun','una horquilla del pelo','f',a=>a.st==='bun'&&!(a.o&&a.o.hat)]];
const WIT_NAMES={tren:[['el revisor','m'],['la camarera del coche cama','f']],barco:[['el camarero de cubierta','m'],['la doncella de a bordo','f']],avion:[['la azafata','f'],['el auxiliar de vuelo','m']],
  rosa:[['el novicio Adso','m']],abadia:[['el novicio Adso','m']],monk:[['el novicio Adso','m']],opera:[['la acomodadora','f'],['el tramoyista','m']],def:[['la doncella','f'],['el mayordomo','m'],['la cocinera','f'],['el jardinero','m'],['el chófer','m']]};
/* Personajes secretos (versión 3): Daniel (barba, bigote y entradas; nunca gafas) y Lucía (pelo largo y gafas). Sus retratos son fijos,
   así que una pista física de un rasgo que se ve en su retrato solo puede ser suya (y nadie más puede tenerlo), y nunca suya si su retrato no lo tiene */
const EE_PJ=[{rx:/(^|\s)daniel(\s|$)/i,name:'Daniel',g:'m',ini:'D',f:'dani',has:['beard','mustache']},{rx:/(^|\s)luc[ií]a(\s|$)/i,name:'Lucía',g:'f',ini:'L',f:'lucia',has:['glasses','long']}];
const EE_VIS=['beard','mustache','glasses','long','curly','bun'];
const eeOf=x=>EE_PJ.find(S=>S.rx.test(x.name||''));
function eeShows(x,t){const S=eeOf(x);if(S)return S.has.includes(t)||(t==='beard'||t==='mustache')&&S.has.includes('beard');const a=x.av||{},o=a.o||{acc:[]};
  if(t==='beard'||t==='mustache')return a.st==='beard'||(o.acc||[]).includes('mustache')||!!o.facial;if(t==='glasses')return(o.acc||[]).some(v=>/glasses|pasta|sunglasses/.test(v));
  const T=TRAITS.find(y=>y[0]===t);return!!(T&&T[3](a))}
function eeOk(G,t,p){if(!EE_VIS.includes(t))return true;const P=G.people;
  for(let d=1;d<P.length;d++){const S=eeOf(P[d]);if(!S)continue;
    if(S.has.includes(t)){if(p!==d)return false;if(P.some((x,q)=>q&&q!==d&&eeShows(x,t)))return false}
    else if(p===d)return false}
  return true}
/* convierte a un sospechoso en Daniel o en Lucía (códigos con D o L y casos del día de sus fechas); no gasta sorteos, así que el resto del caso es el mismo */
function eeCast(g,S){const P=g.people,ini=n=>n.normalize('NFD')[0].toUpperCase(),tit=/^(El|La|Fray|Don|Doña|Mr|Mrs|Miss|Lady|Herr) /;if(P.some((x,i)=>i&&S.rx.test(x.name)))return;
  const free=i=>i&&!tit.test(P[i].name)&&!eeOf(P[i]),J=g.scen&&SCEN[g.scen]&&SCEN[g.scen].jobs;
  const ms=range(P.length).filter(i=>free(i)&&P[i].g===S.g);
  if(!ms.length){const fs=range(P.length).filter(free);if(!fs.length)return;const f=fs[g.seed%fs.length];
    if(P[f].job){const j=J&&J.find(x=>x[S.g==='m'?1:0]===P[f].job);if(!j)return;P[f].job=j[S.g==='m'?0:1]}P[f].g=S.g;ms.push(f)}
  let k=ms.find(i=>P[i].ini===S.ini);
  if(k==null){k=ms[g.seed%ms.length];const f=range(P.length).find(i=>i&&i!==k&&P[i].ini===S.ini);
    if(f!=null){if(eeOf(P[f]))return;const used=new Set(P.filter((x,i)=>i&&i!==f&&i!==k).map(x=>x.ini).concat(S.ini)),alt=NAMES.find(([n,gg])=>gg===P[f].g&&!used.has(ini(n))&&!EE_PJ.some(T=>T.rx.test(n)));if(!alt)return;Object.assign(P[f],{name:alt[0],low:alt[0],tag:alt[0],ini:ini(alt[0])})}}
  Object.assign(P[k],{name:S.name,low:S.name,tag:S.name,ini:S.ini})}
// simulación de deducción "humana": devuelve [ronda en que se sabe quién es el asesino, rondas en que se fija cada sospechoso]
function deduce(G,clues){
  const N=G.N,R=G.room,free=G.cells.filter(i=>canStand(G.obj[i])),cl=clues.filter(c=>!c.lie&&!isCount(c)&&c.p<N&&(c.q==null||c.q<N));
  const dom=range(N).map(p=>free.filter(i=>cl.every(c=>isBin(c)||c.p!==p||unary(G,c,i))));
  const bins=cl.filter(isBin),fixedAt=Array(N).fill(Infinity),m=G.murderer;let known=Infinity;
  const rowOf=i=>(i/N)|0;
  let trials=0,rounds=0;
  const rules=[
    set=>{for(let p=0;p<N;p++)if(dom[p].length===1){const i=dom[p][0];for(let q=0;q<N;q++)if(q!==p)set(q,dom[q].filter(j=>j!==i&&rowOf(j)!==rowOf(i)&&j%N!==i%N))}},
    set=>{for(let k=0;k<N;k++){const pr=range(N).filter(p=>dom[p].some(i=>rowOf(i)===k)),pc=range(N).filter(p=>dom[p].some(i=>i%N===k));
      if(pr.length===1)set(pr[0],dom[pr[0]].filter(i=>rowOf(i)===k));if(pc.length===1)set(pc[0],dom[pc[0]].filter(i=>i%N===k))}},
    set=>{if(dom[0].length!==1)return;const vr=R[dom[0][0]],inV=range(N).slice(1).filter(p=>dom[p].some(i=>R[i]===vr));
      if(inV.length===1)set(inV[0],dom[inV[0]].filter(i=>R[i]===vr));
      const fx=inV.filter(p=>dom[p].every(i=>R[i]===vr));if(fx.length)for(const p of range(N).slice(1))if(!fx.includes(p))set(p,dom[p].filter(i=>R[i]!==vr))},
    set=>{for(const b of bins){set(b.p,dom[b.p].filter(i=>dom[b.q].some(j=>j!==i&&binary(G,b,i,j))));set(b.q,dom[b.q].filter(j=>dom[b.p].some(i=>i!==j&&binary(G,b,i,j))))}},
    set=>{const fixedG=range(N).filter(p=>dom[p].length===1).map(p=>({t:'given',p,cell:dom[p][0]}));
      const cand=range(N).filter(p=>dom[p].length>1).sort((a,b)=>dom[a].length-dom[b].length);
      for(const p of cand.slice(0,3)){if(dom[p].length>12)break;const keep=dom[p].filter(i=>{const r=solve(G,cl.concat(fixedG,[{t:'given',p,cell:i}]),1,4000);return r.count>0||!r.complete});
        if(keep.length<dom[p].length){set(p,keep);return}}}];
  const mark=rd=>{for(let p=0;p<N;p++)if(dom[p].length===1&&fixedAt[p]===Infinity)fixedAt[p]=rd;
    if(known===Infinity&&dom[0].length===1&&dom[m].every(i=>R[i]===R[dom[0][0]]))known=rd};
  mark(0);
  for(let rd=1;rd<80;rd++){let ch=false;const set=(p,d)=>{if(d.length&&d.length<dom[p].length){dom[p]=d;ch=true}};
    for(const r of rules){r(set);if(ch){if(r===rules[4])trials++;break}}
    if(!ch)break;rounds=rd;mark(rd)}
  return[known,fixedAt,trials,rounds]}
function murderScore(G){if(G.opts&&(G.opts.layout||G.opts.liar))return 99;const[known,fx]=deduce(G,G.clues),m=G.murderer;
  const self=G.cells.filter(i=>canStand(G.obj[i])&&G.clues.every(c=>isBin(c)||isCount(c)||c.lie||c.p!==m||c.t==='given'||unary(G,c,i)));
  if(G.pos&&self.length&&self.every(i=>G.room[i]===G.room[G.pos[0]]))return -1;
  return range(G.N).slice(1).filter(p=>p!==m&&fx[p]<known).length}
function generate(diff,seed,scen,opts={}){
  if(diff==='diario')return generateDaily(seed,scen,opts);
  if(diff==='creador')return generateCustom(seed,opts);
  let best=null,bs=-9;
  for(let k=0;k<12;k++){const G=generate0(diff,seed+k*7919,scen,opts);G.seed=seed;const sc=murderScore(G);
    if(sc>bs){best=G;bs=sc}if(sc>=Math.ceil((G.N-2)*.6))break}
  return best}
function generate0(diff,seed,scen,opts={}){
  rnd=mulberry(seed);const cfg=opts.cfg||CFG[diff],N=cfg.N,SC=scen?SCEN[scen]:null;let L;
  const mk=()=>SC&&SC.out?layoutOut(scen,opts.v):SC&&SC.chap?layoutTpl(scen):diff!=='agatha'?layoutHouse(N,cfg.K):scen==='tren'?layoutTrain(N):scen==='barco'?layoutShip(N):scen==='mansion'?layoutMansion(N):scen==='avion'?layoutPlane(N):layoutTpl(scen);
  for(let t=0;;t++){
    if(opts.layout)L=opts.layout;else if(!L||t%30===0)L=mk();
    var G={N,mask:L.mask,room:L.room,rooms:L.rooms,ov:L.ov,hulls:L.hulls||[],diff,seed,scen,opts};G.cells=range(N*N).filter(i=>G.mask[i]);if(opts.obj)G.blk=opts.obj.map(o=>!!o&&OB[o][3]!==1);
    if(opts.pos&&t>0)return null;
    G.pos=opts.pos?opts.pos.slice():placeSolution(G);if(!G.pos){if(!opts.layout)L=null;continue}if(G.pos.filter(i=>G.room[i]===G.room[G.pos[0]]).length!==2)continue;
    if(opts.weapon){const vr=G.room[G.pos[0]],m=range(N).find(p=>p&&G.room[G.pos[p]]===vr);if(!nbs(N,G.pos[m]).some(j=>G.room[j]===vr&&!G.pos.includes(j)&&!G.ov[j]))continue}
    if(opts.alibi&&!range(N).some(p=>p&&range(N).some(q=>q>p&&G.room[G.pos[p]]===G.room[G.pos[q]])))continue;
    break}
  const pos=G.pos,room=G.room,K=G.rooms.length,vr=room[pos[0]];
  G.murderer=range(N).find(p=>p&&room[pos[p]]===vr);
  const dk=SC?SC.dress:null;
  const avatar=(g,name)=>{const a={st:g==='f'?pick(['long','bun','bob']):pick(['short','beard','curly']),skin:pick(SKIN),hair:pick(HAIR),shirt:pick(SHIRT)};if(scen){a.o=dressFor(scen,name,g);if(dk==='monk')a.st='tonsure'}return a};
  const vic=SC?(SC.victims?pick(SC.victims):SC.victim):pick(VICTIMS);
  const lowN=n=>n.replace(/^(El|La|Fray) /,m=>m.toLowerCase());
  const castAll=(SC&&SC.jobs?(()=>{const jb=shuffle(SC.jobs.filter(j=>!vic[0].includes(j[0].slice(3))&&!vic[0].includes(j[1].slice(3))));return NAME_POOL(N-1).map(([n,g],k)=>({name:n,low:n,tag:n,g,job:jb[k%jb.length][g==='f'?1:0]}))})():SC?shuffle(CASTS[SC.cast].slice()).map(([n,s,g])=>({name:n,low:lowN(n),tag:s,g})):NAME_POOL(N-1).map(([n,g])=>({name:n,low:n,tag:n,g}))),cast=castAll.slice(0,N-1);
  G.people=[{name:'La víctima',low:'la víctima',tag:vic[1],g:vic[2],color:'#ece6df',bg:'#bdb4ae',av:avatar(vic[2],vic[0])}].concat(cast.map((x,k)=>({...x,ini:x.tag[0],color:COLORS[k],bg:COLORS[k],av:avatar(x.g,x.name)})));
  for(const S of EE_PJ)if(opts[S.f])eeCast(G,S);
  G.victim=vic[0];G.vg=vic[2];G.doors=scen?[]:range(3).map(()=>[ri(4),ri(N)]);
  if(opts.extras)G.extras=castAll.slice(N-1,N-1+opts.extras).map(x=>({...x,ini:x.tag[0],av:avatar(x.g,x.name)}));
  if(opts.people&&opts.people.length===N){G.people=opts.people.map(x=>({...x}));G.victim=opts.victim[0];G.vg=opts.victim[1]}
  if(opts.doors)G.doors=opts.doors;
  G.radj=range(K).map(()=>[]);for(const i of G.cells)for(const j of nbs(N,i))if(G.mask[j]&&room[j]!==room[i]&&!G.radj[room[i]].includes(room[j]))G.radj[room[i]].push(room[j]);
  G.obj=opts.obj?opts.obj.slice():SC&&SC.out?furnishOut(G,cfg):furnish(G,cfg);delete G.blk;
  const WI=N;
  if(opts.weapon&&opts.weapon.cell!=null){const w=opts.weapon.cell;G.weapon={name:opts.weapon.name,icon:opts.weapon.icon,cell:w};pos.push(w)} // creador: arma colocada por el autor
  else if(opts.weapon){const ws=nbs(N,pos[G.murderer]).filter(j=>room[j]===vr&&!pos.includes(j)&&!G.ov[j]);const w=pick(ws);if(!canStand(G.obj[w]))G.obj[w]=null;
    const wp=pick(WEAPONS[scen]||WEAPONS.casa);G.weapon={name:wp[0],icon:wp[1],cell:w};pos.push(w)}
  if(opts.wit&&opts.wit.cell!=null){const w=opts.wit.cell;G.obj[w]='testigo';G.witness={cell:w,name:opts.wit.name,g:opts.wit.g,av:opts.wit.av}} // creador: testigo colocado por el autor
  else if(opts.wit){const occ=new Set(pos),vr2=room[pos[0]];
    const cand=G.cells.filter(i=>!occ.has(i)&&!G.obj[i]&&room[i]!==vr2&&!G.ov[i]&&nbs(N,i).some(j=>G.mask[j]&&!occ.has(j)));
    if(cand.length){const w=pick(cand),wn=pick(WIT_NAMES[scen]||WIT_NAMES[SC&&SC.dress]||WIT_NAMES.def);G.obj[w]='testigo';G.witness={cell:w,name:wn[0],g:wn[1],av:avatar(wn[1],wn[0])}}}
  const evFix=Array.isArray(opts.ev); // creador: indicios colocados por el autor ({p,trait,cell,k})
  if(evFix){G.evidence=opts.ev.map((x,k)=>{const t=TRAITS.find(t=>t[0]===x.trait);return{cell:x.cell,trait:t[0],label:t[1],gen:t[2],kind:x.k,p:x.p,n:k+1}});if(!G.evidence.length)delete G.evidence}
  const eok=(t,p)=>!(opts.v>=3)||eeOk(G,t,p);
  if(opts.ev&&!evFix){const uq=()=>TRAITS.some(t=>{const o=range(N).filter(p=>p>0&&t[3](G.people[p].av));return o.length===1&&eok(t[0],o[0])});for(let k=0;k<40&&!uq();k++){const p=1+ri(N-1),x=G.people[p];const a=avatar(x.g,x.name);if(x.av.cy)a.cy=x.av.cy;x.av=a}}
  if(opts.ev&&!evFix){const occ=new Set(pos),tr=TRAITS.map(t=>[t,range(N).filter(p=>p>0&&t[3](G.people[p].av))]).filter(x=>x[1].length===1&&eok(x[0][0],x[1][0]));
    G.evidence=[];const usedP=new Set();
    for(const [t,[p]] of shuffle(tr)){if(usedP.has(p)||G.evidence.length>=2)continue;
      const kind=rnd()<.5?'adj':'room';const near=kind==='adj'?nbs(N,pos[p]).concat(nbs(N,pos[p]).flatMap(j=>nbs(N,j))).filter((j,k,a)=>a.indexOf(j)===k&&Math.max(Math.abs(Math.floor(j/N)-Math.floor(pos[p]/N)),Math.abs(j%N-pos[p]%N))<=1):G.cells.filter(j=>room[j]===room[pos[p]]);
      const cs=near.filter(j=>G.mask[j]&&!occ.has(j)&&!G.obj[j]&&!G.evidence.some(x=>x.cell===j));if(!cs.length)continue;
      usedP.add(p);G.evidence.push({cell:pick(cs),trait:t[0],label:t[1],gen:t[2],kind,p,n:G.evidence.length+1})}
    if(!G.evidence.length)delete G.evidence}
  delete G.free;
  const W=cfg.W,pool=[],add=(c,w)=>{if(w>0)pool.push({c,w})},present=[...new Set(G.obj.filter(o=>o&&o!=='testigo'&&o!=='sangre'))];
  for(let p=0;p<N;p++){if(cfg.given&&p===0)continue;const i=pos[p],r=Math.floor(i/N),k=i%N;
    for(let R=0;R<K;R++){const inR=room[i]===R;
      if(cfg.given&&p===G.murderer&&inR)continue; // el asesino nunca dice que estaba en la sala del cadáver
      add({t:'room',p,R,neg:!inR},inR?W.roomP:W.roomN*(K>8?.5:1))}
    add({t:'row',p,v:r},W.rowcol);add({t:'col',p,v:k},W.rowcol);
    for(const o of STAND)if(present.includes(o))add({t:'on',p,o,neg:G.obj[i]!==o},G.obj[i]===o?W.onP:W.onN);
    for(const o of present){const a=nbs(N,i).some(j=>G.obj[j]===o);add({t:'adj',p,o,neg:!a},a?W.adjP:W.adjN*.6)}
    add({t:'edge',p,neg:!edgeCell(G,i)},W.edge);
    for(const o of present){if(o==='alfombra'||OUT_NOLINE.has(o))continue;const h=roomHas(G,room[i],o);if(h||rnd()<.35)add({t:'rhas',p,o,neg:!h},(h?1:.5)*(W.rhas||0));
      // número exacto, con moderación: solo a veces y con poco peso
      if(h&&!NOCOUNT.has(o)&&rnd()<.5)add({t:'rhas',p,o,k:roomCount(G,room[i],o),neg:false},(W.rhas||0)*1.2)}
    {const h=Math.floor(N/2),hw=(W.half??1.2)*.5;if(r<h)add({t:'half',p,d:'n'},hw);if(r>N-1-h)add({t:'half',p,d:'s'},hw);if(k<h)add({t:'half',p,d:'w'},hw);if(k>N-1-h)add({t:'half',p,d:'e'},hw)}
    add({t:'corner',p,neg:!roomCorner(G,i)},(W.corner||0)*(roomCorner(G,i)?1:.6));
    for(const o of present){if(BLOCKISH(o)&&!OUT_NOLINE.has(o)){const a=lineHas(G,i,o,false),b=lineHas(G,i,o,true);if(a)add({t:'rowobj',p,o,neg:false},(W.line||0)*.5);if(b)add({t:'colobj',p,o,neg:false},(W.line||0)*.5);
      if(!a&&rnd()<.3)add({t:'rowobj',p,o,neg:true},(W.line||0)*.3);if(!b&&rnd()<.3)add({t:'colobj',p,o,neg:true},(W.line||0)*.3)}}}
  for(let p=0;p<N;p++)for(let q=p+1;q<N;q++){const a=pos[p],b=pos[q],same=room[a]===room[b];
    if(!(same&&p===0))add({t:'same',p,q,neg:!same},same?W.same:W.diff);
    Math.floor(a/N)<Math.floor(b/N)?add({t:'north',p,q},W.ns):add({t:'north',p:q,q:p},W.ns);
    a%N<b%N?add({t:'west',p,q},W.ew):add({t:'west',p:q,q:p},W.ew);
    if(Math.abs(Math.floor(a/N)-Math.floor(b/N))===1&&Math.abs(a%N-b%N)===1)add({t:'diag',p,q,neg:false},(W.diag||0)*2)}
  for(let R=0;R<K;R++){if(R===vr)continue;let k=0;for(let p=0;p<N;p++)if(room[pos[p]]===R)k++;add({t:'count',p:-1,R,k,neg:false},(W.count||0)*(k?1:.6))}
  if(opts.weapon){const w=pos[WI];
    for(const o of present){const a=nbs(N,w).some(j=>G.obj[j]===o);add({t:'adj',p:WI,o,neg:!a},a?3:1.5)}
    if(G.obj[w])add({t:'on',p:WI,o:G.obj[w],neg:false},3);
    add({t:'edge',p:WI,neg:!edgeCell(G,w)},2);
    for(let q=1;q<N;q++){const b=pos[q];if(Math.floor(w/N)!==Math.floor(b/N))Math.floor(w/N)<Math.floor(b/N)?add({t:'north',p:WI,q},1.5):add({t:'north',p:q,q:WI},1.5);
      if(w%N!==b%N)w%N<b%N?add({t:'west',p:WI,q},1.5):add({t:'west',p:q,q:WI},1.5)}}
  if(G.witness){const w=G.witness.cell,wr=Math.floor(w/N),wc=w%N;
    for(let p=1;p<N;p++){const i=pos[p],r=Math.floor(i/N),k=i%N,d=Math.max(Math.abs(r-wr),Math.abs(k-wc));
      const T=(kk,v,wt)=>add({t:'wit',p,k:kk,neg:!v,keep:1},v?wt:wt*.35);
      T('room',room[i]===room[w],3);T('near',d<=2,2.5);T('row',r===wr,r===wr?3:1);T('col',k===wc,k===wc?3:1);
      if(r!==wr)add({t:'wit',p,k:r<wr?'n':'s',neg:false,keep:1},1.6);if(k!==wc)add({t:'wit',p,k:k<wc?'w':'e',neg:false,keep:1},1.6)}}
  if(opts.hora)for(let p=1;p<N;p++){const Rf=room[pos[p]],nb=G.radj[Rf];const R0=nb.length&&rnd()>.35?pick(nb):Rf;add({t:'was',p,R:R0,keep:1},3.5)}
  if(opts.alibi)for(let p=1;p<N;p++)for(let q=p+1;q<N;q++)if(room[pos[p]]===room[pos[q]])add({t:'same',p,q,neg:false,alibi:1,keep:1},6);
  // orden aleatorio ponderado solo con sumas y productos (Math.log da resultados distintos según el motor y el JIT)
  {const it=pool.splice(0);while(it.length){let tot=0;for(const x of it)tot+=x.w;let t=rnd()*tot,j=0;for(;j<it.length-1;j++){t-=it[j].w;if(t<0)break}pool.push(it[j]);it.splice(j,1)}}
  {let ex=0;for(let j=0;j<pool.length;j++)if(pool[j].c.t==='rhas'&&pool[j].c.k!=null&&++ex>4){pool.splice(j,1);j--}}
  let clues=cfg.given?[{t:'given',p:0,cell:pos[0]}]:[];
  const fixK=c=>[c.t,c.p,c.q,c.R,c.o,c.v,c.d,c.k,!!c.neg].join('|'),fixed=new Set();
  if(opts.fixed)for(const c of opts.fixed){if(c.t==='given')continue;const x={...c,_fix:1};delete x._ok;clues.push(x);fixed.add(fixK(x))}
  if(G.evidence)G.evidence.forEach(x=>clues.push({t:'ev',p:x.p,e:x.cell,k:x.kind,n:x.n,keep:2}));
  if(opts.alibi){const aw=shuffle(pool.filter(x=>x.c.alibi)).slice(0,2);aw.forEach(x=>{clues.push(x.c);pool.splice(pool.indexOf(x),1)})}
  if(opts.hora){const hw=shuffle(pool.filter(x=>x.c.t==='was')).slice(0,3);hw.forEach(x=>{clues.push(x.c);pool.splice(pool.indexOf(x),1)})}
  // pistas de la misma persona que se pisan: fila y columna a la vez (la clava en una casilla), o algo de su fila/columna cuando ya se sabe cuál es
  const rowish=c=>c.t==='row'||c.t==='rowobj'||(c.t==='half'&&(c.d==='n'||c.d==='s')),colish=c=>c.t==='col'||c.t==='colobj'||(c.t==='half'&&(c.d==='w'||c.d==='e'));
  const obv=(a,b)=>{if(a.p!==b.p||isBin(a)||isBin(b))return false;
    for(const[x,y]of[[a,b],[b,a]]){if(x.t==='row'&&!x.neg&&(rowish(y)||(y.t==='col'&&!y.neg)))return true;if(x.t==='col'&&!x.neg&&colish(y))return true}
    if(a.neg||b.neg)return false;const T=a.t+'|'+b.t;
    if((T==='on|rhas'||T==='rhas|on')&&a.o===b.o)return true;if(T==='rhas|rhas'&&a.o===b.o)return true;
    if(T==='room|rhas'||T==='rhas|room')return true;return false};
  const clash=(c,set)=>set.some(x=>obv(c,x));
  let since=0;for(const {c} of pool){if(clash(c,clues)||(fixed.size&&fixed.has(fixK(c))))continue;clues.push(c);if(clues.length>=N&&++since>=2){since=0;if(unique(G,clues,60000))break}}
  {let nw=0,na=0,nh=0;for(const c of clues){if(c.keep===1){if(c.t==='wit'&&++nw>3)c.keep=0;if(c.alibi&&++na>2)c.keep=0;if(c.t==='was'&&++nh>4)c.keep=0}}}
  const removed=[];
  // al quitar pistas sobrantes se prueban primero las de norte/oeste, para que queden menos
  for(const c of shuffle(clues.filter(c=>c.t!=='given'&&!c.keep&&!c._fix)).sort((x,y)=>(/north|west/.test(y.t)?1:0)-(/north|west/.test(x.t)?1:0))){const t=clues.filter(x=>x!==c);if(unique(G,t)){clues=t;removed.push(c)}}
  removed.filter(c=>!c.neg).filter(c=>!clash(c,clues)).slice(0,cfg.extras).forEach(c=>{if(!clash(c,clues))clues.push(c)});
  // reserva de declaraciones verdaderas para las pistas
  const inUse=new Set(clues);let reserve=removed.filter(c=>!inUse.has(c)).concat(pool.map(x=>x.c).filter(c=>!inUse.has(c)&&!removed.includes(c)));
  reserve=reserve.filter((c,k,a)=>a.indexOf(c)===k);
  // una declaración falsa (exactamente una), con solución única
  if(opts.liar){
    const fp=[];for(let p=1;p<N;p++){const i=pos[p];
      for(let R=0;R<K;R++)if(room[i]!==R&&!(R===vr&&p!==G.murderer))fp.push({t:'room',p,R,neg:false});
      for(const o of present){const a=nbs(N,i).some(j=>G.obj[j]===o);if(!a)fp.push({t:'adj',p,o,neg:false})}
      for(let q=1;q<N;q++)if(q!==p&&Math.floor(pos[q]/N)<Math.floor(i/N))fp.push({t:'north',p,q})}
    const F=pick(fp);F.lie=true;let set=clues.concat([F]);const chk=set.filter(c=>c!==F&&c.t!=='given');let guard=0;
    while(chk.length&&guard++<400){const k=chk[0];const r=solve(G,set.filter(x=>x!==k).concat([negate(k)]),1,20000);
      if(r.complete&&r.count===0){chk.shift();continue}
      let addc=r.sol?reserve.find(c=>!holds(G,c,r.sol)):reserve[0];if(!addc){addc=null;break}
      reserve=reserve.filter(c=>c!==addc);set.push(addc);chk.push(addc)}
    if(!chk.length)clues=set;else G.opts={...opts,liar:false}}
  G.clues=shuffle(clues.slice()).sort((a,b)=>(a.t==='given'?-1:0)-(b.t==='given'?-1:0));
  if(fixed.size){G.clues.forEach(c=>delete c._fix);reserve=reserve.filter(c=>!fixed.has(fixK(c)))}
  G.reserve=shuffle(reserve).slice(0,60);
  return G;
}

/* ----- creador de casos: declaraciones automáticas y dificultad estimada ----- */
// nivel 1 fácil, 2 media, 3 difícil, 4 muy difícil; score crece con las rondas de deducción y los tanteos
function estimateDiff(G,clues){const[known,fx,trials,rounds]=deduce(G,clues),stuck=fx.some(x=>x===Infinity)||known===Infinity;
  const score=rounds+2*trials+(stuck?6:0)+Math.max(0,G.N-7);
  return{score,rounds,trials,stuck,level:score<=6?1:score<=11?2:score<=20?3:4}}
function customScore(G){const[known,fx]=deduce(G,G.clues),m=G.murderer;
  const self=G.cells.filter(i=>canStand(G.obj[i])&&G.clues.every(c=>isBin(c)||isCount(c)||c.lie||c.p!==m||c.t==='given'||unary(G,c,i)));
  if(self.length&&self.every(i=>G.room[i]===G.room[G.pos[0]]))return -1;
  return range(G.N).slice(1).filter(p=>p!==m&&fx[p]<known).length}
// opts: layout, obj, pos (solución del autor), people, victim, target ('facil'|'medio'|'dificil'), N
function generateCustom(seed,opts){if(opts.pieces)for(const k in opts.pieces)regPiece(k,opts.pieces[k]);const want={facil:1,medio:2,dificil:3}[opts.target]||2,base=CFG[opts.target]||CFG.medio;
  const cfg={...base,N:opts.N,given:true,label:'Creado'};let best=null,bs=-1e9;
  for(let k=0;k<10;k++){const G=generate0('creador',seed+k*7919,undefined,{layout:opts.layout,obj:opts.obj,pos:opts.pos,people:opts.people,victim:opts.victim,cfg,fixed:opts.fixed,...(opts.weapon?{weapon:opts.weapon}:{}),...(opts.wit?{wit:opts.wit}:{}),...(opts.ev?{ev:opts.ev}:{}),...(opts.alibi?{alibi:true}:{})});if(!G)return null;
    G.doors=[];const u=unique(G,G.clues,80000),e=estimateDiff(G,G.clues),ms=customScore(G);G.est=e;
    const sc=(u?100:0)+(ms<0?-30:ms*2)-Math.abs(Math.min(e.level,4)-want)*8;
    if(sc>bs){best=G;bs=sc}if(u&&ms>=Math.ceil((G.N-2)*.6)&&e.level===want)break}
  if(best)best.seed=seed;return best}
