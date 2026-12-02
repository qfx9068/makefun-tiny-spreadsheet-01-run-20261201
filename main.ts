import*as fs from'node:fs';
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
const E=c=>({e:c}),isE=v=>v!==null&&typeof v==='object'&&typeof v.e==='string';
const D='#DIV/0!',V='#VALUE!',R='#REF!',N='#NAME?',A='#N/A',U='#NUM!',C='#CIRC!',fl=Math.floor;
function parse(s){let i=0;
const sk=()=>{while(s[i]===' ')i++;};
const at=ops=>{sk();for(const o of ops)if(s.startsWith(o,i)){i+=o.length;return o;}return null;};
const lv=(nx,ops)=>()=>{let a=nx(),o;while(o=at(ops))a=['b',o,a,nx()];return a;};
const cmp=lv(lv(lv(lv(lv(pct,['^']),['*','/']),['+','-']),['&']),['<>','<=','>=','=','<','>']);
function pct(){let a=un();sk();while(s[i]==='%'){i++;a=['p',a];sk();}return a;}
function un(){sk();if(s[i]==='-'||s[i]==='+'){const o=s[i++];return['n',o,un()];}return prim();}
const rd=()=>{const m=/^\$?[A-Z]\$?[1-9]\d{0,2}/.exec(s.slice(i)),t=m[0].replaceAll('$','');i+=m[0].length;return[t.charCodeAt(0)-64,+t.slice(1)];};
function prim(){sk();const ch=s[i];
if(ch==='('){i++;const e=cmp();sk();i++;return e;}
if(ch==='"'){const m=/^"((?:[^"]|"")*)"/.exec(s.slice(i));i+=m[0].length;return['l',m[1].replaceAll('""','"')];}
if(ch>='0'&&ch<='9'){const m=/^\d+(\.\d+)?/.exec(s.slice(i));i+=m[0].length;return['l',+m[0]];}
if(/^\$?[A-Z]\$?[1-9]/.test(s.slice(i))){const a=rd();sk();
if(s[i]===':'){i++;sk();const b=rd();return['g',Math.min(a[0],b[0]),Math.min(a[1],b[1]),Math.max(a[0],b[0]),Math.max(a[1],b[1])];}
return['r',a[0],a[1]];}
const wm=/^[A-Za-z_][A-Za-z0-9_.]*/.exec(s.slice(i)),w=wm[0].toUpperCase();i+=wm[0].length;sk();
if(s[i]==='('){i++;const a=[];sk();if(s[i]!==')'){a.push(cmp());for(;;){sk();if(s[i]===','){i++;a.push(cmp());}else break;}}sk();i++;return['f',w,a];}
return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w'];}
return cmp();}
function workbook(text){const cells=new Map();
for(const line of text.split('\n')){if(!line)continue;const t=line.indexOf('\t'),ref=line.slice(0,t),s=line.slice(t+1),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};
if(s[0]== '=')x.ast=parse(s.slice(1));else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
cells.set(r*32+c,x);}
const forms=[...cells.values()].filter(x=>x.ast),deps=new Map();
const W=(n,ks,rs)=>{if(n[0]==='r')ks.add(n[2]*32+n[1]);else if(n[0]==='g')rs.push(n);else if(n[0]==='b'){W(n[2],ks,rs);W(n[3],ks,rs);}else if(n[0]==='n'||n[0]==='p')W(n[n.length-1],ks,rs);else if(n[0]==='f')for(const a of n[2])W(a,ks,rs);};
for(const f of forms){const ks=new Set(),rs=[];W(f.ast,ks,rs);
for(const q of rs)for(const g of forms)if(g.c>=q[1]&&g.c<=q[3]&&g.r>=q[2]&&g.r<=q[4])ks.add(g.r*32+g.c);
deps.set(f,ks);}
const circ=new Set();
for(const f of forms){const seen=new Set(),st=[...deps.get(f)];while(st.length){const k=st.pop(),g=cells.get(k);if(g===f){circ.add(f);break;}if(seen.has(k))continue;seen.add(k);for(const h of deps.get(g)??[])st.push(h);}}
const get=(c,r)=>{const x=cells.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(circ.has(x))return E(C);
if(!('v'in x)){try{x.v=ev(x.ast);}catch(e){if(!isE(e))throw e;x.v=e;}if(x.v===null)x.v=0;}return x.v;};
const val=(c,r)=>{const v=get(c,r);if(isE(v))throw v;return v;};
const fin=x=>Number.isFinite(x)?x:E(U);
const toNum=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(typeof v==='boolean')return v?1:0;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);if(!m)throw E(V);return m[2]?+m[1]/100:+m[1];};
const toText=v=>{if(typeof v==='string')return v;if(v===null)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';return v===0?'0':String(Number(v.toPrecision(15)));};
const toBool=v=>{if(typeof v==='boolean')return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();if(u==='TRUE')return true;if(u==='FALSE')return false;throw E(V);};
const rank=v=>typeof v==='number'?0:typeof v==='string'?1:2;
const ord=(a,b)=>{const bl=(v,o)=>v===null?(typeof o==='number'?0:typeof o==='string'?'':false):v;a=bl(a,b);b=bl(b,a);
const ra=rank(a),rb=rank(b);if(ra!==rb)return ra<rb?-1:1;
if(ra===1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0;}
const x=Number(a),y=Number(b);return x<y?-1:x>y?1:0;};
const rectOf=n=>n[0]==='g'?n.slice(1):n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
const cellsOf=q=>{const out=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)out.push(get(c,r));return out;};
const numbers=args=>{const out=[];for(const a of args){const q=rectOf(a);
if(q)for(const v of cellsOf(q)){if(isE(v))throw v;if(typeof v==='number')out.push(v);}
else out.push(toNum(ev(a)));}return out;};
const lookup=(v,list,t)=>{let f=-1;for(let k=0;k<list.length;k++){const x=list[k];if(x===null||isE(x)||rank(x)!==rank(v))continue;const o=ord(x,v);
if(t===0){if(o===0)return k;}else if(t===1?o<=0:o>=0)f=k;else break;}return f;};
const cnt=(a,lo,hi)=>a.length>=lo&&a.length<=hi,intOf=n=>Math.trunc(toNum(ev(n)));
const qr=(a,j)=>{const q=rectOf(a[j]);if(!q)throw E(V);return q;};
const side=(a,left)=>{if(!cnt(a,1,2))throw E(V);const t=toText(ev(a[0])),n=a.length===2?intOf(a[1]):1;if(n<0)throw E(V);return left?t.slice(0,n):n===0?'':t.slice(-n);};
const part=(a,k)=>{if(!cnt(a,1,1))throw E(V);const n=fl(toNum(ev(a[0])));if(n<61||n>2958465)throw E(U);const t=new Date((n-25569)*864e5);return[t.getUTCFullYear(),t.getUTCMonth()+1,t.getUTCDate()][k];};
const F={SUM:a=>fin(numbers(a).reduce((s,y)=>s+y,0)),
AVERAGE:a=>{const xs=numbers(a);if(xs.length===0)throw E(D);return fin(xs.reduce((s,y)=>s+y,0)/xs.length);},
MIN:a=>{const xs=numbers(a);return xs.reduce((m,y)=>y<m?y:m,xs.length?xs[0]:0);},
MAX:a=>{const xs=numbers(a);return xs.reduce((m,y)=>y>m?y:m,xs.length?xs[0]:0);},
COUNT:a=>{let n=0;for(const x of a){const q=rectOf(x);if(q){for(const v of cellsOf(q))if(typeof v==='number')n++;continue;}let v;try{v=ev(x);}catch{continue;}if(typeof v==='number')n++;else if(typeof v==='boolean'||typeof v==='string'&&/^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?\s*%?\s*$/.test(v))n++;}return n;},
IF:a=>{if(!cnt(a,2,3))throw E(V);return toBool(ev(a[0]))?ev(a[1]):a.length===3?ev(a[2]):false;},
VLOOKUP:a=>{if(!cnt(a,3,4))throw E(V);const v=ev(a[0]);if(v===null)throw E(A);const q=qr(a,1),col=intOf(a[2]),ap=a.length===4?toBool(ev(a[3])):true;if(col<1)throw E(V);if(col>q[2]-q[0]+1)throw E(R);const k=lookup(v,cellsOf([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)throw E(A);return val(q[0]+col-1,q[1]+k);},
INDEX:a=>{if(!cnt(a,2,3))throw E(V);const q=qr(a,0);let row=intOf(a[1]),col=1;if(a.length===3)col=intOf(a[2]);else if(q[1]===q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)throw E(V);if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw E(R);return val(q[0]+col-1,q[1]+row-1);},
MATCH:a=>{if(!cnt(a,2,3))throw E(V);const v=ev(a[0]);if(v===null)throw E(A);const q=qr(a,1);let t=1;if(a.length===3)t=Math.sign(intOf(a[2]));if(q[1]!==q[3]&&q[0]!==q[2])throw E(A);const k=lookup(v,cellsOf(q),t);if(k<0)throw E(A);return k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rectOf(x);for(const v of q?cellsOf(q):[ev(x)]){if(isE(v))throw v;s+=toText(v);}}return s;},
LEFT:a=>side(a,1),RIGHT:a=>side(a,0),
LEN:a=>{if(!cnt(a,1,1))throw E(V);return toText(ev(a[0])).length;},
DATE:a=>{if(!cnt(a,3,3))throw E(V);const p=a.map(intOf);if(p[0]<1900||p[0]>9999)throw E(U);const ms=p[0]*12+p[1]-1,yy=fl(ms/12),s=Date.UTC(yy,ms-yy*12,1)/864e5+p[2]-1+25569;if(s<61||s>2958465)throw E(U);return s;},
YEAR:a=>part(a,0),MONTH:a=>part(a,1),DAY:a=>part(a,2)};
function ev(n){const k=n[0];
if(k==='l')return n[1];if(k==='r')return val(n[1],n[2]);if(k==='g')throw E(V);if(k==='w')throw E(N);
if(k==='n'){const v=ev(n[2]);if(n[1]==='+')return v;const x=toNum(v);return x===0?0:-x;}
if(k==='p')return toNum(ev(n[1]))/100;
if(k==='f'){if(!Object.hasOwn(F,n[1]))throw E(N);return F[n[1]](n[2]);}
const a=ev(n[2]),op=n[1];
if(op==='&')return toText(a)+toText(ev(n[3]));
const b=ev(n[3]);
if(op==='='||op==='<>'||op==='<'||op==='>'||op==='<='||op==='>='){const o=ord(a,b);return op==='='?o===0:op==='<>'?o!==0:op==='<'?o<0:op==='>'?o>0:op==='<='?o<=0:o>=0;}
const x=toNum(a),y=toNum(b);
if(op==='+')return fin(x+y);if(op==='-')return fin(x-y);if(op==='*')return fin(x*y);
if(op==='/'){if(y===0)throw E(D);return fin(x/y);}
if(x===0&&y===0)throw E(U);if(x===0&&y<0)throw E(D);
const p=Math.pow(x,y);if(Number.isNaN(p))throw E(U);return fin(p);}
const fmt=v=>isE(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v===0?0:v);
return forms.map(f=>`${f.ref}\t${fmt(get(f.c,f.r))}\n`).join('');}
for(const id of fs.readdirSync(I).sort()){fs.mkdirSync(`${O}/${id}`,{recursive:true});fs.writeFileSync(`${O}/${id}/values.txt`,workbook(fs.readFileSync(`${I}/${id}/workbook.txt`,'utf8')));}
