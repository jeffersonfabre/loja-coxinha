(()=>{
const V=LOJA.APP_VERSION;
const LOGO="/img/selo.png";
const WORDMARK="/img/logo-horizontal.png";
const GENDERS=["Salgadas","Doces","Combos","Bebidas"];
const FAMS=["Frango","Carne","Queijo","Cremosa","Picante","Vegetariana","Festa"];
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl=n=>"R$ "+Number(n||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const I={
 bag:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M5 8h14l-1 12H6L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg>',
 search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
 chat:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20Z"/></svg>',
 gear:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z"/></svg>',
 card:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/></svg>',
 drop:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M12 3c1 3.5 5 5.6 5 10.2A5 5 0 0 1 12 21a5 5 0 0 1-5-7.8c.4 1.4 1.3 2.3 2.4 2.6C8.6 12 10.5 8.6 12 3Z"/></svg>',
 wa:'<svg viewBox="0 0 32 32" fill="currentColor"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Zm5.9-8c-.3-.2-1.9-1-2.2-1-.3-.1-.5-.2-.7.1l-1 1.2c-.2.2-.4.3-.7.1a8.8 8.8 0 0 1-4.4-3.8c-.3-.6.3-.5 1-1.8.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.1 1.1-1.1 2.7s1.2 3.2 1.3 3.4c.2.2 2.3 3.5 5.5 4.9 2 .9 2.9.9 3.9.8.6-.1 1.9-.8 2.2-1.5.3-.8.3-1.4.2-1.5-.1-.2-.3-.3-.6-.4Z"/></svg>'
};
const fmtPhone=w=>{const d=String(w||"").replace(/\D/g,"").replace(/^55/,"");return d.length>=10?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d};

const state={settings:{whats:"5521999999999",banner:""},products:[],loaded:false};
const cached=store.get("loja_cat",null);
if(cached){Object.assign(state,cached);state.loaded=true}
const map=r=>({id:r.id,name:r.name,sub:r.sub||"",price:Number(r.price),old:r.old_price?Number(r.old_price):null,desc:r.description||"",gender:r.gender,families:r.families||[],badge:r.badge||"",stock:r.stock,featured:r.featured,active:r.active,ml:r.bottle_ml||100,sb:r.sell_bottle!==false,dml:r.decant_ml??null,h5:!!r.has_5ml,h10:!!r.has_10ml,img:r.image_url||LOGO,imgs:[r.image_url||LOGO,...(r.extra_images||[])].filter(Boolean)});

const S=()=>state.settings;
const digits=()=>String(S().whats||"").replace(/\D/g,"");
const wa=t=>`https://wa.me/${digits()}?text=${encodeURIComponent(t)}`;
const byId=id=>state.products.find(p=>p.id===id);
const P5=()=>Number(S().price_5ml||49.9),P10=()=>Number(S().price_10ml||89.9);
const frascoOk=p=>!!p&&p.active&&p.sb&&p.stock!==0;
const decOk=(p,ml)=>!!p&&p.active&&(p.dml==null?(p.sb&&p.stock!==0):p.dml>=ml);
const sizesOf=p=>[p.h5&&decOk(p,5)&&{k:"5ml",label:"Decante 5 ml",price:P5()},p.h10&&decOk(p,10)&&{k:"10ml",label:"Decante 10 ml",price:P10()},frascoOk(p)&&{k:"frasco",label:"Unidade",price:p.price}].filter(Boolean);
const onlyDec=p=>!frascoOk(p)&&sizesOf(p).length>0;
const decList=p=>sizesOf(p).filter(z=>z.k!=="frasco").map(z=>z.k==="5ml"?"5 ml":"10 ml").join(" e ");
const basePrice=p=>onlyDec(p)?`<span class="price num"><small>decante a partir de</small>${brl(Math.min(...sizesOf(p).map(z=>z.price)))}</span>`:`<span class="price num">${brl(p.price)}</span>${p.old>p.price?`<span class="old num">${brl(p.old)}</span>`:""}`;
const defSize=p=>{const z=sizesOf(p);return (z.find(x=>x.k==="frasco")||z[0]||{k:"frasco"}).k};
const avail=p=>!!p&&sizesOf(p).length>0;
const hasFrac=p=>sizesOf(p).some(z=>z.k!=="frasco");
const unit=(p,k)=>k==="5ml"?P5():k==="10ml"?P10():p.price;
const sizeLabel=(k,p)=>k==="5ml"?"decante 5 ml":k==="10ml"?"decante 10 ml":"";
const itemName=(p,k)=>[p.name,sizeLabel(k,p)].filter(Boolean).join(" ");
const maxQ=(p,k="frasco")=>{if(!p)return 50;if(k==="frasco")return p.stock!=null?p.stock:50;return p.dml!=null?Math.floor(p.dml/(k==="5ml"?5:10)):50};

let ui={g:"Todos",fam:"",q:"",sort:"rel"};
let bag=store.get("loja_bag",[]);
let form=store.get("loja_form",{name:"",phone:"",place:"",pay:"Pix",gift:false,obs:""});
const saveBag=()=>{store.set("loja_bag",bag);renderBagUI()};
const bagLines=()=>bag.map(l=>({...l,size:l.size||"frasco"})).filter(l=>{const p=byId(l.id);return p&&sizesOf(p).some(z=>z.k===l.size)});
const bagQty=()=>bagLines().reduce((a,l)=>a+l.q,0);
const bagTotal=()=>bagLines().reduce((a,l)=>a+unit(byId(l.id),l.size)*l.q,0);
function addToBag(id,q=1,size="frasco"){bag=bagLines();const p=byId(id);const inBag=bag.filter(l=>l.id===id&&l.size===size).reduce((a,l)=>a+l.q,0);const room=maxQ(p,size)-inBag;if(room<=0){toast(`Só temos ${maxQ(p,size)} de ${p.name} e já estão na sacola`);return false}
  const nm=itemName(p,size);
  if(q>room){q=room;toast(`Só temos ${maxQ(p,size)} de ${p.name}. Ajustamos a quantidade.`)}else toast(`${nm} na sacola`);
  const ex=bag.find(l=>l.id===id&&l.size===size);if(ex)ex.q+=q;else bag.push({id,q,size});saveBag();return true}

let tt;function toast(m){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2200)}

function card(p){
  const off=p.old&&p.old>p.price?Math.round((1-p.price/p.old)*100):0;
  const sold=!avail(p);
  return `<article class="card${sold?" soldout":""}">
   <div class="ph-wrap"><button class="ph" data-open="${esc(p.id)}" aria-label="Ver ${esc(p.name)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy">
    ${sold?'<span class="badge">Esgotado</span>':onlyDec(p)?'<span class="badge dec">Só decante</span>':p.badge?`<span class="badge${p.badge==="Mais pedido"||p.badge==="Oferta"?" hot":""}">${esc(p.badge)}</span>`:""}
    ${off&&!sold?`<span class="badge off">-${off}%</span>`:""}</button>
    ${!sold&&sizesOf(p).length>1?`<div class="pick" data-pick="${esc(p.id)}" hidden>
      <label class="pick-l" for="sz-${esc(p.id)}">Tamanho</label>
      <select class="pick-s" id="sz-${esc(p.id)}" data-szsel="${esc(p.id)}">${sizesOf(p).map(z=>`<option value="${z.k}" ${z.k===defSize(p)?"selected":""}>${z.label} · ${brl(z.price)}</option>`).join("")}</select>
      <button class="pick-buy" data-pickbuy="${esc(p.id)}">Colocar na sacola</button>
      <button class="pick-x" data-pickx="${esc(p.id)}" aria-label="Fechar">${I.x}</button></div>`:""}</div>
   <div class="bd"><h3>${esc(p.name)}</h3><span class="sub">${esc(p.sub)}</span>
    <div class="price-line" data-pl="${esc(p.id)}">${basePrice(p)}</div>
    ${sold?"":onlyDec(p)?`<span class="sizes-note dec-note">${p.sb?"Frasco esgotado · só decante":"Vendido só em decante"} (${decList(p)})</span>`:hasFrac(p)?`<span class="sizes-note">Também em decante ${decList(p)}</span>`:""}
    <div class="acts">${sold?`<a class="add" style="display:flex;align-items:center;justify-content:center;text-decoration:none" target="_blank" rel="noopener" href="${wa(`Olá! Quero ser avisado(a) quando tiver ${p.name} de novo.`)}">Avise-me</a>`
      :`<button class="add" data-add="${esc(p.id)}">${sizesOf(p).length>1?"Comprar":"Adicionar"}</button>`}</div>
   </div></article>`;
}
function filtered(){
  let l=state.products.slice();
  if(ui.g!=="Todos")l=l.filter(p=>p.gender===ui.g);
  if(ui.fam)l=l.filter(p=>(p.families||[]).includes(ui.fam));
  if(ui.q){const q=ui.q.toLowerCase();l=l.filter(p=>(p.name+" "+p.sub+" "+p.desc+" "+(p.families||[]).join(" ")).toLowerCase().includes(q))}
  if(ui.sort==="asc")l.sort((a,b)=>a.price-b.price);
  if(ui.sort==="desc")l.sort((a,b)=>b.price-a.price);
  l.sort((a,b)=>(avail(b)?1:0)-(avail(a)?1:0));
  return l;
}

/* ---- topo em carrossel: 3 destaques do cardápio ---- */
const SPARK=c=>`<svg class="spark ${c}" viewBox="-36 -36 72 72" aria-hidden="true"><path d="M0,-30 C4,-8 8,-4 30,0 C8,4 4,8 0,30 C-4,8 -8,4 -30,0 C-8,-4 -4,-8 0,-30 Z" transform="translate(4 4)" fill="#120A06"/><path d="M0,-30 C4,-8 8,-4 30,0 C8,4 4,8 0,30 C-4,8 -8,4 -30,0 C-8,-4 -4,-8 0,-30 Z" fill="#fff" stroke="#120A06" stroke-width="4" stroke-linejoin="round"/></svg>`;
const BURST=(()=>{let p=[];for(let i=0;i<28;i++){const r=i%2?78:100,a=Math.PI*2*i/28;p.push((100+r*Math.cos(a)).toFixed(1)+","+(100+r*Math.sin(a)).toFixed(1))}return p.join(" ")})();
const HERO=[
  {img:"/img/hero-catupiry.png",match:"coxinha-catupiry",tag:"Mais pedida",title:"Frango com Catupiry",oval:"#E8332A",
   text:"Massa de batata dourada e sequinha, frango desfiado bem temperado e um coração de catupiry que derrete na primeira mordida."},
  {img:"/img/hero-familia.png",match:"combo-familia",tag:"Pra dividir",title:"Combo Família",oval:"#7B2FBF",
   text:"Seis coxinhas sortidas fritas na hora e um refrigerante de 2 litros. O jeito mais gostoso de resolver o lanche da turma."},
  {img:"/img/hero-cento.png",match:"cento-mini",tag:"Festa",title:"Cento de Mini Coxinhas",oval:"#FD8207",
   text:"Cem mini coxinhas crocantes para aniversário, reunião ou chá. Encomende com antecedência e retire quentinho."}
];
let heroI=0,heroTimer=null;
function renderHero(){
  const box=$("#heroCard");if(!box)return;
  const h=HERO[heroI],p=state.products.find(x=>(x.img||"").includes(h.match));
  const name=p?p.name:h.title;
  box.innerHTML=`${SPARK("s1")}${SPARK("s2")}${SPARK("s3")}
    <div class="hero-art"><span class="hero-oval" style="background:${h.oval}"></span>
      <svg class="burst" viewBox="0 0 200 200" aria-hidden="true"><polygon points="${BURST}" transform="translate(6 6)" fill="#120A06"/><polygon points="${BURST}" fill="#FFF4E0" stroke="#120A06" stroke-width="5" stroke-linejoin="round"/></svg>
      <span class="burst-t">${esc(h.tag)}</span>
      <img src="${h.img}" alt="${esc(name)}" width="720" height="720"></div>
    <div class="hero-txt">
      <p class="kicker">Crocante por fora, cremosa por dentro</p>
      <h1>${esc(name)}</h1>
      <p class="hero-desc">${esc(h.text)}</p>
      <div class="hero-buy">${p&&avail(p)?`<span class="hero-price num">${brl(p.price)}</span><button class="btn btn-pop" data-add="${esc(p.id)}">Adicionar</button>`:`<a class="btn btn-pop" href="#vitrine">Ver cardápio</a>`}
        <a class="btn btn-pop-ghost" href="#vitrine">Cardápio completo</a></div>
      <div class="hero-nav"><button class="arrow" id="heroPrev" aria-label="Destaque anterior">←</button>
        <span class="hero-dots">${HERO.map((_,i)=>`<i class="${i===heroI?"on":""}"></i>`).join("")}</span>
        <button class="arrow" id="heroNext" aria-label="Próximo destaque">→</button></div>
    </div>`;
}
function heroGo(d){heroI=(heroI+d+HERO.length)%HERO.length;renderHero()}
document.addEventListener("click",e=>{const b=e.target.closest("#heroPrev,#heroNext");if(!b)return;heroGo(b.id==="heroNext"?1:-1);clearInterval(heroTimer);heroTimer=null});
if(!matchMedia("(prefers-reduced-motion: reduce)").matches)heroTimer=setInterval(()=>{if(document.hidden||!$("#heroCard"))return;heroGo(1)},7000);
function render(){
  $("#app").innerHTML=`
  <header class="top"><div class="wrap">
    <nav class="nav-l" aria-label="Seções"><a href="#vitrine">Cardápio</a><a href="#como">Como funciona</a></nav>
    <a class="brand" href="#inicio" aria-label="Coxinha Dourada, início"><img src="${LOGO}" alt=""><b>Coxinha <i>Dourada</i></b></a><span class="sp"></span>
    <div class="top-r"><nav class="nav-r" aria-label="Contato"><a href="#contato">Contato</a></nav>
    <button class="icon-btn" id="bagBtn" aria-label="Abrir sacola">${I.bag}<span class="bag-count num" id="bagCount">0</span></button>
    <button class="icon-btn manage-btn" id="admBtn" aria-label="Gerenciar loja">${I.gear}<span>Gerenciar</span></button></div>
  </div></header>
  ${LOJA.DEMO?`<div class="demo-strip">Modo demonstração: cardápio de exemplo, nenhum pedido é gravado. Troque as chaves em config.js para ativar a loja.</div>`:""}
  <div class="hero" id="inicio"><div class="wrap"><div class="hero-card" id="heroCard"></div></div></div>
  <div class="trust"><div class="wrap"><ul>
    <li>${I.wa}<span><b>Pedido em 1 minuto</b>direto no WhatsApp</span></li>
    <li>${I.card}<span><b>Pix, cartão ou dinheiro</b>você escolhe na sacola</span></li>
    <li>${I.drop}<span><b>Fritas na hora</b>chegam quentinhas e crocantes</span></li></ul></div></div>
  ${S().banner?`<div class="ribbon"><div class="wrap">${I.chat}<span>${esc(S().banner)}</span></div></div>`:""}
  <main class="wrap">
    <section id="vitrine"><div class="sec-head"><div><h2>Cardápio</h2><p>Tudo frito na hora do pedido. Toque na foto para ver o recheio.</p></div></div>
      <div class="filters">
        <label class="search">${I.search}<input id="q" type="search" placeholder="Buscar sabor (ex.: catupiry)" value="${esc(ui.q)}" aria-label="Buscar no cardápio"></label>
        <div class="chips" role="group" aria-label="Categoria">${["Todos",...GENDERS].map(g=>`<button class="chip" data-g="${g}" aria-pressed="${ui.g===g}">${g}</button>`).join("")}</div>
        <div class="chips" role="group" aria-label="Recheio">${FAMS.map(f=>`<button class="chip fam" data-fam="${f}" aria-pressed="${ui.fam===f}">${f}</button>`).join("")}</div>
        <div class="filter-row"><span class="count" id="count"></span>
          <select class="sort" id="sort" aria-label="Ordenar"><option value="rel">Em destaque</option><option value="asc">Menor preço</option><option value="desc">Maior preço</option></select></div>
      </div>
      <div class="grid" id="grid"></div>
    </section>
    <section class="how" id="como">${SPARK("s1")}${SPARK("s2")}<h2 class="pop-title">Como funciona</h2>
      <ol class="steps">
      <li class="step"><span class="pill">1</span><b>Escolha</b><p>Toque em Adicionar nos sabores que quiser. Use os filtros para achar seu recheio preferido.</p></li>
      <li class="step"><span class="pill">2</span><b>Revise a sacola</b><p>Confira as quantidades, escolha entrega ou retirada e como prefere pagar.</p></li>
      <li class="step"><span class="pill">3</span><b>Envie no WhatsApp</b><p>Seu pedido vai pronto em uma mensagem. A gente confirma o tempo de entrega e o pagamento por lá.</p></li></ol>
    </section>
    <section class="party">${SPARK("s3")}<div class="party-box"><div><h2 class="pop-title">Vai ter festa?</h2>
      <p>Cento de mini coxinhas fritas na hora ou congeladas para você fritar em casa. Peça com antecedência e combine o horário pelo WhatsApp.</p>
      <a class="btn btn-pop" target="_blank" rel="noopener" href="${wa("Olá! Vim pelo site da Coxinha Dourada e quero fazer uma encomenda para festa.")}">${I.wa}Encomendar para festa</a></div>
      <img src="/img/hero-cento.png" alt="" loading="lazy"></div></section>
  </main>
  <footer id="contato"><div class="wrap">
    <div style="display:flex;gap:14px;align-items:center"><img class="lg" src="${LOGO}" alt="">
      <div><div class="foot-name">Coxinha Dourada</div>Crocante por fora, cremosa por dentro.</div></div>
    <div>Pedidos e dúvidas pelo WhatsApp<div style="margin-top:4px"><span class="wa-num num" id="waNum">${fmtPhone(S().whats)}</span><button class="copy" id="copyNum">Copiar</button></div></div>
    <div class="credit">
      <a target="_blank" rel="noopener" href="https://wa.me/${LOJA.DEV_WHATS}?text=${encodeURIComponent("Olá! Vi o site da Coxinha Dourada e quero um site/app também.")}">
        <img src="/img/domdev-icon.png" alt="DomDevLabs"><span class="dv"><span>Desenvolvido por <b>DomDevLabs</b></span><span>WhatsApp ${fmtPhone(LOJA.DEV_WHATS)} · v${V}</span></span></a>
    </div>
  </div></footer>
  <a class="fab" target="_blank" rel="noopener" aria-label="Falar no WhatsApp" href="${wa("Olá! Vim pelo site da Coxinha Dourada e tenho uma dúvida.")}">${I.wa}</a>
  <div class="bagbar" id="bagbar" hidden><div class="t"><span id="bbN"></span><b class="num" id="bbT"></b></div><button class="btn btn-wa" id="bbGo">${I.wa}Finalizar</button></div>`;
  $("#sort").value=ui.sort;
  renderHero();renderGrid();renderBagUI();applyAds();
}
function renderGrid(){
  if($("#heroCard")&&!$("#heroCard").dataset.ready&&state.products.length){$("#heroCard").dataset.ready=1;renderHero()}
  const g=$("#grid");if(!g)return;
  if(!state.loaded){g.innerHTML=Array(6).fill('<div class="skel"></div>').join("");$("#count").textContent="Carregando cardápio...";return}
  const l=filtered();g.innerHTML=l.length?l.map(card).join(""):`<div class="empty" style="grid-column:1/-1"><h3>Nada por aqui</h3>Tente outro recheio ou limpe a busca.</div>`;$("#count").textContent=`${l.length} ${l.length===1?"item":"itens"}`}
function renderBagUI(){const n=bagQty();const c=$("#bagCount");if(!c)return;c.textContent=n;const bb=$("#bagbar");bb.hidden=!n;document.body.classList.toggle("has-bagbar",!!n);if(n){$("#bbN").textContent=`${n} ${n===1?"item":"itens"} na sacola`;$("#bbT").textContent=brl(bagTotal())}}

function overlay(html){closeOverlay();const s=document.createElement("div");s.className="scrim";s.innerHTML=`<div class="panel" role="dialog" aria-modal="true">${html}</div>`;s.addEventListener("click",e=>{if(e.target===s)closeOverlay()});document.body.append(s);document.body.style.overflow="hidden";setTimeout(()=>s.querySelector(".x")?.focus(),30);return s}
function closeOverlay(){document.querySelectorAll(".scrim").forEach(s=>s.remove());document.body.style.overflow="";if(location.hash.length>1&&byId(location.hash.slice(1)))history.replaceState(null,"",location.pathname)}
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeOverlay()});

