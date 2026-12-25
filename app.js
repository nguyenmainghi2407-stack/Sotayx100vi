'use strict';
const B=window.BOOK, CH=B.chapters, KEY='x100vi.v1';
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
const blank=()=>({size:16,theme:null,last:null,read:{},marks:{},tips:{},hl:{},notes:[]});
let S=blank(), canStore=true;
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){canStore=false}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){canStore=false;toast('Không lưu được. Hãy kiểm tra dung lượng hoặc chế độ riêng tư.')}}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2200)}

/* index of every tappable item */
const ITEMS={}, BYCH={};
CH.forEach((c,ci)=>{BYCH[c.id]=ci;c.blocks.forEach((b,bi)=>{
  const add=(sub,text)=>{const id=c.id+':'+bi+(sub===null?'':'.'+sub);ITEMS[id]={id,ch:c.id,text}};
  if(b.t==='head'||b.t==='para')add(null,b.text);
  if(b.t==='box')add(null,b.title+': '+b.text);
  if(b.t==='ev')add(null,b.label+': '+b.value);
  if(b.t==='table')b.rows.forEach((r,i)=>add(i,r[0]+': '+r[1]));
  if(b.t==='checks')b.items.forEach((x,i)=>add(i,x));
})});
const label=c=>(c.kicker==='VIBE'?'Vibe · ':c.kicker.startsWith('CÔNG THỨC C')?c.kicker.slice(-2)+' · ':'')+c.title;

