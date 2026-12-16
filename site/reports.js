/* Coxinha Dourada — relatórios do Gerenciar (vendas por mês, inventário, comprovantes; PDF e Excel) */
(()=>{
const CDN={
  chart:"https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.1/chart.umd.min.js",
  jspdf:"https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js",
  autotable:"https://cdnjs.cloudflare.com/ajax/libs/jspdf-autotable/3.8.2/jspdf.plugin.autotable.min.js",
  xlsx:"https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js"
};
const loaded={};
const load=src=>loaded[src]||(loaded[src]=new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete loaded[src];no(new Error("Não consegui carregar a ferramenta de relatório. Verifique a internet."))};document.head.append(s)}));
const loadPdf=async()=>{await load(CDN.jspdf);await load(CDN.autotable);return window.jspdf.jsPDF};

const MESES=["Jan","Fev","Mar","Abr","Mai","Jun","Jul","Ago","Set","Out","Nov","Dez"];
const MESES_L=["Janeiro","Fevereiro","Março","Abril","Maio","Junho","Julho","Agosto","Setembro","Outubro","Novembro","Dezembro"];
const brl=n=>"R$ "+Number(n||0).toLocaleString("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2});
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const cel=v=>{const d=String(v||"").replace(/\D/g,"").replace(/^55(?=\d{10,11}$)/,"");return d.length===11?`(${d.slice(0,2)}) ${d.slice(2,7)}-${d.slice(7)}`:d.length===10?`(${d.slice(0,2)}) ${d.slice(2,6)}-${d.slice(6)}`:d};
const dt=d=>d?new Date(d).toLocaleDateString("pt-BR"):"";
const dth=d=>d?new Date(d).toLocaleString("pt-BR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"}):"";
const itensQ=o=>o.items.reduce((a,i)=>a+Number(i.q||0),0);

let seloData=null;
async function selo(){if(seloData)return seloData;try{const b=await (await fetch("/img/selo.png")).blob();seloData=await new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})}catch(_){seloData=""}return seloData}

function summarize(orders,products){
  const months=MESES.map((m,i)=>({i,mes:MESES_L[i],pedidos:0,itens:0,valor:0}));
  orders.forEach(o=>{const m=new Date(o.closed_at).getMonth();months[m].pedidos++;months[m].itens+=itensQ(o);months[m].valor+=Number(o.total)});
  const tot=months.reduce((a,m)=>({pedidos:a.pedidos+m.pedidos,itens:a.itens+m.itens,valor:a.valor+m.valor}),{pedidos:0,itens:0,valor:0});
  const inv=products.filter(p=>!p.decant).map(p=>{const sb=p.sell_bottle!==false;return {nome:p.name,ml:p.bottle_ml||100,sb,qtd:sb?p.stock:null,preco:Number(p.price),valor:sb&&p.stock!=null?p.stock*Number(p.price):null,dml:p.decant_ml}});
  const invTot=inv.reduce((a,r)=>({qtd:a.qtd+(r.qtd||0),valor:a.valor+(r.valor||0),dml:a.dml+(r.dml||0)}),{qtd:0,valor:0,dml:0});
  return {months,tot,inv,invTot};
}

