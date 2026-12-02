import*as fs from'node:fs';const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;const E=c=>({e:c}),z=v=>v!==null&&typeof v==='object'&&typeof v.e==='string',D='#DIV/0!',V='#VALUE!',R='#REF!',N='#NAME?',A='#N/A',U='#NUM!',i=c=>{throw E(c)};
function P(s){let i=0;const at=ops=>{for(const o of ops)if(s.startsWith(o,i)){i+=o.length;return o}};const lv=(nx,ops)=>()=>{let a=nx(),o;while(o=at(ops))a=['b',o,a,nx()];return a};const cmp=lv(lv(lv(lv(lv(()=>{let a=un();while(s[i]==='%'){i++;a=['n','%',a]}return a},'^'),'*/'),'+-'),'&'),['<>','<=','>=','=','<','>']);
function un(){if(s[i]==='-'||s[i]==='+'){const o=s[i++];return['n',o,un()]}return prim()}
const rd=()=>{const m=/^\$?([A-Z])\$?([1-9]\d{0,2})/.exec(s.slice(i));i+=m[0].length;return[m[1].charCodeAt(0)-64,+m[2]]};
function prim(){const t=s.slice(i),ch=t[0];if(ch==='('){i++;const e=cmp();i++;return e}if(ch==='"'){const m=/^"((?:[^"]|"")*)"/.exec(t);i+=m[0].length;return['l',m[1].replaceAll('""','"')]}if(/\d/.test(ch)){const m=/^\d+\.?\d*/.exec(t);i+=m[0].length;return['l',+m[0]]}if(/^\$?[A-Z]\$?[1-9]/.test(t)){const a=rd();if(s[i]===':'){i++;const b=rd();return['g',a[0],a[1],b[0],b[1]]}return['r',a[0],a[1]]}const m=/^[A-Za-z_][A-Za-z0-9_.]*/.exec(t),w=m[0].toUpperCase();i+=m[0].length;if(s[i]==='('){i++;const a=[];if(s[i]!==')')do{a.push(cmp())}while(s[i]===','&&++i);i++;return['f',w,a]}return w==='TRUE'?['l',true]:w==='FALSE'?['l',false]:['w']}
return cmp()}
function B(u){const C=new Map();for(const q of u.split('\n')){if(!q)continue;const[ref,s]=q.split('\t'),c=ref.charCodeAt(0)-64,r=+ref.slice(1),x={c,r,ref};if(s[0]==='=')x.ast=P(s.slice(1));else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;C.set(r*32+c,x)}
const G=[...C.values()].filter(x=>x.ast);
for(const f of G){const j2=JSON.stringify(f.ast),ks=new Set();for(const m of j2.matchAll(/"r",(\d+),(\d+)/g))ks.add(m[2]*32+ +m[1]);for(const m of j2.matchAll(/"g",(\d+),(\d+),(\d+),(\d+)/g))for(const y of G)if(y.c>=+m[1]&&y.c<=+m[3]&&y.r>=+m[2]&&y.r<=+m[4])ks.add(y.r*32+y.c);f.dep=ks}
for(const f of G){const sn=new Set(),st=[...f.dep];while(st.length){const k=st.pop(),y=C.get(k);if(y===f){f.circ=1;break}if(sn.has(k))continue;sn.add(k);for(const h of y?.dep??[])st.push(h)}}
const g=(c,r)=>{const x=C.get(r*32+c);if(!x)return null;if(!x.ast)return x.v;if(x.circ)return E('#CIRC!');if(!('v'in x)){try{x.v=ev(x.ast)}catch(e){if(!z(e))throw e;x.v=e}if(x.v===null)x.v=0}return x.v};
const h=(c,r)=>{const v=g(c,r);if(z(v))throw v;return v};
const j=x=>isFinite(x)?x:E(U),sm=x=>x.reduce((s,y)=>s+y,0);
const T=v=>{if(typeof v==='number')return v;if(v===null)return 0;if(typeof v==='boolean')return v?1:0;const m=/^\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?)\s*(%?)\s*$/.exec(v);if(!m)i(V);return m[2]?+m[1]/100:+m[1]};
const S=v=>{if(typeof v==='string')return v;if(v===null)return'';if(typeof v==='boolean')return v?'TRUE':'FALSE';return String(Number(v.toPrecision(15)))};
const Y=v=>{if(typeof v==='boolean')return v;if(v===null)return false;if(typeof v==='number')return v!==0;const u=v.toUpperCase();if(u==='TRUE')return true;if(u==='FALSE')return false;i(V)};
const K=v=>typeof v==='number'?0:typeof v==='string'?1:2,d=(a,b)=>{const bl=(v,o)=>v===null?(typeof o==='number'?0:typeof o==='string'?'':false):v;a=bl(a,b);b=bl(b,a);const ra=K(a),rb=K(b);if(ra!==rb)return ra-rb;if(ra===1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0};
const X=n=>n[0]==='g'?n.slice(1):n[0]==='r'?[n[1],n[2],n[1],n[2]]:null;
const Z=q=>{const o=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)o.push(g(c,r));return o};
const H=w=>{const o=[];for(const a of w){const q=X(a);if(q)for(const v of Z(q)){if(z(v))throw v;if(typeof v==='number')o.push(v)}else o.push(T(ev(a)))}return o};
const L=(v,w,t)=>{let f=-1;for(let k=0;k<w.length;k++){const x=w[k];if(x===null||z(x)||K(x)!==K(v))continue;const o=d(x,v);if(t===0){if(o===0)return k}else if(t===1?o<=0:o>=0)f=k;else break}return f};
const cn=(a,lo,hi)=>a.length>=lo&&a.length<=hi,J=n=>Math.trunc(T(ev(n)));
const W=(a,y)=>{const q=X(a[y]);if(!q)i(V);return q};
const e=(a,l)=>{if(!cn(a,1,2))i(V);const t=S(ev(a[0])),n=a[1]?J(a[1]):1;if(n<0)i(V);return l?t.slice(0,n):n===0?'':t.slice(-n)};
const p=(a,k)=>{if(!cn(a,1,1))i(V);const n=Math.floor(T(ev(a[0])));if(n<61||n>2958465)i(U);const t=new Date((n-25569)*864e5).toISOString();return[+t.slice(0,4),+t.slice(5,7),+t.slice(8,10)][k]};
const m=(a,f)=>{const x=H(a);return x.reduce(f,x.length?x[0]:0)};
const F={SUM:a=>j(sm(H(a))),AVERAGE:a=>{const x=H(a);if(!x.length)i(D);return j(sm(x)/x.length)},MIN:a=>m(a,(m,y)=>y<m?y:m),MAX:a=>m(a,(m,y)=>y>m?y:m),
COUNT:a=>{let n=0;for(const x of a){const q=X(x);if(q){for(const v of Z(q))n+=typeof v==='number';continue}let v;try{v=ev(x)}catch{continue}if(typeof v==='number'||typeof v==='boolean')n++;else if(typeof v==='string')try{T(v);n++}catch{}}return n},
IF:a=>{if(!cn(a,2,3))i(V);return Y(ev(a[0]))?ev(a[1]):a[2]?ev(a[2]):false},
VLOOKUP:a=>{if(!cn(a,3,4))i(V);const v=ev(a[0]);if(v===null)i(A);const q=W(a,1),o=J(a[2]),ap=a[3]?Y(ev(a[3])):true;if(o<1)i(V);if(o>q[2]-q[0]+1)i(R);const k=L(v,Z([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)i(A);return h(q[0]+o-1,q[1]+k)},
INDEX:a=>{if(!cn(a,2,3))i(V);const q=W(a,0);let r=J(a[1]),c=1;if(a[2])c=J(a[2]);else if(q[1]===q[3]&&q[2]>q[0]){c=r;r=1}if(r<1||c<1)i(V);if(r>q[3]-q[1]+1||c>q[2]-q[0]+1)i(R);return h(q[0]+c-1,q[1]+r-1)},
MATCH:a=>{if(!cn(a,2,3))i(V);const v=ev(a[0]);if(v===null)i(A);const q=W(a,1);let t=1;if(a[2])t=Math.sign(J(a[2]));if(q[1]!==q[3]&&q[0]!==q[2])i(A);const k=L(v,Z(q),t);if(k<0)i(A);return k+1},
CONCAT:a=>{let s='';for(const x of a){const q=X(x);for(const v of q?Z(q):[ev(x)]){if(z(v))throw v;s+=S(v)}}return s},
LEFT:a=>e(a,1),RIGHT:a=>e(a,0),LEN:a=>{if(!cn(a,1,1))i(V);return S(ev(a[0])).length},
DATE:a=>{if(!cn(a,3,3))i(V);const p=a.map(J);if(p[0]<1900||p[0]>9999)i(U);const s=Date.UTC(p[0],p[1]-1,p[2])/864e5+25569;if(s<61||s>2958465)i(U);return s},
YEAR:a=>p(a,0),MONTH:a=>p(a,1),DAY:a=>p(a,2)};
function ev(n){const k=n[0];if(k==='l')return n[1];if(k==='r')return h(n[1],n[2]);if(k==='g')i(V);if(k==='w')i(N);if(k==='n'){const v=ev(n[2]);return n[1]==='+'?v:n[1]==='%'?T(v)/100:-T(v)}if(k==='f'){const f=F[n[1]];if(!f)i(N);return f(n[2])}const a=ev(n[2]),o=n[1],b=ev(n[3]);if(o==='&')return S(a)+S(b);if('=<>' .includes(o[0])){const x=d(a,b);return{'=':x===0,'<>':x!==0,'<':x<0,'>':x>0,'<=':x<=0,'>=':x>=0}[o]}const x=T(a),y=T(b);if(o==='^'){if(x===0&&y===0)i(U);if(x===0&&y<0)i(D);const p=Math.pow(x,y);if(p!==p)i(U);return j(p)}if(o==='/'){if(y===0)i(D);return j(x/y)}return j(o==='+'?x+y:o==='-'?x-y:x*y)}
return G.map(f=>{const v=g(f.c,f.r);return f.ref+'\t'+(z(v)?v.e:typeof v==='string'?JSON.stringify(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):String(v))+'\n'}).join('')}
for(const d of fs.readdirSync(I)){fs.mkdirSync(`${O}/${d}`,{recursive:true});fs.writeFileSync(`${O}/${d}/values.txt`,B(fs.readFileSync(`${I}/${d}/workbook.txt`,'utf8')))}
