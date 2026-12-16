(()=>{
const GENDERS=["Salgadas","Doces","Combos","Bebidas"];
const FAMS=["Frango","Carne","Queijo","Cremosa","Picante","Vegetariana","Festa","Doce"];
const BADGES=["","Mais pedido","Novidade","Últimas unidades","Oferta","Vegetariana"];
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const brl=n=>"R$ "+Number(n||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const fmtPhone=w=>{const d=String(w||"").replace(/\D/g,"").replace(/^55/,"");return d.length>=10?`(${d.slice(0,2)}) ${d.slice(2,d.length-4)}-${d.slice(-4)}`:d};
let root=null,changed=false;
let cred=null;try{cred=JSON.parse(sessionStorage.getItem("loja_adm")||"null")}catch(e){}
let products=[],settings={whats:"",banner:""},tab="orders",pend=0,oview="pendente";

const slug=s=>(s||"item").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"item";
function parseMoney(v){if(v===""||v==null)return null;const n=Number(String(v).replace(/[^\d,.-]/g,"").replace(/\.(?=\d{3}(\D|$))/g,"").replace(",","."));return isFinite(n)?n:NaN}
function resize(file){return new Promise((ok,bad)=>{const r=new FileReader();r.onerror=bad;r.onload=()=>{const im=new Image();im.onerror=bad;im.onload=()=>{const m=900,k=Math.min(1,m/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.84))};im.src=r.result};r.readAsDataURL(file)})}
const errMsg=e=>/acesso negado/i.test(e?.message||"")?"Sessão expirou ou senha mudou. Entre de novo.":(e?.message||"Não foi possível salvar. Verifique a internet e tente de novo.");
let tt;function toast(m){let t=$(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.append(t)}t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2400)}
const A=(fn,args)=>rpc(fn,{p_email:cred.email,p_pw:cred.pw,...args}).then(r=>{if(!/list/.test(fn))changed=true;return r});

/* login */
function loginView(msg=""){
  if(LOJA.DEMO)msg=msg||"Modo demonstração: o painel funciona depois de conectar o Supabase (veja o LEIAME.md).";
  root.innerHTML=`<div class="wrap"><form class="login" id="lf">
    <img src="/img/selo.png" alt="Coxinha Dourada"><h1>Gerenciar loja</h1>
    <label class="f">E-mail<input class="inp" id="le" type="email" autocomplete="username" required></label>
    <label class="f">Senha<input class="inp" id="lp" type="password" autocomplete="current-password" required></label>
    <div class="status err" id="lm">${esc(msg)}</div>
    <button class="btn btn-ink btn-block" id="lb">Entrar</button>
    <button type="button" class="btn btn-line btn-block" id="lx">Voltar para a loja</button></form></div>`;
  $("#le").focus();$("#lx").onclick=close;
  $("#lf").onsubmit=async e=>{e.preventDefault();const email=$("#le").value.trim().toLowerCase(),pw=$("#lp").value;$("#lb").disabled=true;$("#lm").textContent="Entrando...";
    try{const ok=await rpc("admin_login",{p_email:email,p_pw:pw});if(!ok){$("#lb").disabled=false;$("#lm").textContent="E-mail ou senha incorretos.";return}
      cred={email,pw};try{sessionStorage.setItem("loja_adm",JSON.stringify(cred))}catch(_){}load()}
    catch(_){$("#lb").disabled=false;$("#lm").textContent="Sem conexão com o servidor. Tente de novo."}};
}
async function load(){
  root.innerHTML=`<div class="wrap adm-wrap"><p class="note">Carregando...</p></div>`;
  try{const [p,s,o]=await Promise.all([sbFetch("/rest/v1/products?select=*&order=position.asc,name.asc"),sbFetch("/rest/v1/settings?select=whats,banner,price_5ml,price_10ml&id=eq.1"),A("admin_list_orders",{p_status:"pendente"})]);products=p;settings=s[0]||settings;pend=o.length;shell()}
  catch(e){root.innerHTML=`<div class="wrap adm-wrap"><p class="status err">Não consegui carregar a loja. Atualize a página.</p></div>`}
}
function shell(){
  root.innerHTML=`<div class="adm-bar"><div class="wrap"><img src="/img/selo.png" alt="" style="width:36px;height:36px"><b style="font-family:var(--f-display);font-size:19px">Gerenciar loja</b><span style="flex:1"></span>
    <button class="icon-btn" id="out" style="height:34px">Sair</button><button class="icon-btn" id="cls" style="height:34px">Voltar à loja</button></div></div>
   <div class="wrap adm-wrap"><div class="seg" role="tablist">
     <button data-tab="orders" aria-pressed="${tab==="orders"}">Pedidos${pend?` <span class="pend num">${pend}</span>`:""}</button><button data-tab="stock" aria-pressed="${tab==="stock"}">Estoque</button><button data-tab="report" aria-pressed="${tab==="report"}">Relatórios</button><button data-tab="list" aria-pressed="${tab==="list"}">Cardápio</button><button data-tab="cfg" aria-pressed="${tab==="cfg"}">Loja e WhatsApp</button><button data-tab="users" aria-pressed="${tab==="users"}">Acessos</button><button data-tab="ads" aria-pressed="${tab==="ads"}">Anúncios</button></div>
     <div id="body"></div></div>`;
  $("#out").onclick=()=>{try{sessionStorage.removeItem("loja_adm")}catch(_){}cred=null;close()};$("#cls").onclick=close;
  root.querySelectorAll("[data-tab]").forEach(b=>b.onclick=()=>{tab=b.dataset.tab;shell()});
  ({orders,stock,report,list,cfg,users,ads:adsTab})[tab]();
}

const fmtCel=v=>{const d=String(v||"").replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");return d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length===10?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:d};
function report(){window.LojaReports.render({$,A,products:()=>products,errMsg,toast})}
const when=d=>{const t=new Date(d);return t.toLocaleDateString("pt-BR",{day:"2-digit",month:"2-digit"})+" "+t.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})};
async function orders(){
  $("#body").innerHTML=`<div class="seg" role="group">${[["pendente","Pendentes"],["finalizado","Finalizados"],["cancelado","Cancelados"]].map(([k,l])=>`<button data-ov="${k}" aria-pressed="${oview===k}">${l}</button>`).join("")}</div>
    <p class="note">${oview==="pendente"?"Pedidos que os clientes enviaram pela sacola. O estoque só baixa quando você finaliza a venda.":"Últimos 100 pedidos."}</p><div id="oList" class="note">Carregando...</div>`;
  $("#body").querySelectorAll("[data-ov]").forEach(b=>b.onclick=()=>{oview=b.dataset.ov;orders()});
  let l;try{l=await A("admin_list_orders",{p_status:oview})}catch(err){$("#oList").textContent=errMsg(err);return}
  if(oview==="pendente"&&l.length!==pend){pend=l.length;const t=root.querySelector('[data-tab="orders"]');if(t)t.innerHTML=`Pedidos${pend?` <span class="pend num">${pend}</span>`:""}`}
  if(!l.length){$("#oList").innerHTML=`<div class="box"><p class="note" style="margin:0">${oview==="pendente"?"Nenhum pedido pendente. Quando um cliente enviar a sacola pelo WhatsApp, ele aparece aqui com o número do pedido.":"Nada por aqui ainda."}</p></div>`;return}
  $("#oList").innerHTML=l.map(o=>{const st=stockOf;return `<div class="box order" data-id="${o.id}">
    <div class="o-h"><b class="num">Pedido nº ${o.id}</b><span class="note">${when(o.created_at)}</span></div>
    <div class="o-cli"><span><b>${esc(o.customer_name||"Sem nome")}</b> <span class="num">${o.customer_phone?esc(fmtCel(o.customer_phone)):'<span class="note">sem celular</span>'}</span></span><button class="mini" data-ec="${o.id}">Editar cliente</button></div>
    <div class="note">${o.place?esc(o.place)+" · ":""}${esc(o.pay||"")}</div>
    <div class="o-edit" data-edit="${o.id}" hidden><label class="f">Nome<input class="inp" data-en value="${esc(o.customer_name)}"></label>
      <label class="f">Celular (WhatsApp)<input class="inp num" data-ep inputmode="tel" value="${esc(fmtCel(o.customer_phone))}" placeholder="(21) 99999-9999"></label>
      <label class="f">Endereço<input class="inp" data-epl value="${esc(o.place)}"></label><button class="btn btn-ink" data-sc="${o.id}">Salvar cliente</button></div>
    ${o.obs?`<div class="note">Obs.: ${esc(o.obs)}</div>`:""}
    <div class="o-items">${o.items.map(it=>{const dec=it.size&&it.size!=="frasco",need=dec?it.q*(it.size==="5ml"?5:10):it.q,pp=products.find(x=>x.id===it.id),s=pp?(dec?pp.decant_ml:pp.stock):null;return `<div class="o-it"><span>${it.q}x ${esc(it.name)}${it.of?` <span class="note">(${esc(it.of)})</span>`:""}</span><span class="note num">${dec?(s==null?"decante · segue o frasco":`decante · ${s} ml em estoque`):(s==null?"sem controle":s+" em estoque")}${s!=null&&s<need?' <b class="warn">falta</b>':""}</span></div>`}).join("")}</div>
    <div class="o-h"><span>Total</span><b class="num">${brl(o.total)}</b></div>
    ${oview==="pendente"?`<div style="display:flex;gap:8px"><button class="btn btn-ink" style="flex:1" data-fin="${o.id}">Finalizar venda</button><button class="mini del" style="height:48px" data-can="${o.id}">Cancelar</button></div>`
      :`<div class="o-h"><span class="note">${oview==="finalizado"?"Finalizado":"Cancelado"} em ${when(o.closed_at)} por ${esc(o.closed_by||"")}</span>${oview==="finalizado"?`<button class="mini" data-rec="${o.id}">Comprovante PDF</button>`:""}</div>`}</div>`}).join("");
  $("#oList").onclick=async e=>{const t=e.target.closest("button");if(!t)return;
    if(t.dataset.ec){const f=$(`[data-edit="${t.dataset.ec}"]`);f.hidden=!f.hidden;if(!f.hidden)f.querySelector("input").focus();return}
    if(t.dataset.sc){const f=t.closest(".o-edit");t.disabled=true;
      try{await A("admin_update_order_customer",{p_id:+t.dataset.sc,p_name:f.querySelector("[data-en]").value.trim(),p_phone:f.querySelector("[data-ep]").value,p_place:f.querySelector("[data-epl]").value.trim()});toast("Cliente atualizado");orders()}
      catch(err){t.disabled=false;toast(errMsg(err))}return}
    if(t.dataset.rec){const o=l.find(x=>x.id==t.dataset.rec);t.disabled=true;try{await window.LojaReports.receipt(o)}catch(err){toast(err.message)}t.disabled=false;return}
    if(t.dataset.fin){t.disabled=true;t.textContent="Finalizando...";
      try{const r=await A("admin_finalize_order",{p_id:+t.dataset.fin});await refreshProducts();
        const f=(r&&r.faltou)||[];toast(f.length?`Venda finalizada. Atenção: estoque de ${f.map(x=>x.name).join(", ")} não era suficiente e ficou em 0.`:"Venda finalizada. Estoque atualizado.");orders()}
      catch(err){toast(errMsg(err));orders()}}
    if(t.dataset.can){if(!t.classList.contains("arm")){t.classList.add("arm");t.textContent="Confirmar";return}
      try{await A("admin_cancel_order",{p_id:+t.dataset.can});toast("Pedido cancelado. Estoque não foi alterado.");orders()}catch(err){toast(errMsg(err));orders()}}};
}
const stockOf=id=>{const p=products.find(x=>x.id===id);return p?p.stock:null};
async function refreshProducts(){try{products=await sbFetch("/rest/v1/products?select=*&order=position.asc,name.asc");changed=true}catch(_){}}
function stock(){
  const ctl=products.filter(p=>p.stock!=null&&p.sell_bottle!==false),units=ctl.reduce((a,p)=>a+p.stock,0),zero=ctl.filter(p=>p.stock===0).length;
  const dec=products.filter(p=>p.decant_ml!=null),dml=dec.reduce((a,p)=>a+p.decant_ml,0);
  $("#body").innerHTML=`<div class="stats"><div><b class="num">${units}</b><span>unidades em estoque</span></div><div><b class="num">${ctl.length}</b><span>itens com controle</span></div><div><b class="num">${zero}</b><span>itens zerados</span></div></div>
   <div class="box" style="gap:0">${products.filter(p=>!p.decant).map(p=>{const s=p.stock,sb=p.sell_bottle!==false,hasDec=p.has_5ml||p.has_10ml;
     const tag=!sb?'<span class="chip-s l">só decante</span>':s==null?'<span class="chip-s">sem controle</span>':s===0?'<span class="chip-s z">esgotado</span>':s<=3?'<span class="chip-s l">baixo</span>':"";
     return `<div class="srow2"><img src="${esc(p.image_url||"/img/selo.png")}" alt=""><div class="sname"><div class="n">${esc(p.name)}</div>${tag}</div>
     <div class="scols">${sb?`<div class="scol"><span>Unidades</span><div class="qty"><button data-sm="${esc(p.id)}" aria-label="Tirar 1 unidade">−</button><input class="sq num" data-sid="${esc(p.id)}" inputmode="numeric" value="${s??""}" placeholder="–" aria-label="Unidades de ${esc(p.name)}"><button data-sp="${esc(p.id)}" aria-label="Somar 1 unidade">+</button></div></div>`:""}
     ${hasDec?`<div class="scol"><span>Decante (ml)</span><div class="qty"><button data-dm="${esc(p.id)}" aria-label="Tirar 5 ml">−</button><input class="sq num" data-did="${esc(p.id)}" inputmode="numeric" value="${p.decant_ml??""}" placeholder="–" aria-label="Decante de ${esc(p.name)} em ml"><button data-dp="${esc(p.id)}" aria-label="Somar 5 ml">+</button></div></div>`:""}</div></div>`}).join("")}</div>
   <p class="note">Use + quando fritar ou preparar uma nova fornada. Em branco = não controla estoque (bom para itens feitos sob encomenda). Vendas finalizadas em Pedidos descontam sozinhas.</p>`;
  const save=async(id,v,kind)=>{const p=products.find(x=>x.id===id);const key=kind==="d"?"decant_ml":"stock";const old=p[key];p[key]=v;
    try{await A(kind==="d"?"admin_set_decant":"admin_set_stock",kind==="d"?{p_id:id,p_ml:v}:{p_id:id,p_stock:v});toast(v==null?`${p.name}: sem controle`:kind==="d"?`${p.name}: ${v} ml de decante`:`${p.name}: ${v} unidades`)}catch(err){p[key]=old;toast(errMsg(err))}stock()};
  $("#body").onclick=e=>{const t=e.target.closest("button");if(!t)return;const p=products.find(x=>x.id===(t.dataset.sm||t.dataset.sp||t.dataset.dm||t.dataset.dp));if(!p)return;
    if(t.dataset.sm||t.dataset.sp){const cur=p.stock??0;save(p.id,t.dataset.sp?cur+1:Math.max(0,cur-1),"s")}
    else{const cur=p.decant_ml??0;save(p.id,t.dataset.dp?cur+5:Math.max(0,cur-5),"d")}};
  $("#body").onchange=e=>{const i=e.target.closest("[data-sid],[data-did]");if(!i)return;const v=i.value.trim();const n=v===""?null:Math.max(0,parseInt(v)||0);
    i.dataset.sid?save(i.dataset.sid,n,"s"):save(i.dataset.did,n,"d")};
}
function list(){
  $("#body").innerHTML=`<button class="btn btn-ink btn-block" id="nw">+ Novo item do cardápio</button>
   <div class="box" style="gap:0">${products.map((p,i)=>`<div class="arow"><img src="${esc(p.image_url||"/img/selo.png")}" alt=""><div style="min-width:0"><div class="n">${esc(p.name)}${p.active?"":'<span class="pill-off">Esgotado</span>'}${p.decant?'<span class="pill-off" style="background:var(--muted)">fora da loja</span>':""}</div><div class="s num">${brl(p.price)}${p.stock!=null?` · ${p.stock} em estoque`:""}${p.gender?" · "+esc(p.gender):""}${p.has_5ml||p.has_10ml?` · decante ${[p.has_5ml&&"5",p.has_10ml&&"10"].filter(Boolean).join("/")} ml${p.decant_ml!=null?` (${p.decant_ml} ml)`:""}`:""}${p.sell_bottle===false?" · só decante":""}${p.badge?" · "+esc(p.badge):""}</div></div>
     <div class="b"><button class="mini" data-up="${i}" aria-label="Subir">↑</button><button class="mini" data-dn="${i}" aria-label="Descer">↓</button><button class="mini" data-ed="${i}">Editar</button></div></div>`).join("")||'<p class="note">Nenhum item ainda.</p>'}</div>
   <p class="note">Tudo que você salva aparece na loja na hora. Use as setas para mudar a ordem da vitrine.</p>`;
  $("#nw").onclick=()=>edit(null);
  $("#body").onclick=async e=>{const t=e.target.closest("button");if(!t)return;
    if(t.dataset.ed!=null)return edit(+t.dataset.ed);
    const i=t.dataset.up!=null?+t.dataset.up:t.dataset.dn!=null?+t.dataset.dn:null;if(i==null)return;
    const j=t.dataset.up!=null?i-1:i+1;if(j<0||j>=products.length)return;
    [products[i],products[j]]=[products[j],products[i]];list();
    try{await A("admin_reorder",{p_ids:products.map(p=>p.id)});toast("Ordem salva")}catch(err){toast(errMsg(err))}};
}
function edit(i){
  const p=i==null?{id:"",name:"",sub:"",price:"",old_price:null,description:"",gender:"Salgadas",families:[],badge:"",stock:null,featured:false,active:true,decant:false,has_5ml:false,has_10ml:false,bottle_ml:100,sell_bottle:true,decant_ml:null,image_url:"",extra_images:[]}:{...products[i]};
  let fams=[...(p.families||[])];
  const slots=[p.image_url||"",...(p.extra_images||[]),"",""].slice(0,3),pendingImg=[null,null,null];
  $("#body").innerHTML=`<button class="mini" id="back" style="align-self:start">← Voltar à lista</button>
   <div class="box"><h2>${i==null?"Novo item":esc(p.name)}</h2>
     <div class="photos"><span class="sizes-t">Fotos (até 3)</span><div class="ph-slots" id="phSlots"></div>
       <span class="note">A Foto 1 é a principal, a que aparece na vitrine. Pode tirar na hora pelo celular. Foto quadrada fica melhor.</span></div>
     <label class="f">Nome<input class="inp" id="eName" value="${esc(p.name)}"></label>
     <label class="f">Informação curta<input class="inp" id="eSub" value="${esc(p.sub)}" placeholder="Ex.: Grande · 130 g"></label>
     <div class="two"><label class="f">Preço (R$)<input class="inp num" id="ePrice" inputmode="decimal" value="${p.price?String(p.price).replace(".",","):""}"></label>
      <label class="f">Preço antigo (opcional)<input class="inp num" id="eOld" inputmode="decimal" value="${p.old_price?String(p.old_price).replace(".",","):""}" placeholder="Mostra o desconto"></label></div>
     <label class="f">Descrição<textarea class="inp" id="eDesc" rows="4">${esc(p.description)}</textarea></label>
     <div class="two"><label class="f">Categoria<select class="inp" id="eG">${[...GENDERS,...(p.gender&&!GENDERS.includes(p.gender)?[p.gender]:[])].map(g=>`<option ${p.gender===g?"selected":""}>${esc(g)}</option>`).join("")}</select></label>
      <label class="f">Selo<select class="inp" id="eBadge">${BADGES.map(b=>`<option value="${b}" ${p.badge===b?"selected":""}>${b||"Nenhum"}</option>`).join("")}</select></label></div>
     <div style="display:flex;flex-direction:column;gap:6px;font-size:13.5px;font-weight:500">Recheio e etiquetas<div class="seg" id="fams">${FAMS.map(f=>`<button data-ef="${f}" aria-pressed="${fams.includes(f)}">${f}</button>`).join("")}</div></div>
     <label class="f">Estoque (unidades)<input class="inp num" id="eStock" inputmode="numeric" value="${p.stock??""}" placeholder="Em branco = não controlar"></label>
     <p class="note">Com 0 o item aparece como esgotado. Com 3 ou menos aparece “3 unidades em estoque”.</p>
     <label class="check"><input type="checkbox" id="eAct" ${p.active?"checked":""}>À venda (desmarque para mostrar como esgotado)</label>
     <div hidden><input type="checkbox" id="eSB" checked><input id="eMl" value="${p.bottle_ml??100}">
     <div class="size-box"><span class="sizes-t">Decante</span>
       <label class="check"><input type="checkbox" id="eH5" ${p.has_5ml?"checked":""}>Tem 5 ml (${brl(settings.price_5ml||49.9)})</label>
       <label class="check"><input type="checkbox" id="eH10" ${p.has_10ml?"checked":""}>Tem 10 ml (${brl(settings.price_10ml||89.9)})</label>
       <label class="f">Estoque de decante (ml)<input class="inp num" id="eDml" inputmode="numeric" value="${p.decant_ml??""}" placeholder="Em branco = segue o estoque do frasco"></label>
       </div></div>
     <div class="status" id="eSt"></div>
     <div style="display:flex;gap:8px"><button class="btn btn-ink" style="flex:1" id="eSave">${i==null?"Adicionar ao cardápio":"Salvar alterações"}</button>${i!=null?`<button class="mini del" id="eDel" style="height:48px">Excluir</button>`:""}</div></div>`;
  const st=(m,err)=>{const e=$("#eSt");e.textContent=m;e.classList.toggle("err",!!err)};
  $("#back").onclick=list;
  $("#fams").onclick=e=>{const t=e.target.closest("button");if(!t)return;const f=t.dataset.ef;fams=fams.includes(f)?fams.filter(x=>x!==f):[...fams,f];t.setAttribute("aria-pressed",fams.includes(f))};
  const drawSlots=()=>{$("#phSlots").innerHTML=[0,1,2].map(k=>{const src=pendingImg[k]||slots[k];return `<div class="ph-slot${src?"":" empty"}">
      ${src?`<img src="${esc(src)}" alt="Foto ${k+1}">`:`<span class="ph-plus">+</span>`}<span class="ph-n">Foto ${k+1}${k===0?" · principal":""}</span>
      <label class="mini ph-pick">${src?"Trocar":"Escolher"}<input type="file" accept="image/*" data-slot="${k}" hidden></label>
      ${src&&k>0?`<button class="mini del" data-rmslot="${k}">Remover</button>`:""}${src&&k>0?`<button class="mini" data-mainslot="${k}">Usar como 1ª</button>`:""}</div>`}).join("")};
  drawSlots();
  $("#phSlots").onchange=async e=>{const inp=e.target.closest("[data-slot]");if(!inp)return;const f=inp.files[0];if(!f)return;const k=+inp.dataset.slot;
    try{pendingImg[k]=await resize(f);drawSlots();st("Foto pronta. Ela sobe quando você salvar.")}catch(_){st("Não consegui abrir essa imagem. Tente uma foto JPG ou PNG.",true)}};
  $("#phSlots").onclick=e=>{const b=e.target.closest("button");if(!b)return;e.preventDefault();
    if(b.dataset.rmslot){const k=+b.dataset.rmslot;slots[k]="";pendingImg[k]=null;drawSlots()}
    if(b.dataset.mainslot){const k=+b.dataset.mainslot;[slots[0],slots[k]]=[slots[k],slots[0]];[pendingImg[0],pendingImg[k]]=[pendingImg[k],pendingImg[0]];drawSlots()}};
  if(i!=null)$("#eDel").onclick=async function(){if(!this.classList.contains("arm")){this.classList.add("arm");this.textContent="Confirmar exclusão";return}
    try{await A("admin_delete_product",{p_id:p.id});products.splice(i,1);toast("Item excluído");list()}catch(err){st(errMsg(err),true)}};
  $("#eSave").onclick=async()=>{
    const name=$("#eName").value.trim(),price=parseMoney($("#ePrice").value),old=parseMoney($("#eOld").value),stock=$("#eStock").value.trim();
    if(!name)return st("Dê um nome ao item.",true);
    if(!(price>0))return st("Informe um preço válido, por exemplo 8 ou 9,50.",true);
    if(Number.isNaN(old))return st("Preço antigo inválido. Deixe em branco se não houver.",true);
    if(!pendingImg[0]&&!slots[0])return st("Escolha a Foto 1 (principal) do item.",true);
    if(!$("#eSB").checked&&!($("#eH5").checked||$("#eH10").checked))return st("Perfume só de decante: marque 5 ml e/ou 10 ml.",true);
    if(!$("#eSB").checked&&$("#eDml").value.trim()==="")return st("Perfume só de decante: informe o estoque de decante em ml.",true);
    let id=p.id;if(!id){id=slug(name);let k=2;while(products.some(x=>x.id===id))id=slug(name)+"-"+k++}
    const btn=$("#eSave");btn.disabled=true;
    try{
      const urls=[...slots];
      for(let k=0;k<3;k++){if(!pendingImg[k])continue;st(`Enviando foto ${k+1}...`);
        const r=await fetch(LOJA.SUPABASE_URL+"/functions/v1/coxinha-admin-upload",{method:"POST",headers:{"Content-Type":"application/json",apikey:LOJA.SUPABASE_KEY},body:JSON.stringify({email:cred.email,pw:cred.pw,dataUrl:pendingImg[k],id})});
        const j=await r.json().catch(()=>({}));changed=true;if(!r.ok||!j.url)throw new Error(j.error==="acesso negado"?"acesso negado":`A foto ${k+1} não subiu. Tente uma imagem menor.`);urls[k]=j.url;slots[k]=j.url;pendingImg[k]=null}
      const image_url=urls[0],extra_images=urls.slice(1).filter(Boolean);
      st("Salvando...");
      const np={id,name,sub:$("#eSub").value.trim(),price,old_price:old||"",description:$("#eDesc").value.trim(),gender:$("#eG").value,badge:$("#eBadge").value,families:fams,stock:stock===""?"":String(Math.max(0,parseInt(stock)||0)),active:$("#eAct").checked,featured:!!p.featured,decant:!!p.decant,bottle_ml:String(Math.min(1000,Math.max(1,parseInt($("#eMl").value)||100))),has_5ml:$("#eH5").checked,has_10ml:$("#eH10").checked,sell_bottle:$("#eSB").checked,decant_ml:$("#eDml").value.trim()===""?"":String(Math.max(0,parseInt($("#eDml").value)||0)),image_url,extra_images,position:i==null?"":String(p.position??i)};
      await A("admin_save_product",{p:np});
      const row={...np,old_price:old||null,stock:stock===""?null:+np.stock,bottle_ml:+np.bottle_ml,decant_ml:np.decant_ml===""?null:+np.decant_ml,position:p.position};
      if(i==null)products.unshift(row);else products[i]=row;
      toast(i==null?"Item adicionado. Já está na loja.":"Salvo. Já está na loja.");list();
    }catch(err){btn.disabled=false;st(errMsg(err),true)}
  };
}
function cfg(){
  $("#body").innerHTML=`<div class="box"><h2>Loja e WhatsApp</h2>
    <label class="f">WhatsApp que recebe os pedidos (com DDD)<input class="inp num" id="cWa" inputmode="tel" value="${esc(fmtPhone(settings.whats))}" placeholder="(21) 99999-9999"></label>
    <p class="note">Todos os botões de compra passam a abrir conversa com este número.</p>
    <label class="f">Aviso no topo da loja<input class="inp" id="cBan" value="${esc(settings.banner)}" placeholder="Ex.: Entrega grátis acima de R$ 50 no bairro"></label>
    <p class="note">Deixe em branco para esconder. Use para promoção, prazo de entrega ou frete.</p>
    <div class="status" id="cSt"></div><button class="btn btn-ink btn-block" id="cSave">Salvar</button></div>
   <div class="box" hidden><h2>Preço dos tamanhos</h2><p class="note">Vale para todos os perfumes que tiverem a opção marcada.</p>
    <div class="two"><label class="f">5 ml (R$)<input class="inp num" id="c5" inputmode="decimal" value="${String(settings.price_5ml??49.9).replace(".",",")}"></label>
    <label class="f">10 ml (R$)<input class="inp num" id="c10" inputmode="decimal" value="${String(settings.price_10ml??89.9).replace(".",",")}"></label></div>
    <div class="status" id="pSt"></div><button class="btn btn-ink btn-block" id="pSave">Salvar preços</button></div>`;
  $("#pSave").onclick=async()=>{const a5=parseMoney($("#c5").value),a10=parseMoney($("#c10").value),st=$("#pSt");
    if(!(a5>0)||!(a10>0)){st.textContent="Informe os dois preços, ex.: 49,90 e 89,90.";st.classList.add("err");return}
    try{await A("admin_save_size_prices",{p5:a5,p10:a10});settings.price_5ml=a5;settings.price_10ml=a10;st.classList.remove("err");st.textContent="Preços salvos. Já valem na loja.";toast("Preços dos tamanhos salvos")}
    catch(err){st.textContent=errMsg(err);st.classList.add("err")}};
  $("#cSave").onclick=async()=>{let d=$("#cWa").value.replace(/\D/g,"");if(d&&!d.startsWith("55"))d="55"+d;
    const st=$("#cSt");if(d.length<12){st.textContent="Confira o número: DDD + número, ex.: (21) 99532-1173.";st.classList.add("err");return}
    try{await A("admin_save_settings",{p_whats:d,p_banner:$("#cBan").value.trim()});settings={...settings,whats:d,banner:$("#cBan").value.trim()};st.classList.remove("err");st.textContent="Salvo. Já vale na loja.";toast("Configurações salvas")}
    catch(err){st.textContent=errMsg(err);st.classList.add("err")}};
}
function resizeAd(file){return new Promise((ok,bad)=>{const r=new FileReader();r.onerror=bad;r.onload=()=>{const im=new Image();im.onerror=bad;im.onload=()=>{const m=1600,k=Math.min(1,m/Math.max(im.width,im.height));const c=document.createElement("canvas");c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);ok(c.toDataURL("image/jpeg",.86))};im.src=r.result};r.readAsDataURL(file)})}
const AD_URL=()=>LOJA.SUPABASE_URL+"/functions/v1/coxinha-anuncios";
async function adsTab(){
  $("#body").innerHTML=`<div class="box"><h2>Anúncios da página inicial</h2>
    <p class="note" style="margin:0">Até 2 anúncios. Eles aparecem ao lado do logo, no topo da loja. Com 2, eles alternam sozinhos. Sem nenhum, o topo fica como está hoje.</p>
    <div class="ad-slots" id="adSlots"><p class="note">Carregando...</p></div>
    <p class="note" style="margin:0">Imagem na proporção 4:3 (ex.: 1200 × 900) fica melhor. A imagem aparece inteira, sem cortes.</p>
    <div class="status" id="adSt"></div></div>`;
  const st=(m,err)=>{const e=$("#adSt");if(!e)return;e.textContent=m;e.classList.toggle("err",!!err)};
  let cur=[];
  const draw=()=>{$("#adSlots").innerHTML=[1,2].map(n=>{const a=cur.find(x=>x.slot===n);return `<div class="ad-slot${a?"":" empty"}">
      ${a?`<img src="${esc(a.url)}" alt="Anúncio ${n}">`:`<span class="ph-plus">+</span>`}<span class="ph-n">Anúncio ${n}</span>
      <label class="mini ph-pick">${a?"Trocar imagem":"Escolher imagem"}<input type="file" accept="image/*" data-adslot="${n}" hidden></label>
      ${a?`<button class="mini del" data-adrm="${n}">Remover</button>`:""}</div>`}).join("")};
  const refresh=async()=>{try{const r=await fetch(AD_URL(),{headers:{apikey:LOJA.SUPABASE_KEY},cache:"no-store"});cur=r.ok?await r.json():[]}catch(_){cur=[]}draw()};
  const call=async body=>{const r=await fetch(AD_URL(),{method:"POST",headers:{"Content-Type":"application/json",apikey:LOJA.SUPABASE_KEY},body:JSON.stringify({email:cred.email,pw:cred.pw,...body})});
    const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.error==="acesso negado"?"acesso negado":"Não foi possível salvar o anúncio. Tente uma imagem menor.");return j};
  await refresh();
  $("#adSlots").onchange=async e=>{const inp=e.target.closest("[data-adslot]");if(!inp||!inp.files[0])return;const n=+inp.dataset.adslot;
    try{st(`Enviando anúncio ${n}...`);const img=await resizeAd(inp.files[0]);await call({action:"set",slot:n,dataUrl:img});await refresh();st("Anúncio salvo. Já aparece na loja.");toast("Anúncio salvo");window.reloadAds&&window.reloadAds()}
    catch(err){st(err.message==="acesso negado"?errMsg(err):err.message||"Não consegui abrir essa imagem. Tente JPG ou PNG.",true)}};
  $("#adSlots").onclick=async e=>{const b=e.target.closest("[data-adrm]");if(!b)return;
    if(!b.classList.contains("arm")){b.classList.add("arm");b.textContent="Confirmar";return}
    try{await call({action:"remove",slot:+b.dataset.adrm});await refresh();st("Anúncio removido.");toast("Anúncio removido");window.reloadAds&&window.reloadAds()}catch(err){st(errMsg(err),true)}};
}
async function users(){
  $("#body").innerHTML=`<div class="box"><h2>Quem pode gerenciar</h2><div id="uList" class="note">Carregando...</div></div>
   <div class="box"><h2>Adicionar acesso</h2><p class="note">Use para incluir o e-mail do vendedor. Se o e-mail já existir, a senha dele é trocada.</p>
    <label class="f">E-mail<input class="inp" id="uE" type="email"></label><label class="f">Senha<input class="inp" id="uP" type="text" autocomplete="new-password"></label>
    <div class="status" id="uSt"></div><button class="btn btn-ink btn-block" id="uAdd">Salvar acesso</button></div>`;
  const draw=async()=>{try{const l=await A("admin_list_admins",{});$("#uList").innerHTML=l.map(e=>`<div class="arow" style="grid-template-columns:1fr auto"><span>${esc(e)}${e===cred.email?" (você)":""}</span>${e===cred.email?"":`<button class="mini del" data-rm="${esc(e)}">Remover</button>`}</div>`).join("")}catch(err){$("#uList").textContent=errMsg(err)}};
  draw();
  $("#uList").onclick=async e=>{const t=e.target.closest("[data-rm]");if(!t)return;if(!t.classList.contains("arm")){t.classList.add("arm");t.textContent="Confirmar";return}
    try{await A("admin_remove_admin",{r_email:t.dataset.rm});toast("Acesso removido");draw()}catch(err){toast(errMsg(err))}};
  $("#uAdd").onclick=async()=>{const e=$("#uE").value.trim().toLowerCase(),pw=$("#uP").value,st=$("#uSt");
    if(!/^\S+@\S+\.\S+$/.test(e)){st.textContent="Digite um e-mail válido.";st.className="status err";return}
    if(pw.length<4){st.textContent="A senha precisa de pelo menos 4 caracteres.";st.className="status err";return}
    try{await A("admin_add_admin",{n_email:e,n_pw:pw});if(e===cred.email){cred.pw=pw;try{sessionStorage.setItem("loja_adm",JSON.stringify(cred))}catch(_){}}
      st.className="status";st.textContent="Acesso salvo.";$("#uE").value="";$("#uP").value="";draw()}
    catch(err){st.className="status err";st.textContent=errMsg(err)}};
}

function close(){if(!root)return;root.remove();root=null;document.body.style.overflow="";if(location.hash==="#gerenciar")history.replaceState(null,"",location.pathname);if(changed&&window.reloadStore)window.reloadStore();changed=false}
function open(){if(root)return;root=document.createElement("div");root.className="adm-page adm-layer";root.setAttribute("role","dialog");root.setAttribute("aria-label","Gerenciar loja");document.body.append(root);document.body.style.overflow="hidden";tab="orders";oview="pendente";
  cred?rpc("admin_login",{p_email:cred.email,p_pw:cred.pw}).then(ok=>ok?load():loginView()).catch(()=>loginView("Sem conexão com o servidor.")):loginView()}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root&&!document.querySelector(".scrim"))close()});
window.LojaAdmin={open,close};
})();
