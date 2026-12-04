// Simulador mínimo de Apps Script para ejecutar dev/gh/Codigo.gs en node
const fs=require('fs'),vm=require('vm'),crypto=require('crypto');
function make(file){
  const sheets={};
  const mkSheet=name=>{const rows=[];const sh={name,rows,
    appendRow:r=>{rows.push(r.slice())},getName:()=>name,setName:n=>{delete sheets[name];name=n;sheets[n]=sh},
    getDataRange:()=>({getValues:()=>rows.length?rows.map(r=>{const w=Math.max(...rows.map(x=>x.length));const o=r.slice();while(o.length<w)o.push('');return o}):[[]]}),
    getLastColumn:()=>Math.max(1,...rows.map(r=>r.length)),
    getRange:(r,c,nr,nc)=>{if(typeof r==='string')return{setNumberFormat(){return this},setFontWeight(){return this}};nr=nr||1;nc=nc||1;
      return{setValues:v=>{for(let i=0;i<nr;i++){while(rows.length<r+i)rows.push([]);for(let j=0;j<nc;j++)rows[r-1+i][c-1+j]=v[i][j]}},
        setValue:v=>{while(rows.length<r)rows.push([]);rows[r-1][c-1]=v;return{setFontWeight(){}}},getValues:()=>{const o=[];for(let i=0;i<nr;i++){const rr=[];for(let j=0;j<nc;j++)rr.push((rows[r-1+i]||[])[c-1+j]??'');o.push(rr)}return o},
        setFontWeight(){return this},setNumberFormat(){return this}}},
    setFrozenRows(){},deleteRow:n=>{rows.splice(n-1,1)}};return sh};
  const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=mkSheet(n))};
  const cache={};
  const ctx={SpreadsheetApp:{getActiveSpreadsheet:()=>ss},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},
    CacheService:{getScriptCache:()=>({get:k=>cache[k]||null,put:(k,v)=>{cache[k]=v}})},
    ContentService:{createTextOutput:t=>({setMimeType(){return t}}),MimeType:{JSON:1}},
    Utilities:{getUuid:()=>crypto.randomUUID(),formatDate:d=>d.toISOString().slice(0,10).replace(/-/g,'')},Logger:{log:console.log},console};
  vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);
  return{post:body=>JSON.parse(ctx.doPost({postData:{contents:typeof body==='string'?body:JSON.stringify(body)}})),sheets,ss,ctx}}
module.exports=make;