function openProduct(id){
  const p=byId(id);if(!p)return;let q=1;const sz=sizesOf(p);let size=defSize(p);
  history.replaceState(null,"","#"+p.id);
  const s=overlay(`<div class="panel-h"><span class="sub" style="color:var(--muted)">${esc(p.gender)}</span><button class="x" aria-label="Fechar">${I.x}</button></div>
   <div class="panel-b pv">${(p.imgs||[p.img]).length>1?`<div class="gal"><div class="gal-track" id="galT">${p.imgs.map((u,k)=>`<img src="${esc(u)}" alt="${esc(p.name)}, foto ${k+1}" ${k?'loading="lazy"':""}>`).join("")}</div>
      <div class="gal-thumbs">${p.imgs.map((u,k)=>`<button class="gal-th${k?"":" on"}" data-gal="${k}" aria-label="Ver foto ${k+1}"><img src="${esc(u)}" alt=""></button>`).join("")}</div></div>`:`<img src="${esc(p.img)}" alt="${esc(p.name)}">`}
    <div><h2>${esc(p.name)}</h2><span class="sub" style="color:var(--muted)">${esc(p.sub)}</span>
    <div class="price-line"><span class="price num" id="pvPrice" style="font-size:24px">${brl(unit(p,size))}</span><span class="old num" id="pvOld"></span></div>
    <span class="scarce" id="pvScarce"></span></div>
    ${sz.length>1||hasFrac(p)?`<div class="sizes"><span class="sizes-t">Escolha o tamanho</span><div class="seg" role="radiogroup" aria-label="Tamanho">${[...sz.filter(z=>z.k!=="frasco"),...(p.sb?[{k:"frasco",label:`Frasco ${p.ml||100} ml`,price:p.price,off:!frascoOk(p)}]:[])].map(z=>`<button data-size="${z.k}" role="radio" aria-pressed="${z.k===size}" ${z.off?"disabled":""}><b>${z.label}</b><span class="num">${z.off?"esgotado":brl(z.price)}</span></button>`).join("")}</div>
      ${onlyDec(p)?`<p class="dec-warn">${p.sb?"O frasco está esgotado. Este perfume está disponível só em decante.":"Este perfume é vendido só em decante."}</p>`:""}</div>`:""}
    ${p.families?.length?`<div class="tags">${p.families.map(f=>`<span class="tag">${esc(f)}</span>`).join("")}</div>`:""}
    <p class="desc">${esc(p.desc).replace(/\n/g,"<br>")}</p>
    <button class="btn btn-line" id="share">Compartilhar</button>
   </div>
   <div class="panel-f">${avail(p)?`<div style="display:flex;gap:10px;align-items:center"><div class="qty"><button id="qm" aria-label="Menos">−</button><span class="num" id="qv">1</span><button id="qp" aria-label="Mais">+</button></div>
    <button class="btn btn-ink" style="flex:1" id="addP">Adicionar à sacola</button></div>
    <button class="btn btn-wa btn-block" id="buyNow">${I.wa}Comprar agora</button>
    <p class="note sure">Você confirma entrega e pagamento na conversa. Nada é cobrado pelo site.</p>`
    :`<a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="${wa(`Olá! Quero ser avisado(a) quando tiver ${p.name} de novo.`)}">${I.wa}Avise-me quando tiver</a>`}</div>`);
  const upd=()=>{const v=$("#qv",s);if(v)v.textContent=q;$("#pvPrice",s).textContent=brl(unit(p,size));
    $("#pvOld",s).textContent=size==="frasco"&&p.old>p.price?brl(p.old):"";
    $("#pvScarce",s).textContent=size==="frasco"&&frascoOk(p)&&p.stock>0&&p.stock<=3?`${p.stock} ${p.stock===1?"unidade":"unidades"} em estoque`:"";
    s.querySelectorAll("[data-size]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.size===size))};
  upd();
  const gt=$("#galT",s);if(gt){const mark=()=>{const k=Math.round(gt.scrollLeft/gt.clientWidth);s.querySelectorAll(".gal-th").forEach((b,j)=>b.classList.toggle("on",j===k))};gt.addEventListener("scroll",()=>requestAnimationFrame(mark),{passive:true})}
  s.addEventListener("click",async e=>{const t=e.target.closest("button,a");if(!t)return;
    if(t.dataset.gal&&gt){gt.scrollTo({left:gt.clientWidth*+t.dataset.gal,behavior:"smooth"});return}
    if(t.classList.contains("x"))closeOverlay();
    if(t.id==="qm"){q=Math.max(1,q-1);upd()} if(t.id==="qp"){if(q>=maxQ(p,size))toast(`Temos ${maxQ(p,size)} em estoque`);q=Math.min(maxQ(p,size),20,q+1);upd()}
    if(t.dataset.size&&!t.disabled){size=t.dataset.size;q=Math.min(q,maxQ(p,size));upd()}
    if(t.id==="addP"){addToBag(p.id,q,size);closeOverlay()}
    if(t.id==="buyNow"){addToBag(p.id,q,size);closeOverlay();openBag()}
    if(t.id==="share"){const url=location.origin+"/#"+p.id,txt=`${p.name} por ${brl(p.price)} na Coxinha Dourada`;
      try{if(navigator.share){await navigator.share({title:p.name,text:txt,url});return}await navigator.clipboard.writeText(url);toast("Link copiado")}catch(_){}}
  });
}
function bagMessage(num){
  let m=`Olá, Coxinha Dourada! Quero fazer este pedido${num?" (nº "+num+")":""}:\n\n`;
  bagLines().forEach(l=>{const p=byId(l.id);m+=`• ${l.q}x ${itemName(p,l.size)} — ${brl(unit(p,l.size)*l.q)}\n`});
  m+=`\n*Total: ${brl(bagTotal())}*\n`;
  if(form.name)m+=`\nNome: ${form.name}`;
  m+=form.mode==="Retirada"?"\nVou retirar no balcão":`\nEntrega em: ${form.place||"(endereço na conversa)"}`;
  m+=`\nPagamento: ${form.pay}`;
  if(form.pay==="Dinheiro"&&form.troco)m+=` (troco para ${form.troco})`;
  if(form.obs)m+=`\nObs.: ${form.obs}`;
  return m;
}
function openBag(){
  const s=overlay(`<div class="panel-h"><h2>Sua sacola</h2><button class="x" aria-label="Fechar">${I.x}</button></div><div class="panel-b" id="bagBody"></div><div class="panel-f" id="bagFoot"></div>`);
  const draw=()=>{
    bag=bagLines();
    if(!bag.length){$("#bagBody",s).innerHTML=`<div class="empty"><h3>Sua sacola está vazia</h3>Escolha suas coxinhas e elas aparecem aqui.</div>`;$("#bagFoot",s).innerHTML=`<button class="btn btn-ink btn-block" data-close>Ver cardápio</button>`;return}
    $("#bagBody",s).innerHTML=bag.map((l,i)=>{const p=byId(l.id);return `<div class="line"><img src="${esc(p.img)}" alt=""><div style="min-width:0"><div class="n">${esc(p.name)}</div><div class="s">${esc(p.sub)}</div><button class="rm" data-rm="${i}">Remover</button></div>
      <div class="r"><span class="num" style="font-weight:600">${brl(unit(p,l.size)*l.q)}</span><div class="qty"><button data-dq="${i}" aria-label="Menos">−</button><span class="num">${l.q}</span><button data-iq="${i}" aria-label="Mais">+</button></div></div></div>`}).join("")
     +`<label class="f">Seu nome<input class="inp" id="fName" autocomplete="name" value="${esc(form.name)}" placeholder="Como podemos te chamar?"></label>
      <label class="f">Seu WhatsApp (com DDD)<input class="inp num" id="fPhone" inputmode="tel" autocomplete="tel" value="${esc(form.phone||"")}" placeholder="(21) 99999-9999"></label>
      <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:500">Entrega ou retirada?<div class="seg" role="group">${["Entrega","Retirada"].map(x=>`<button data-mode="${x}" aria-pressed="${(form.mode||"Entrega")===x}">${x==="Entrega"?"Entregar em casa":"Retirar no balcão"}</button>`).join("")}</div></div>
      ${(form.mode||"Entrega")==="Entrega"?`<label class="f">Endereço de entrega<input class="inp" id="fPlace" autocomplete="street-address" value="${esc(form.place)}" placeholder="Rua, número, bairro"></label>`:""}
      <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:500">Como prefere pagar?<div class="seg" role="group">${["Pix","Cartão","Dinheiro"].map(x=>`<button data-pay="${x}" aria-pressed="${form.pay===x}">${x}</button>`).join("")}</div></div>
      ${form.pay==="Dinheiro"?`<label class="f">Troco para quanto? (opcional)<input class="inp num" id="fTroco" inputmode="decimal" value="${esc(form.troco||"")}" placeholder="Ex.: R$ 50"></label>`:""}
      <label class="f">Observação (opcional)<input class="inp" id="fObs" value="${esc(form.obs)}" placeholder="Ex.: sabores do combo, sem cebola, interfone 12"></label>`;
    $("#bagFoot",s).innerHTML=`<div class="total"><span>Total</span><b class="num">${brl(bagTotal())}</b></div>
      <button class="btn btn-wa btn-block" id="send">${I.wa}Enviar pedido pelo WhatsApp</button>
      <p class="note">Você confirma o tempo de entrega e o pagamento com a gente na conversa.</p>`;
  };
  draw();
  const keep=()=>store.set("loja_form",form);
  s.addEventListener("input",e=>{const id=e.target.id;if(id==="fName")form.name=e.target.value;if(id==="fPhone")form.phone=e.target.value;if(id==="fPlace")form.place=e.target.value;if(id==="fObs")form.obs=e.target.value;if(id==="fTroco")form.troco=e.target.value;keep()});
  s.addEventListener("click",e=>{const t=e.target.closest("button,a");if(!t)return;
    if(t.classList.contains("x")||t.hasAttribute("data-close"))return closeOverlay();
    if(t.dataset.rm!=null){bag.splice(+t.dataset.rm,1);saveBag();draw()}
    if(t.dataset.iq!=null){const l=bag[+t.dataset.iq],p=byId(l.id),tot=bag.filter(x=>x.id===l.id&&x.size===l.size).reduce((a,x)=>a+x.q,0);if(tot>=maxQ(p,l.size)){toast(`Só temos ${maxQ(p,l.size)} de ${p.name}`);return}l.q++;saveBag();draw()}
    if(t.dataset.dq!=null){const l=bag[+t.dataset.dq];l.q>1?l.q--:bag.splice(+t.dataset.dq,1);saveBag();draw()}
    if(t.dataset.pay){form.pay=t.dataset.pay;keep();draw()}
    if(t.dataset.mode){form.mode=t.dataset.mode;keep();draw()}
    if(t.id==="send")sendOrder(t);
  });
}
async function sendOrder(btn){
  const lines=bagLines();if(!lines.length)return;
  if((form.mode||"Entrega")==="Entrega"&&!String(form.place||"").trim()){toast("Informe o endereço de entrega");document.getElementById("fPlace")?.focus();return}
  if(LOJA.DEMO){demoOrder();return}
  btn.disabled=true;btn.lastChild.textContent="Registrando pedido...";
  const mobile=matchMedia("(pointer:coarse)").matches;const win=mobile?null:window.open("","_blank");
  let num=null;
  try{num=await Promise.race([
    rpc("create_order_v2",{p_items:lines.map(l=>({id:l.id,q:l.q,size:l.size})),p_name:form.name,p_phone:form.phone||"",p_place:form.mode==="Retirada"?"Retirada no balcão":form.place,p_pay:form.pay,p_gift:false,p_obs:[form.pay==="Dinheiro"&&form.troco?`Troco para ${form.troco}`:"",form.obs].filter(Boolean).join(" · ")}),
    new Promise((_,no)=>setTimeout(()=>no(new Error("tempo")),5000))])}catch(_){}
  const url=wa(bagMessage(num));
  bag=[];saveBag();form.obs="";store.set("loja_form",form);closeOverlay();
  toast(num?`Pedido nº ${num} enviado. Termine a conversa no WhatsApp.`:"Abrindo o WhatsApp...");
  if(win){win.location.href=url}else{location.href=url}
}
function demoOrder(){
  const msg=bagMessage(1001),url=wa(msg);
  const s=overlay(`<div class="panel-h"><h2>Prévia do pedido</h2><button class="x" aria-label="Fechar">${I.x}</button></div>
   <div class="panel-b"><p class="note" style="margin:0">Modo demonstração. Na loja de verdade, este texto abre pronto no WhatsApp da loja e o pedido aparece no painel Gerenciar.</p>
   <pre class="demo-msg">${esc(msg)}</pre></div>
   <div class="panel-f"><a class="btn btn-wa btn-block" target="_blank" rel="noopener" href="${esc(url)}">${I.wa}Abrir no WhatsApp</a></div>`);
  s.addEventListener("click",e=>{if(e.target.closest(".x"))closeOverlay()});
}

document.addEventListener("click",e=>{
  if(e.target.closest(".scrim"))return;
  const t=e.target.closest("button,a");if(!t)return;
  if(t.dataset.open)openProduct(t.dataset.open);
  if(t.dataset.add){const p=byId(t.dataset.add);if(!p)return;const sz=sizesOf(p);if(sz.length>1){const pk=t.closest(".card").querySelector(".pick");
      if(!pk.hidden){const k=pk.querySelector("select").value;if(addToBag(p.id,1,k)){t.textContent="Na sacola ✓";t.classList.add("done");setTimeout(()=>{t.textContent="Comprar";t.classList.remove("done");closePick(pk)},1200)}return}
      document.querySelectorAll(".pick:not([hidden])").forEach(x=>x!==pk&&closePick(x));pk.hidden=false;t.textContent="Colocar na sacola";pk.querySelector("select").focus();return}
    addToBag(p.id,1,(sz[0]||{k:"frasco"}).k);t.textContent="Na sacola ✓";t.classList.add("done");setTimeout(()=>{t.textContent="Adicionar";t.classList.remove("done")},1600)}
  if(t.dataset.try){const pk=t.closest(".card").querySelector(".pick");if(!pk)return;document.querySelectorAll(".pick:not([hidden])").forEach(x=>x!==pk&&closePick(x));const sel=pk.querySelector("select");sel.value=t.dataset.k||"5ml";cardPrice(t.dataset.try,sel.value);pk.hidden=false;sel.focus();return}
  if(t.dataset.pickx){closePick(t.closest(".pick"))}
  if(t.dataset.pickbuy){const pk=t.closest(".pick"),p=byId(t.dataset.pickbuy),k=pk.querySelector("select").value;if(addToBag(p.id,1,k)){t.textContent="Na sacola ✓";setTimeout(()=>closePick(pk),900)}}
  if(t.dataset.g){ui.g=t.dataset.g;document.querySelectorAll("[data-g]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.g===ui.g));renderGrid()}
  if(t.dataset.fam){ui.fam=ui.fam===t.dataset.fam?"":t.dataset.fam;document.querySelectorAll("[data-fam]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.fam===ui.fam));renderGrid()}
  if(t.id==="bagBtn"||t.id==="bbGo")openBag();
  if(t.id==="admBtn"){history.replaceState(null,"","#gerenciar");window.LojaAdmin?.open()}
  if(t.id==="copyNum"){navigator.clipboard?.writeText(fmtPhone(S().whats)).then(()=>toast("Número copiado"),()=>{getSelection().selectAllChildren($("#waNum"));toast("Selecionado, é só copiar")})}
  const href=t.getAttribute("href");if(href&&href.startsWith("#")&&href.length>1){e.preventDefault();document.getElementById(href.slice(1))?.scrollIntoView({behavior:"smooth"})}
});
document.addEventListener("input",e=>{if(e.target.id==="q"){ui.q=e.target.value.trim();renderGrid()}});
function cardPrice(id,k){const p=byId(id),pl=document.querySelector(`[data-pl="${CSS.escape(id)}"]`);if(!p||!pl)return;
  if(k==="frasco")pl.innerHTML=`<span class="price num">${brl(p.price)}</span>${p.old>p.price?`<span class="old num">${brl(p.old)}</span>`:""}`;
  else pl.innerHTML=`<span class="price num">${brl(unit(p,k))}</span><span class="size-tag">${sizeLabel(k,p)}</span>`}
function closePick(pk){if(!pk)return;pk.hidden=true;const id=pk.dataset.pick,p=byId(id);pk.querySelector(".pick-buy").textContent="Colocar na sacola";const ab=pk.closest(".card")?.querySelector(".add");if(ab&&!ab.classList.contains("done"))ab.textContent="Comprar";
  const pl=document.querySelector(`[data-pl="${CSS.escape(id)}"]`);if(pl&&p)pl.innerHTML=basePrice(p)}
document.addEventListener("change",e=>{if(e.target.dataset.szsel){cardPrice(e.target.dataset.szsel,e.target.value);return}if(e.target.id==="sort"){ui.sort=e.target.value;renderGrid()}});

/* ---- anúncios da página inicial (até 2). Sem anúncio, o topo fica exatamente como está. ---- */
let ads=store.get("loja_ads",[]),adTimer=null;
function applyAds(){
  clearInterval(adTimer);adTimer=null;
  const hero=$(".hero"),wrap=hero&&hero.querySelector(".wrap");if(!wrap)return;
  if(!Array.isArray(ads)||!ads.length)return;
  const main=document.createElement("div");main.className="hero-main";
  [...wrap.children].forEach(c=>main.append(c));
  const box=document.createElement("div");box.className="hero-ad";box.setAttribute("aria-label","Anúncios");
  box.innerHTML=ads.map((a,i)=>`<img src="${esc(a.url)}" alt="Anúncio ${i+1}" class="${i?"":"on"}" ${i?'loading="lazy"':""}>`).join("")
    +(ads.length>1?`<div class="ad-dots">${ads.map((_,i)=>`<button data-ad="${i}" class="${i?"":"on"}" aria-label="Ver anúncio ${i+1}"></button>`).join("")}</div>`:"");
  wrap.append(main,box);hero.classList.add("has-ads");
  if(ads.length>1){
    let k=0;const show=n=>{k=n;box.querySelectorAll("img").forEach((im,j)=>im.classList.toggle("on",j===k));box.querySelectorAll(".ad-dots button").forEach((b,j)=>b.classList.toggle("on",j===k))};
    box.addEventListener("click",e=>{const b=e.target.closest("[data-ad]");if(b)show(+b.dataset.ad)});
    if(!matchMedia("(prefers-reduced-motion: reduce)").matches)adTimer=setInterval(()=>show((k+1)%ads.length),6000);
  }
}
async function loadAds(){
  if(LOJA.DEMO)return;
  try{const r=await fetch(LOJA.SUPABASE_URL+"/functions/v1/coxinha-anuncios",{headers:{apikey:LOJA.SUPABASE_KEY}});if(!r.ok)return;
    const l=(await r.json()).filter(a=>a&&a.url);
    if(JSON.stringify(l)!==JSON.stringify(ads)){ads=l;store.set("loja_ads",ads);render()}}catch(_){}
}
window.reloadAds=loadAds;
render();
loadAds();
async function loadStore(first){
  try{
    const [prods,sets]=await Promise.all([
      sbFetch("/rest/v1/products?select=*&order=position.asc,name.asc"),
      sbFetch("/rest/v1/settings?select=whats,banner,price_5ml,price_10ml&id=eq.1")]);
    state.products=prods.filter(r=>!r.decant).map(map);if(sets[0])state.settings=sets[0];state.loaded=true;
    store.set("loja_cat",{settings:state.settings,products:state.products});
    render();
    if(first){const h=location.hash.slice(1);if(h==='gerenciar')window.LojaAdmin?.open();else if(h&&byId(h))openProduct(h)}
  }catch(e){
    if(!state.loaded){const g=$("#grid");if(g)g.innerHTML=`<div class="empty" style="grid-column:1/-1"><h3>Não carregou</h3>Verifique sua internet e atualize a página. Você também pode pedir direto pelo WhatsApp.</div>`;$("#count").textContent=""}
  }
}
window.reloadStore=()=>loadStore(false);
loadStore(true);
})();