/* ---------- tela ---------- */
let chart=null,state={year:new Date().getFullYear(),orders:[],sum:null};
async function render(ctx){
  const {$,A,products,errMsg,toast}=ctx;
  const body=$("#body");const now=new Date().getFullYear();const years=[];for(let y=now;y>=2026;y--)years.push(y);
  body.innerHTML=`<div class="box rep-head"><div class="rep-row"><h2>Relatórios</h2>
      <label class="rep-year">Ano <select class="inp" id="rYear">${years.map(y=>`<option ${y===state.year?"selected":""}>${y}</option>`).join("")}</select></label></div>
      <p class="note" style="margin:0">Conta só vendas finalizadas, pela data em que o vendedor tocou em Finalizar venda.</p>
      <div class="rep-dl"><button class="btn btn-ink" id="rPdf">Baixar PDF</button><button class="btn btn-line" id="rXls">Baixar Excel</button></div>
      <div class="status" id="rSt"></div></div>
    <div id="rBody" class="note">Carregando...</div>`;
  $("#rYear").onchange=e=>{state.year=+e.target.value;render(ctx)};
  const st=(m,err)=>{const e=$("#rSt");e.textContent=m;e.classList.toggle("err",!!err)};
  try{state.orders=await A("admin_report",{p_from:new Date(state.year,0,1).toISOString(),p_to:new Date(state.year+1,0,1).toISOString()})}
  catch(err){$("#rBody").textContent=errMsg(err);return}
  const S=state.sum=summarize(state.orders,products());
  const best=S.months.reduce((a,m)=>m.valor>a.valor?m:a,S.months[0]);
  $("#rBody").innerHTML=`
   <div class="stats"><div><b class="num">${S.tot.pedidos}</b><span>vendas em ${state.year}</span></div><div><b class="num">${S.tot.itens}</b><span>itens vendidos</span></div><div><b class="num rep-money">${brl(S.tot.valor)}</b><span>faturado</span></div></div>
   <div class="box"><h2>Vendas por mês</h2>
     ${S.tot.pedidos?`<div class="rep-chart"><canvas id="rChart" aria-label="Gráfico de vendas por mês"></canvas></div>`:`<p class="note" style="margin:0">Nenhuma venda finalizada em ${state.year} ainda. Quando o vendedor finalizar uma venda em Pedidos, ela aparece aqui.</p>`}
     <div class="rep-tw"><table class="rep-t"><thead><tr><th>Mês</th><th>Vendas</th><th>Itens</th><th>Valor</th></tr></thead><tbody>
     ${S.months.map(m=>`<tr class="${m.pedidos?"":"z"}${S.tot.pedidos&&m===best?" best":""}"><td>${m.mes}</td><td class="num">${m.pedidos}</td><td class="num">${m.itens}</td><td class="num">${brl(m.valor)}</td></tr>`).join("")}
     </tbody><tfoot><tr><td>Total</td><td class="num">${S.tot.pedidos}</td><td class="num">${S.tot.itens}</td><td class="num">${brl(S.tot.valor)}</td></tr></tfoot></table></div></div>
   <div class="box"><h2>Inventário</h2><p class="note" style="margin:0">Situação de agora. Valor = unidades em estoque × preço.</p>
     <div class="rep-tw"><table class="rep-t"><thead><tr><th>Item</th><th>Unidades</th><th>Preço</th><th>Valor</th></tr></thead><tbody>
     ${S.inv.map(r=>`<tr class="${r.qtd===0?"z":""}"><td>${esc(r.nome)}</td><td class="num">${r.qtd==null?"–":r.qtd}</td><td class="num">${brl(r.preco)}</td><td class="num">${r.valor==null?"–":brl(r.valor)}</td></tr>`).join("")}
     </tbody><tfoot><tr><td>Total</td><td class="num">${S.invTot.qtd}</td><td></td><td class="num">${brl(S.invTot.valor)}</td></tr></tfoot></table></div></div>
   <div class="box"><h2>Comprovantes de venda</h2><p class="note" style="margin:0">Quem comprou em ${state.year}. Toque em Comprovante para gerar o PDF da venda.</p>
     ${state.orders.length?`<div class="rep-tw"><table class="rep-t"><thead><tr><th>Nº</th><th>Data</th><th>Cliente</th><th>Celular</th><th>Total</th><th></th></tr></thead><tbody>
     ${state.orders.slice().reverse().map(o=>`<tr><td class="num">${o.id}</td><td class="num">${dt(o.closed_at)}</td><td>${esc(o.customer_name||"Sem nome")}</td><td class="num">${esc(cel(o.customer_phone))||'<span class="note">não informado</span>'}</td><td class="num">${brl(o.total)}</td><td><button class="mini" data-rec="${o.id}">Comprovante</button></td></tr>`).join("")}
     </tbody></table></div>`:`<p class="note" style="margin:0">Nada por aqui ainda.</p>`}</div>`;
  if(S.tot.pedidos){try{await load(CDN.chart);drawChart($("#rChart"),S.months)}catch(e){st(e.message,true)}}
  $("#rBody").onclick=async e=>{const b=e.target.closest("[data-rec]");if(!b)return;const o=state.orders.find(x=>x.id==b.dataset.rec);b.disabled=true;
    try{await receipt(o);toast("Comprovante gerado")}catch(err){toast(err.message)}b.disabled=false};
  $("#rPdf").onclick=async()=>{st("Gerando PDF...");try{await reportPdf();st("PDF baixado.")}catch(err){st(err.message,true)}};
  $("#rXls").onclick=async()=>{st("Gerando Excel...");try{await reportXlsx();st("Excel baixado.")}catch(err){st(err.message,true)}};
}
const isDark=opt=>{if(opt.print)return false;const t=document.documentElement.getAttribute("data-theme");return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
function drawChart(cv,months,opt={}){
  if(!opt.print&&chart){chart.destroy();chart=null}
  const css=getComputedStyle(document.documentElement);const ink=css.getPropertyValue("--ink").trim()||"#16130F",muted=css.getPropertyValue("--muted").trim()||"#6B655C",line=css.getPropertyValue("--line").trim()||"#E4E0D8";
  const c=new Chart(cv,{data:{labels:MESES,datasets:[
    {type:"bar",label:"Itens vendidos",data:months.map(m=>m.itens),backgroundColor:isDark(opt)?"#3E8A5E":"#0E3520",borderRadius:6,yAxisID:"q",order:2},
    {type:"line",label:"Valor (R$)",data:months.map(m=>+m.valor.toFixed(2)),borderColor:"#C9A15A",backgroundColor:"#C9A15A",tension:0,pointRadius:3,yAxisID:"v",order:1}]},
   options:{responsive:!opt.print,maintainAspectRatio:false,animation:false,devicePixelRatio:opt.print?2:undefined,interaction:{mode:"index",intersect:false},
    plugins:{legend:{labels:{color:ink,boxWidth:12}},tooltip:{callbacks:{label:c=>c.dataset.yAxisID==="v"?` ${brl(c.raw)}`:` ${c.raw} itens`}}},
    scales:{x:{ticks:{color:muted},grid:{display:false}},
      q:{position:"left",beginAtZero:true,ticks:{color:muted,precision:0},grid:{color:line},title:{display:true,text:"Itens",color:muted}},
      v:{position:"right",beginAtZero:true,ticks:{color:muted,callback:v=>"R$ "+Number(v).toLocaleString("pt-BR")},grid:{display:false},title:{display:true,text:"Valor",color:muted}}}}});
  if(!opt.print)chart=c;return c;
}
function chartImage(months){
  const cv=document.createElement("canvas");cv.width=1000;cv.height=380;cv.style.cssText="position:fixed;left:-9999px;top:0;width:1000px;height:380px";document.body.append(cv);
  const root=document.documentElement,prev=root.getAttribute("data-theme");root.setAttribute("data-theme","light");
  const c=drawChart(cv,months,{print:true});const url=c.toBase64Image("image/png",1);c.destroy();cv.remove();
  prev==null?root.removeAttribute("data-theme"):root.setAttribute("data-theme",prev);return url;
}

/* ---------- PDF ---------- */
const G=[7,34,15],GOLD=[201,161,90];
function pdfHeader(doc,title,sub,img){const w=doc.internal.pageSize.getWidth();doc.setFillColor(...G);doc.rect(0,0,w,26,"F");
  if(img)try{doc.addImage(img,"PNG",10,3,20,20)}catch(_){}
  doc.setTextColor(245,236,214);doc.setFont("helvetica","bold");doc.setFontSize(15);doc.text("Coxinha Dourada",img?34:12,12);
  doc.setFont("helvetica","normal");doc.setFontSize(10);doc.text(title,img?34:12,19);
  doc.setFontSize(8.5);doc.text(sub,w-10,19,{align:"right"});doc.setTextColor(20,20,20)}
function pdfFooter(doc){const n=doc.getNumberOfPages(),w=doc.internal.pageSize.getWidth(),h=doc.internal.pageSize.getHeight();
  for(let i=1;i<=n;i++){doc.setPage(i);doc.setFontSize(8);doc.setTextColor(120);doc.text(`Desenvolvido por DomDevLabs · página ${i} de ${n}`,w/2,h-6,{align:"center"})}}
const tbl={theme:"grid",styles:{fontSize:9,cellPadding:2.2,lineColor:[225,220,210],lineWidth:.1},headStyles:{fillColor:G,textColor:[245,236,214]},footStyles:{fillColor:[241,232,214],textColor:[20,20,20],fontStyle:"bold"},alternateRowStyles:{fillColor:[250,248,243]}};
function section(doc,y,text){doc.setFont("helvetica","bold");doc.setFontSize(12.5);doc.setTextColor(...G);doc.text(text,12,y);doc.setDrawColor(...GOLD);doc.setLineWidth(.6);doc.line(12,y+1.8,40,y+1.8);doc.setTextColor(20,20,20);doc.setFont("helvetica","normal");return y+6}

async function reportPdf(){
  const jsPDF=await loadPdf();const img=await selo();const S=state.sum,y0=state.year;
  const doc=new jsPDF({unit:"mm",format:"a4"});const W=doc.internal.pageSize.getWidth();
  pdfHeader(doc,`Relatório de vendas e inventário · ${y0}`,`Gerado em ${dth(new Date())}`,img);
  let y=section(doc,36,"Resumo do ano");
  doc.setFontSize(10);doc.text(`Vendas finalizadas: ${S.tot.pedidos}    Itens vendidos: ${S.tot.itens}    Faturamento: ${brl(S.tot.valor)}`,12,y+2);y+=8;
  y=section(doc,y+4,"Vendas por mês");
  if(S.tot.pedidos){try{await load(CDN.chart);const iw=W-24,ih=iw*380/1000;doc.addImage(chartImage(S.months),"PNG",12,y,iw,ih);y+=ih+4}catch(_){}}
  doc.autoTable({...tbl,startY:y,head:[["Mês","Vendas","Itens","Valor"]],body:S.months.map(m=>[m.mes,m.pedidos,m.itens,brl(m.valor)]),
    foot:[["Total",S.tot.pedidos,S.tot.itens,brl(S.tot.valor)]],columnStyles:{1:{halign:"right"},2:{halign:"right"},3:{halign:"right"}}});
  doc.addPage();y=section(doc,16,"Inventário (situação atual)");
  doc.autoTable({...tbl,startY:y,head:[["Item","Unidades","Preço","Valor em estoque"]],
    body:S.inv.map(r=>[r.nome,r.qtd==null?"–":r.qtd,brl(r.preco),r.valor==null?"–":brl(r.valor)]),
    foot:[["Total",S.invTot.qtd,"",brl(S.invTot.valor)]],columnStyles:{1:{halign:"right"},2:{halign:"right"},3:{halign:"right"}}});
  doc.addPage();y=section(doc,16,`Vendas finalizadas em ${y0} (comprovantes)`);
  doc.autoTable({...tbl,startY:y,head:[["Nº","Data","Cliente","Celular","Itens","Pagamento","Total"]],
    body:state.orders.map(o=>[o.id,dt(o.closed_at),o.customer_name||"Sem nome",cel(o.customer_phone)||"não informado",o.items.map(i=>`${i.q}x ${i.name}`).join("\n"),o.pay||"",brl(o.total)]),
    foot:state.orders.length?[["","","","","","Total",brl(S.tot.valor)]]:undefined,columnStyles:{0:{halign:"right"},6:{halign:"right"}},styles:{...tbl.styles,fontSize:8.5}});
  if(!state.orders.length)doc.text("Nenhuma venda finalizada neste ano.",12,(doc.lastAutoTable?.finalY||y)+8);
  pdfFooter(doc);doc.save(`CoxinhaDourada_relatorio_${y0}.pdf`);
}
async function receipt(o){
  const jsPDF=await loadPdf();const img=await selo();
  const doc=new jsPDF({unit:"mm",format:"a5"});const W=doc.internal.pageSize.getWidth();
  pdfHeader(doc,`Comprovante de venda nº ${o.id}`,dth(o.closed_at),img);
  let y=36;doc.setFontSize(10);
  const row=(k,v)=>{doc.setFont("helvetica","bold");doc.text(k,12,y);doc.setFont("helvetica","normal");doc.text(String(v||"—"),42,y);y+=6};
  row("Cliente:",o.customer_name||"Sem nome");row("Celular:",cel(o.customer_phone)||"não informado");row("Entrega:",o.place);row("Pagamento:",o.pay);
  row("Data da venda:",dth(o.closed_at));if(o.obs)row("Observação:",o.obs);
  doc.autoTable({...tbl,startY:y+2,margin:{left:12,right:12},head:[["Qtd.","Produto","Unitário","Subtotal"]],
    body:o.items.map(i=>[i.q,i.name,brl(i.price),brl(i.price*i.q)]),foot:[["","","Total",brl(o.total)]],
    columnStyles:{0:{halign:"center",cellWidth:12},2:{halign:"right"},3:{halign:"right"}}});
  y=doc.lastAutoTable.finalY+8;doc.setFontSize(8.5);doc.setTextColor(110);
  doc.text("Documento interno de controle de venda. Não substitui nota fiscal.",W/2,y,{align:"center"});
  doc.text(`Vendido por: ${o.closed_by||""}`,W/2,y+5,{align:"center"});
  pdfFooter(doc);doc.save(`CoxinhaDourada_comprovante_${o.id}.pdf`);
}

/* ---------- Excel ---------- */
async function reportXlsx(){
  await load(CDN.xlsx);const X=window.XLSX;const S=state.sum,y0=state.year;const wb=X.utils.book_new();
  const money=(ws,cols,from,to)=>{for(const c of cols)for(let r=from;r<=to;r++){const a=X.utils.encode_cell({c,r});if(ws[a]&&typeof ws[a].v==="number")ws[a].z='"R$" #,##0.00'}};
  const width=(ws,w)=>ws["!cols"]=w.map(n=>({wch:n}));
  let ws=X.utils.aoa_to_sheet([[`Coxinha Dourada · Vendas por mês · ${y0}`],[],["Mês","Vendas","Itens","Valor (R$)"],...S.months.map(m=>[m.mes,m.pedidos,m.itens,+m.valor.toFixed(2)]),["Total",S.tot.pedidos,S.tot.itens,+S.tot.valor.toFixed(2)]]);
  money(ws,[3],3,15);width(ws,[14,10,10,16]);X.utils.book_append_sheet(wb,ws,"Vendas por mês");
  ws=X.utils.aoa_to_sheet([["Nº","Data","Cliente","Celular","Entrega","Pagamento","Itens","Qtd. itens","Total (R$)","Vendido por"],
    ...state.orders.map(o=>[o.id,dth(o.closed_at),o.customer_name||"",cel(o.customer_phone),o.place||"",o.pay||"",o.items.map(i=>`${i.q}x ${i.name}`).join("; "),itensQ(o),+Number(o.total).toFixed(2),o.closed_by||""])]);
  money(ws,[8],1,state.orders.length);width(ws,[7,17,24,16,22,11,46,9,13,26]);X.utils.book_append_sheet(wb,ws,"Comprovantes");
  const it=[];state.orders.forEach(o=>o.items.forEach(i=>it.push([o.id,dt(o.closed_at),o.customer_name||"",i.name,i.q,+Number(i.price).toFixed(2),+(i.price*i.q).toFixed(2)])));
  ws=X.utils.aoa_to_sheet([["Pedido","Data","Cliente","Produto","Qtd.","Unitário (R$)","Subtotal (R$)"],...it]);money(ws,[5,6],1,it.length);width(ws,[8,11,22,30,6,13,13]);X.utils.book_append_sheet(wb,ws,"Itens vendidos");
  ws=X.utils.aoa_to_sheet([[`Inventário em ${dth(new Date())}`],[],["Item","Unidades","Preço (R$)","Valor em estoque (R$)"],...S.inv.map(r=>[r.nome,r.qtd==null?"":r.qtd,r.preco,r.valor==null?"":+r.valor.toFixed(2)]),["Total",S.invTot.qtd,"",+S.invTot.valor.toFixed(2)]]);
  money(ws,[2,3],3,3+S.inv.length);width(ws,[30,10,12,20]);X.utils.book_append_sheet(wb,ws,"Inventário");
  X.writeFile(wb,`CoxinhaDourada_relatorio_${y0}.xlsx`);
}

window.LojaReports={render,receipt};
})();