function cls(id){return 'item'+(S.hl[id]?' hl':'')+(S.tips[id]?' saved':'')+(S.notes.some(n=>n.item===id)?' noted':'')}
function blocks(c){return c.blocks.map((b,bi)=>{
  const id=c.id+':'+bi, at=(i,x='')=>`class="${x} ${cls(i)}" data-id="${i}"`;
  if(b.t==='head')return `<h2 ${at(id)}><span>${esc(b.text)}</span></h2>`;
  if(b.t==='para')return `<p ${at(id,b.italic?'it':'')}>${esc(b.text)}</p>`;
  if(b.t==='box')return `<div ${at(id,'box'+(b.rose?' rose':''))}><b>${esc(b.title)}</b>${esc(b.text)}</div>`;
  if(b.t==='ev')return `<div ${at(id,'ev')}><span>${esc(b.label)}</span><strong>${esc(b.value)}</strong></div>`;
  if(b.t==='table')return `<div class="card">${b.rows.map((r,i)=>`<div ${at(id+'.'+i,'row'+(b.hl.includes(r[0])?' key':''))}><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join('')}</div>`;
  if(b.t==='checks')return `<div class="checks">${b.items.map((x,i)=>`<div ${at(id+'.'+i)}><i></i><span>${esc(x)}</span></div>`).join('')}</div>`;
  if(b.t==='imgs')return `<div class="imgs">${b.files.map(f=>`<img src="${f}" alt="Ảnh mẫu" data-zoom="${f}">`).join('')}</div><p class="cap">${esc(b.caption)}</p>`;
  return ''}).join('')}

function setTop(html){$('#top').innerHTML=html}
function tab(t){document.querySelectorAll('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.tab===t))}
const aa='<button data-act="aa" aria-label="Cỡ chữ và giao diện">Aa</button>';
function head(title){setTop(`<span style="min-width:44px"></span><span class="t">${esc(title)}</span>${aa}`)}
let current=null;

function home(){tab('home');head(B.brand);
  const n=Object.keys(S.read).length, l=S.last&&CH[BYCH[S.last.ch]];
  let num=0;
  $('#view').innerHTML=`<div class="hero"><small>${esc(B.brand)}</small><h1>${esc(B.title)}</h1><em>${esc(B.subtitle)}</em><p style="font-size:.78em;margin-top:14px;color:#D8CFBD">${esc(B.tagline)}</p></div>
  ${l?`<a class="card entry" style="display:block" href="#c/${l.id}/resume"><small>ĐỌC TIẾP</small><span class="serif">${esc(label(l))}</span></a>`:''}
  <p class="empty" style="font-size:.85em">Đã đọc ${n}/${CH.length} trang${S.ready?' · Đã sẵn sàng đọc offline':''}</p>
  <h2><span>Mục lục</span></h2><div class="list">${CH.map(c=>{const sub=c.kicker==='VIBE';if(!sub)num++;
    return `<a href="#c/${c.id}" class="${sub?'sub':''}">${sub?'':`<span class="n">${String(num).padStart(2,'0')}</span>`}<span class="serif">${esc(sub?label(c):c.title)}</span>${S.marks[c.id]?'<span>♥</span>':''}<span class="done">${S.read[c.id]?'✓':''}</span></a>`}).join('')}</div>`;
  window.scrollTo(0,0)}

function chapter(id,arg){const i=BYCH[id];if(i===undefined)return home();
  const c=CH[i];current=id;tab('home');
  setTop(`<button data-act="toc" aria-label="Mục lục">‹</button><span class="t">${esc(c.title)}</span>${aa}<button data-act="mark" aria-label="Đánh dấu chương">${S.marks[id]?'♥':'♡'}</button>`);
  const prev=CH[i-1],next=CH[i+1], notes=S.notes.filter(n=>n.ch===id);
  const keep=arg==='resume'&&S.last&&S.last.ch===id?S.last.y:0;
  $('#view').innerHTML=`<div class="kicker">${esc(c.kicker)} · ${i+1}/${CH.length}</div><h1>${esc(c.title)}</h1>${blocks(c)}
  <h2><span>Ghi chú của tôi</span></h2>${notes.map(noteCard).join('')||'<p class="empty">Chưa có ghi chú. Chạm vào một dòng bất kỳ để tô sáng, lưu mẹo hoặc ghi chú.</p>'}
  <button class="btn" data-act="newnote">+ Ghi chú cho trang này</button>
  <div class="pager">${prev?`<a href="#c/${prev.id}"><small>‹ Trước</small>${esc(label(prev))}</a>`:'<span style="flex:1"></span>'}${next?`<a href="#c/${next.id}"><small>Tiếp ›</small>${esc(label(next))}</a>`:'<span style="flex:1"></span>'}</div>`;
  window.scrollTo(0,keep);
  if(arg&&arg!=='resume'){const el=document.querySelector(`[data-id="${CSS.escape(id+':'+arg)}"]`);if(el){el.scrollIntoView({block:'center'});el.classList.add('flash')}}
  S.read[id]=1;S.last={ch:id,y:window.scrollY,open:true};save();progress()}

/* quick-access library: links into the original chapters only */
const LIB=[
['Exposure Triangle','Ba yếu tố phơi sáng',['ba-yeu-to-phoi-sang']],
['ISO','Độ nhạy sáng',['iso']],
['Shutter Speed','Tốc độ màn trập',['toc-do-man-trap']],
['Aperture','Khẩu độ',['khau-do']],
['Autofocus','Lấy nét',['lay-net-va-drive']],
['White Balance','Cân bằng trắng',['can-bang-trang']],
['Film Simulations','Nền màu',['hieu-tung-thong-so-mau']],
['Custom Film Recipes','Công thức màu',['chon-recipe-nao','be-am','trong-thu','xam-trong','toi-trong','nang-he','film-han','cach-nhap-va-luu-recipe','sao-luu-va-thay-cong-thuc']],
['Exposure Compensation','Bù sáng',['ba-yeu-to-phoi-sang','chup-toi-va-flash','toi-ma-van-trong']],
['Shooting Modes','Chế độ chụp',['ba-yeu-to-phoi-sang','lay-net-va-drive']],
['Flash Photography','Đèn flash',['chup-toi-va-flash']],
['Street Photography','Đường phố',['vibe-film-han','vibe-nang-he'],1],
['Portrait Photography','Chân dung',['anh-sang-va-chup-da','vibe-be-am']],
['Travel Photography','Du lịch',['vibe-trong-thu','vibe-nang-he'],1],
['Camera Maintenance','Giữ máy, lau kính',['anh-trong-va-ro'],1]];
function lib(){tab('lib');head('Thư viện');
  $('#view').innerHTML=`<div class="kicker">TRA NHANH</div><h1>Thư viện kiến thức</h1>${LIB.map(([en,vi,ids,rel])=>`<details class="card entry"><summary class="serif">${en} <span style="color:var(--mute);font-size:.85em">· ${vi}</span></summary>
  ${rel?'<p class="empty" style="font-size:.82em">Sổ tay chưa có chương riêng cho chủ đề này. Các trang liên quan:</p>':''}<div class="list">${ids.filter(i=>i in BYCH).map(i=>`<a href="#c/${i}"><span class="serif">${esc(label(CH[BYCH[i]]))}</span><span>›</span></a>`).join('')}</div></details>`).join('')}`;
  window.scrollTo(0,0)}

const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase();
function marked(text,words){const t=text.normalize('NFC'), f=Array.from(t,ch=>fold(ch)[0]||ch).join('');
  const on=new Array(t.length).fill(false);
  if(f.length===t.length)words.forEach(w=>{for(let p=f.indexOf(w);p>-1;p=f.indexOf(w,p+1))on.fill(true,p,p+w.length)});
  let out='',open=false;for(let i=0;i<t.length;i++){if(on[i]!==open){out+=on[i]?'<mark>':'</mark>';open=on[i]}out+=esc(t[i])}return out+(open?'</mark>':'')}
let query='';
function search(){tab('search');head('Tìm kiếm');
  $('#view').innerHTML=`<input type="search" id="q" placeholder="Tìm trong sổ tay (không cần gõ dấu)" value="${esc(query)}" autocomplete="off"><div id="res"></div>`;
  const run=()=>{query=$('#q').value;const w=fold(query).split(/\s+/).filter(Boolean),res=[];
    if(w.length){CH.forEach(c=>{const all=x=>w.every(k=>fold(x).includes(k));
      if(all(label(c)))res.push({c,text:label(c),to:''});
      Object.values(ITEMS).filter(it=>it.ch===c.id&&all(it.text+' '+label(c))&&w.some(k=>fold(it.text).includes(k))).forEach(it=>res.push({c,text:it.text,to:'/'+it.id.split(':')[1]}))});
      S.notes.filter(n=>w.every(k=>fold(n.text).includes(k))).forEach(n=>res.push({c:CH[BYCH[n.ch]],text:n.text,to:'',note:1}))}
    $('#res').innerHTML=!w.length?'':`<p class="empty">${res.length} kết quả</p>`+res.map(r=>`<a class="card entry" style="display:block" href="#c/${r.c.id}${r.to}"><small>${r.note?'Ghi chú · ':''}${esc(label(r.c))}</small>${marked(r.text,w)}</a>`).join('')};
  $('#q').addEventListener('input',run);run();window.scrollTo(0,0)}

function noteCard(n){const it=n.item&&ITEMS[n.item], c=CH[BYCH[n.ch]];
  return `<div class="card entry"><small>${esc(c?label(c):'')} · ${new Date(n.updated).toLocaleDateString('vi-VN')}</small>${it?`<small style="color:var(--mute)">“${esc(it.text)}”</small>`:''}<div class="txt">${esc(n.text)}</div>
  <a class="btn" href="#c/${n.ch}">Mở trang</a><button class="btn" data-act="edit" data-n="${n.id}">Sửa</button><button class="btn" data-act="del" data-n="${n.id}">Xoá</button></div>`}
function itemList(obj,empty){const l=Object.keys(obj).filter(k=>ITEMS[k]);
  return l.map(k=>`<a class="card entry" style="display:block" href="#c/${ITEMS[k].ch}/${k.split(':')[1]}"><small>${esc(label(CH[BYCH[ITEMS[k].ch]]))}</small>${esc(ITEMS[k].text)}</a>`).join('')||`<p class="empty">${empty}</p>`}
function me(){tab('me');head('Của tôi');
  const marks=Object.keys(S.marks), pages=marks.filter(k=>k in BYCH), secs=Object.fromEntries(marks.filter(k=>k in ITEMS).map(k=>[k,1]));
  $('#view').innerHTML=`<h1>Sổ của tôi</h1>
  <h2><span>My Saved Photography Tips</span></h2>${itemList(S.tips,'Chạm vào một dòng rồi chọn “Lưu mẹo”.')}
  <h2><span>Đánh dấu</span></h2>${pages.map(k=>`<a class="card entry" style="display:block" href="#c/${k}">♥ ${esc(label(CH[BYCH[k]]))}</a>`).join('')}${Object.keys(secs).length?itemList(secs,''):''}${marks.length?'':'<p class="empty">Chạm ♡ ở đầu trang để đánh dấu.</p>'}
  <h2><span>Ghi chú</span></h2>${[...S.notes].sort((a,b)=>b.updated-a.updated).map(noteCard).join('')||'<p class="empty">Chưa có ghi chú.</p>'}
  <button class="btn" data-act="newfree">+ Ghi chú mới</button>
  <h2><span>Đã tô sáng</span></h2>${itemList(S.hl,'Chưa tô sáng dòng nào.')}
  <h2><span>Sao lưu</span></h2><p class="empty">Ghi chú chỉ nằm trên máy này. Thỉnh thoảng hãy xuất một bản sao lưu.</p>
  <button class="btn solid" data-act="export">Xuất sao lưu</button><label class="btn">Nhập sao lưu<input type="file" id="imp" accept=".json,application/json" hidden></label>`;
  $('#imp').addEventListener('change',restore)}

function sheet(html){const s=$('#sheet');s.innerHTML=`<div class="panel">${html}</div>`;s.hidden=false}
const close=()=>$('#sheet').hidden=true;
function itemSheet(id){const it=ITEMS[id];
  sheet(`<div class="quote">${esc(it.text)}</div>
  <button class="btn" data-act="hl" data-i="${id}">${S.hl[id]?'Bỏ tô sáng':'Tô sáng'}</button>
  <button class="btn" data-act="tip" data-i="${id}">${S.tips[id]?'Bỏ khỏi mẹo đã lưu':'★ Lưu mẹo'}</button>
  <button class="btn" data-act="sec" data-i="${id}">${S.marks[id]?'Bỏ đánh dấu mục':'♡ Đánh dấu mục'}</button>
  <button class="btn" data-act="newnote" data-i="${id}">✎ Ghi chú</button><button class="btn" data-act="close">Đóng</button>`)}
function editor(note){sheet(`<h2 style="margin-top:0"><span>${note.id?'Sửa ghi chú':'Ghi chú mới'}</span></h2>${note.item?`<div class="quote">${esc(ITEMS[note.item].text)}</div>`:''}<textarea id="nt" placeholder="Viết ở đây...">${esc(note.text||'')}</textarea><p><button class="btn solid" id="ok">Lưu</button><button class="btn" data-act="close">Huỷ</button></p>`);
  $('#ok').onclick=()=>{const text=$('#nt').value.trim();if(!text){toast('Ghi chú đang trống');return}
    const now=Date.now();if(note.id){const n=S.notes.find(x=>x.id===note.id);n.text=text;n.updated=now}
    else S.notes.push({id:now.toString(36)+Math.random().toString(36).slice(2,6),ch:note.ch,item:note.item||null,text,updated:now});
    save();close();refresh();toast('Đã lưu ghi chú')};
  $('#nt').focus()}
function settings(){const d=document.documentElement.dataset.theme==='dark';
  sheet(`<p class="kicker">CỠ CHỮ</p><p><button class="btn" data-act="minus">A−</button><button class="btn" data-act="plus">A+</button><span>${S.size}px</span></p>
  <p class="kicker">GIAO DIỆN</p><p><button class="btn ${d?'':'solid'}" data-act="light">Sáng</button><button class="btn ${d?'solid':''}" data-act="dark">Tối</button></p><p><button class="btn" data-act="close">Xong</button></p>`)}
function apply(){const dark=S.theme?S.theme==='dark':matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.dataset.theme=dark?'dark':'light';document.documentElement.style.setProperty('--fs',S.size+'px');
  $('meta[name=theme-color]').content=dark?'#161513':'#F6F2EA'}

async function backup(){const f=new File([JSON.stringify(S)],'sotay-saoluu.json',{type:'application/json'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
async function restore(e){const f=e.target.files[0];if(!f)return;
  try{const d=JSON.parse(await f.text());if(!Array.isArray(d.notes))throw 0;
    for(const k of ['marks','tips','hl','read'])Object.assign(S[k],d[k]||{});
    for(const n of d.notes){if(!n||typeof n.text!=='string'||!/^[a-z0-9]+$/.test(n.id)||!(n.ch in BYCH))continue;
      const i=S.notes.findIndex(x=>x.id===n.id);const c={id:n.id,ch:n.ch,item:n.item in ITEMS?n.item:null,text:n.text,updated:Number(n.updated)||Date.now()};
      if(i<0)S.notes.push(c);else if(c.updated>S.notes[i].updated)S.notes[i]=c}
    save();me();toast('Đã nhập sao lưu')}catch(err){toast('Tệp sao lưu không hợp lệ')}}

function refresh(){const y=window.scrollY,h=location.hash.slice(1).split('/');
  if(h[0]==='c'){chapter(h[1]);window.scrollTo(0,y)}else if(h[0]==='me'){me();window.scrollTo(0,y)}}
document.addEventListener('click',e=>{
  if(e.target.id==='sheet')return close();
  const z=e.target.closest('[data-zoom]');if(z)return sheet(`<img src="${z.dataset.zoom}" alt="Ảnh mẫu"><p><button class="btn" data-act="close">Đóng</button></p>`);
  const a=e.target.closest('[data-act]');
  if(!a){const it=e.target.closest('main [data-id]');if(it&&!String(getSelection()))itemSheet(it.dataset.id);return}
  const act=a.dataset.act,i=a.dataset.i;
  const flip=(o,k)=>{o[k]?delete o[k]:o[k]=Date.now();save();close();refresh()};
  if(act==='close')close();
  else if(act==='toc')location.hash='home';
  else if(act==='mark'){S.marks[current]?delete S.marks[current]:S.marks[current]=Date.now();save();a.textContent=S.marks[current]?'♥':'♡';toast(S.marks[current]?'Đã đánh dấu':'Đã bỏ đánh dấu')}
  else if(act==='hl')flip(S.hl,i);else if(act==='tip')flip(S.tips,i);else if(act==='sec')flip(S.marks,i);
  else if(act==='newnote')editor({ch:i?ITEMS[i].ch:current,item:i});
  else if(act==='newfree')editor({ch:'trang-ghi-chu'});
  else if(act==='edit')editor(S.notes.find(n=>n.id===a.dataset.n));
  else if(act==='del'){if(confirm('Xoá ghi chú này?')){S.notes=S.notes.filter(n=>n.id!==a.dataset.n);save();refresh()}}
  else if(act==='aa')settings();
  else if(act==='plus'||act==='minus'){S.size=Math.min(22,Math.max(14,S.size+(act==='plus'?1:-1)));save();apply();settings()}
  else if(act==='light'||act==='dark'){S.theme=act;save();apply();settings()}
  else if(act==='export')backup()});

function progress(){const m=document.documentElement.scrollHeight-innerHeight, on=location.hash.startsWith('#c/');
  $('#bar').style.visibility=on?'visible':'hidden';$('#bar i').style.width=(m>0?Math.min(100,scrollY/m*100):100)+'%'}
let st;addEventListener('scroll',()=>{progress();clearTimeout(st);st=setTimeout(remember,200)},{passive:true});
function remember(){if(location.hash.startsWith('#c/')&&S.last){S.last.y=window.scrollY;save()}}
addEventListener('pagehide',remember);
function route(){close();const h=location.hash.slice(1).split('/');
  if(h[0]==='c')chapter(h[1],h[2]);else{if(S.last){S.last.open=false;save()}({lib,search,me}[h[0]]||home)()}progress()}
history.scrollRestoration='manual';
addEventListener('hashchange',route);
apply();
if((!location.hash||location.hash==='#home')&&S.last&&S.last.open&&!sessionStorage.getItem('x100vi.started'))history.replaceState(null,'','#c/'+S.last.ch+'/resume');
try{sessionStorage.setItem('x100vi.started','1')}catch(e){}
route();
if(!canStore)toast('Trình duyệt đang chặn lưu dữ liệu');
if('serviceWorker' in navigator){navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.ready.then(()=>{if(!S.ready){S.ready=true;save();toast('Đã sẵn sàng đọc offline');if(!location.hash||location.hash==='#home')home()}})}
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
