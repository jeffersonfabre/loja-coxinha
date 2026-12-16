window.LOJA={
  SUPABASE_URL:"https://SEU-PROJETO.supabase.co",
  SUPABASE_KEY:"COLE_AQUI_A_CHAVE_PUBLICA_sb_publishable",
  APP_VERSION:"1.0.0",
  DEV_WHATS:"5521995321173"
};
// Enquanto as chaves acima não forem trocadas, a loja roda em MODO DEMONSTRAÇÃO
// com o cardápio de exemplo (demo-data.js) e não grava pedidos.
LOJA.DEMO=/SEU-PROJETO/.test(LOJA.SUPABASE_URL);
window.sbFetch=async(path,opt={})=>{
  if(LOJA.DEMO&&window.LOJA_DEMO){
    if(path.startsWith("/rest/v1/products"))return JSON.parse(JSON.stringify(LOJA_DEMO.products));
    if(path.startsWith("/rest/v1/settings"))return [ {...LOJA_DEMO.settings} ];
    throw Object.assign(new Error("Modo demonstração: conecte o Supabase em config.js"),{status:0});
  }
  const r=await fetch(LOJA.SUPABASE_URL+path,{...opt,headers:{apikey:LOJA.SUPABASE_KEY,"Content-Type":"application/json",...(opt.headers||{})}});
  const txt=await r.text();let data=null;try{data=txt?JSON.parse(txt):null}catch(e){data=txt}
  if(!r.ok)throw Object.assign(new Error((data&&data.message)||("Erro "+r.status)),{status:r.status,data});
  return data;
};
window.rpc=(fn,args)=>sbFetch("/rest/v1/rpc/"+fn,{method:"POST",body:JSON.stringify(args)});
