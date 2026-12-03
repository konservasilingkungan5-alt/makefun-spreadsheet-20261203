import fs from'node:fs';
const P=process.env,I=P.MAKEFUN_INPUT_DIR??'/input',O=P.MAKEFUN_OUTPUT_DIR??'/output';
const H=['#DIV/0!','#VALUE!','#REF!','#NAME?','#N/A','#NUM!','#CIRC!'];
const E=c=>({e:c}),K=v=>v&&typeof v=='object'&&'e' in v;
const X=/\s*(?:(\d+(?:\.\d+)?)|("(?:[^"]|"")*")|(\$?[A-Z]\$?\d+(?::\$?[A-Z]\$?\d+)?)(?![\w.(])|([A-Za-z_][\w.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/y;
const A=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(src){
 const t=[];let i=0,h;X.lastIndex=0;while(X.lastIndex<src.length&&(h=X.exec(src)))t.push([...h]);
 const p=v=>t[i]&&t[i][5]===v;
 const b=(n,o)=>()=>{let a=n();while(t[i]&&o.includes(t[i][5])){const q=t[i++][5];a=['b',q,a,n()]}return a};
 const m=()=>{
  const k=t[i++];
  if(k[1]!==undefined)return['l',+k[1]];
  if(k[2]!==undefined)return['l',k[2].slice(1,-1).replaceAll('""','"')];
  if(k[3]!==undefined){const s=k[3].replaceAll('$',''),[a,q]=s.split(':');const c=A(a),d=q?A(q):c;return['g',c[0],c[1],d[0],d[1],!q]}
  if(k[4]!==undefined){
   const w=k[4].toUpperCase();
   if(p('(')){i++;const a=[];if(!p(')')){a.push(z());while(p(',')){i++;a.push(z())}}i++;return['f',w,a]}
   if(w=='TRUE'||w=='FALSE')return['l',w=='TRUE'];
   return['m',w];
  }
  const e=z();i++;return e;
 };
 const u=()=>p('-')||p('+')?['n',t[i++][5],u()]:m();
 const g=()=>{let a=u();while(p('%')){i++;a=['p',a]}return a};
 const w=b(g,'^'),l=b(w,'*/'),d=b(l,'+-'),c=b(d,'&');
 const z=b(c,['=','<>','<','>','<=','>=']);
 return z();
}
const N=v=>{if(typeof v=='number')return v;if(v===null)return 0;if(K(v))return v;if(typeof v=='boolean')return v?1:0;const m=/^\s*([+-]?[\d.]+(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v),n=m?+m[1]:NaN;return n===n?m[2]?n/100:n:E(1)};
const T=v=>typeof v=='string'?v:v===null?'':K(v)?v:typeof v=='boolean'?(v?'TRUE':'FALSE'):v===0?'0':''+(+v.toPrecision(15));
const B=v=>typeof v=='boolean'?v:K(v)?v:v===null?false:typeof v=='number'?v!==0:({TRUE:true,FALSE:false})[v.toUpperCase()]??E(1);
const R=v=>typeof v=='number'?0:typeof v=='string'?1:2;
const n=v=>typeof v=='number'?0:typeof v=='string'?'':false;
const C=(a,b)=>{if(a===null)a=n(b);if(b===null)b=n(a);const r=R(a),s=R(b);if(r!==s)return r-s;if(r===1){const x=a.toLowerCase(),y=b.toLowerCase();return(x>y)-(x<y)}return(+a>+b)-(+a<+b)};
const J=x=>Number.isFinite(x)?x:E(5);
function run(text){
 const M=new Map(),L=[];
 for(const line of text.split('\n')){
  if(!line)continue;
  const[ref,s]=line.split('\t');
  const c=ref.charCodeAt(0)-64,r=+ref.slice(1),q=s[0]=='=';
  const x={c,r,ref,f:q};
  if(q){x.ast=parse(s.slice(1));L.push(x)}
  else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  M.set(r*32+c,x);
 }
 const d=new Map();
 for(const x of L){
  const s=new Set();
  const w=n=>{const t=n[0];if(t=='g'){for(let r=n[2];r<=n[4];r++)for(let c=n[1];c<=n[3];c++){const k=r*32+c;M.get(k)?.f&&s.add(k)}}else if(t=='b'){w(n[2]);w(n[3])}else if(t=='n')w(n[2]);else if(t=='p')w(n[1]);else if(t=='f')n[2].forEach(w)};
  w(x.ast);
  d.set(x.r*32+x.c,s);
 }
 const q=new Set();
 for(const x of L){
  const k0=x.r*32+x.c,s=new Set([k0]),t=[...d.get(k0)];
  while(t.length){const k=t.pop();if(k===k0){q.add(k0);break}if(!s.has(k)){s.add(k);t.push(...d.get(k))}}
 }
 const g=(c,r)=>{const k=r*32+c,x=M.get(k);if(x===undefined)return null;if(!x.f)return x.v;if(q.has(k))return E(6);if(x.v===undefined)x.v=e(x.ast)??0;return x.v};
 const y=n=>n[0]=='g'?[n[1],n[2],n[3],n[4]]:null;
 const W=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(c,r));return o};
 const m=a=>{const o=[];for(const x of a){const q=y(x);if(q!==null){for(const v of W(q)){if(K(v))return v;if(typeof v=='number')o.push(v)}}else{const v=N(e(x));if(K(v))return v;o.push(v)}}return o};
 const V=(v,l,t)=>{let f=-1;for(let k=0;k<l.length;k++){const x=l[k];if(x===null||v===null||K(x)||K(v)||R(x)!==R(v))continue;const o=C(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
 const Z=x=>{const v=N(e(x));return K(v)?v:Math.trunc(v)};
 const G=h=>a=>{const x=m(a);if(K(x))return x;return h(x)};
 const s=(a,l)=>{const t=T(e(a[0]));if(K(t))return t;const n=a.length===2?Z(a[1]):1;if(K(n))return n;if(n<0)return E(1);return l?t.slice(0,n):n===0?'':t.slice(-n)};
 const D=(a,k)=>{let n=N(e(a[0]));if(K(n))return n;n-=n%1;if(!(n>=61&&n<=2958465))return E(5);const d=new Date(n*864e5-2209161600000);return[d.getUTCFullYear(),d.getUTCMonth()+1,d.getUTCDate()][k]};
 const U={
  SUM:G(x=>J(x.reduce((a,b)=>a+b,0))),
  AVERAGE:G(x=>x.length?J(x.reduce((a,b)=>a+b,0)/x.length):E(0)),
  MIN:G(x=>x.length?Math.min(...x):0),
  MAX:G(x=>x.length?Math.max(...x):0),
  COUNT:a=>{let n=0;for(const x of a){const q=y(x);if(q!==null){for(const v of W(q))if(typeof v=='number')n++}else{const v=e(x);if(typeof v!='object'&&(typeof v!='string'||!K(N(v))))n++}}return n},
  IF:a=>{const c=B(e(a[0]));if(K(c))return c;return c?e(a[1]):e(a[2])},
  VLOOKUP:a=>{const v=e(a[0]);if(K(v))return v;const q=y(a[1]);if(q===null)return E(1);const c=Z(a[2]);if(K(c))return c;const z=a.length===4?B(e(a[3])):true;if(K(z))return z;if(c<1||c>q[2]-q[0]+1)return E(c<1?1:2);const k=V(v,W([q[0],q[1],q[0],q[3]]),z?1:0);return k<0?E(4):g(q[0]+c-1,q[1]+k)},
  INDEX:a=>{const q=y(a[0]);if(q===null)return E(1);let r=Z(a[1]);if(K(r))return r;let c=1;if(a.length===3){c=Z(a[2]);if(K(c))return c}else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1||r>q[3]-q[1]+1||c>q[2]-q[0]+1)return E(r<1||c<1?1:2);return g(q[0]+c-1,q[1]+r-1)},
  MATCH:a=>{const v=e(a[0]);if(K(v))return v;const q=y(a[1]);if(q===null)return E(1);let t=a.length===3?Z(a[2]):1;if(K(t))return t;t=Math.sign(t);if(q[1]!==q[3]&&q[0]!==q[2])return E(4);const k=V(v,W(q),t);return k<0?E(4):k+1},
  CONCAT:a=>{let s='';for(const x of a){const q=y(x);for(const v of q!==null?W(q):[e(x)]){const t=T(v);if(K(t))return t;s+=t}}return s},
  LEFT:a=>s(a,1),
  RIGHT:a=>s(a,0),
  LEN:a=>{const t=T(e(a[0]));return K(t)?t:t.length},
  DATE:a=>{const p=[];for(const x of a){const v=Z(x);if(K(v))return v;p.push(v)}const[yy,mm,dd]=p;if(yy<1900||yy>9999)return E(5);const n=(Date.UTC(yy,mm-1,dd)+2209161600000)/864e5;return n>=61&&n<=2958465?n:E(5)},
  YEAR:a=>D(a,0),
  MONTH:a=>D(a,1),
  DAY:a=>D(a,2),
 };
 const b=(o,a,c)=>{
  if(o=='&'){const s=T(a),t=T(c);return K(s)?s:K(t)?t:s+t}
  if('=<>'.includes(o[0])){if(K(a))return a;if(K(c))return c;const d=C(a,c);return{'=':d===0,'<>':d!==0,'<':d<0,'>':d>0,'<=':d<=0,'>=':d>=0}[o]}
  const x=N(a);if(K(x))return x;const y=N(c);if(K(y))return y;
  if(o==='^'){if(x===0&&y===0)return E(5);if(x===0&&y<0)return E(0);const v=Math.pow(x,y);return Number.isNaN(v)?E(5):J(v)}
  if(o==='/')return y===0?E(0):J(x/y);
  return J(o=='+'?x+y:o=='-'?x-y:x*y);
 };
 const e=n=>{
  if(n===undefined)return E(1);
  switch(n[0]){
   case'l':return n[1];
   case'g':return n[5]?g(n[1],n[2]):E(1);
   case'm':return E(3);
   case'n':{const v=e(n[2]);if(n[1]==='+')return v;const x=N(v);return K(x)?x:-x}
   case'p':{const x=N(e(n[1]));return K(x)?x:x/100}
   case'f':{const u=U[n[1]];return u===undefined?E(3):u(n[2])}
   default:return b(n[1],e(n[2]),e(n[3]));
  }
 };
 const F=v=>K(v)?H[v.e]:typeof v=='boolean'?(v?'TRUE':'FALSE'):typeof v=='string'?JSON.stringify(v):''+(v||0);
 return L.map(x=>`${x.ref}\t${F(g(x.c,x.r))}\n`).join('');
}
for(const id of fs.readdirSync(I)){fs.mkdirSync(O+'/'+id,{recursive:true});fs.writeFileSync(O+'/'+id+'/values.txt',run(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')))}
