-- =====================================================================
-- Loja com pedido pelo WhatsApp — banco de dados (Supabase / Postgres)
-- Cria o esquema "coxinha" (independente do public). Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run.
-- Antes de rodar, troque o e-mail, a senha e o WhatsApp no FIM do arquivo.
-- Loja Coxinha Dourada — adaptada do Kit Loja WhatsApp v1.0.0 (DomDevLabs)
-- =====================================================================

create extension if not exists pgcrypto with schema extensions;

-- Tudo da loja fica no esquema "coxinha", separado do resto do projeto.
create schema if not exists coxinha;
set search_path = coxinha, extensions;
grant usage on schema coxinha to anon, authenticated, service_role;

-- ---------- Tabelas ----------
create table coxinha.products(
  id text primary key,
  name text not null,
  sub text default '',
  price numeric(10,2) not null,
  old_price numeric(10,2),
  description text default '',
  gender text default 'Unissex',
  families text[] default '{}',
  badge text default '',
  stock int,                                   -- frascos; em branco = não controla
  featured boolean default false,
  active boolean default true,
  decant boolean default false,                -- legado: true = fora da loja
  image_url text default '',
  extra_images text[] not null default '{}',   -- até 2 fotos extras
  position int default 0,
  has_5ml boolean not null default false,
  has_10ml boolean not null default false,
  bottle_ml int not null default 100 check (bottle_ml between 1 and 1000),
  sell_bottle boolean not null default true,   -- false = vende só decante
  decant_ml int check (decant_ml is null or decant_ml >= 0),  -- estoque de decante em ml
  updated_at timestamptz default now()
);

create table coxinha.settings(
  id int primary key default 1 check (id = 1),
  whats text not null,
  banner text default '',
  price_5ml numeric(10,2) not null default 49.90,
  price_10ml numeric(10,2) not null default 89.90
);

create table coxinha.admins(
  email text primary key,
  pw_hash text not null,
  created_at timestamptz default now()
);

create table coxinha.orders(
  id bigint generated always as identity (start with 1001) primary key,
  created_at timestamptz default now(),
  customer_name text default '',
  customer_phone text not null default '',
  place text default '',
  pay text default '',
  gift boolean default false,
  obs text default '',
  items jsonb not null,
  total numeric(10,2) not null,
  status text not null default 'pendente' check (status in ('pendente','finalizado','cancelado')),
  closed_at timestamptz,
  closed_by text
);

-- ---------- Segurança: o público só LÊ produtos e configurações ----------
alter table coxinha.products enable row level security;
alter table coxinha.settings enable row level security;
alter table coxinha.admins   enable row level security;
alter table coxinha.orders   enable row level security;
create policy "leitura publica" on coxinha.products for select using (true);
create policy "leitura publica" on coxinha.settings for select using (true);
revoke all on coxinha.admins from anon, authenticated;
revoke all on coxinha.orders from anon, authenticated;

-- ---------- Login do painel (e-mail + senha criptografada) ----------
create or replace function coxinha._admin_ok(p_email text, p_pw text) returns boolean
language plpgsql security definer set search_path = coxinha, extensions as $$
declare h text;
begin
  select pw_hash into h from admins where email = lower(trim(p_email));
  if h is not null and h = crypt(p_pw, h) then return true; end if;
  perform pg_sleep(0.7);   -- atrasa tentativas de adivinhar a senha
  return false;
end $$;
revoke all on function coxinha._admin_ok(text,text) from public, anon, authenticated;

create or replace function coxinha.admin_login(p_email text, p_pw text) returns boolean
language sql security definer set search_path = coxinha as $$ select coxinha._admin_ok(p_email,p_pw) $$;

-- ---------- Acessos ----------
create or replace function coxinha.admin_add_admin(p_email text, p_pw text, n_email text, n_pw text) returns void
language plpgsql security definer set search_path = coxinha, extensions as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  if length(coalesce(n_pw,'')) < 4 then raise exception 'senha muito curta'; end if;
  insert into admins(email,pw_hash) values (lower(trim(n_email)), crypt(n_pw, gen_salt('bf')))
  on conflict (email) do update set pw_hash = excluded.pw_hash;
end $$;

create or replace function coxinha.admin_list_admins(p_email text, p_pw text) returns setof text
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  return query select email from admins order by created_at;
end $$;

create or replace function coxinha.admin_remove_admin(p_email text, p_pw text, r_email text) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  if lower(trim(r_email)) = lower(trim(p_email)) then raise exception 'voce nao pode remover a si mesmo'; end if;
  delete from admins where email = lower(trim(r_email));
end $$;

-- ---------- Produtos ----------
create or replace function coxinha.admin_save_product(p_email text, p_pw text, p jsonb) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  insert into products(id,name,sub,price,old_price,description,gender,families,badge,stock,featured,active,decant,image_url,position,has_5ml,has_10ml,bottle_ml,sell_bottle,decant_ml,extra_images,updated_at)
  values (p->>'id', p->>'name', coalesce(p->>'sub',''), (p->>'price')::numeric, nullif(p->>'old_price','')::numeric,
    coalesce(p->>'description',''), coalesce(p->>'gender','Unissex'),
    coalesce(array(select jsonb_array_elements_text(p->'families')),'{}'), coalesce(p->>'badge',''),
    nullif(p->>'stock','')::int, coalesce((p->>'featured')::boolean,false), coalesce((p->>'active')::boolean,true),
    coalesce((p->>'decant')::boolean,false), coalesce(p->>'image_url',''),
    coalesce(nullif(p->>'position','')::int, (select coalesce(min(position),0)-1 from products)),
    coalesce((p->>'has_5ml')::boolean,false), coalesce((p->>'has_10ml')::boolean,false),
    coalesce(nullif(p->>'bottle_ml','')::int,100), coalesce((p->>'sell_bottle')::boolean,true),
    nullif(p->>'decant_ml','')::int,
    coalesce((select array_agg(x) from (select jsonb_array_elements_text(p->'extra_images') x limit 2) t),'{}'),
    now())
  on conflict (id) do update set name=excluded.name, sub=excluded.sub, price=excluded.price, old_price=excluded.old_price,
    description=excluded.description, gender=excluded.gender, families=excluded.families, badge=excluded.badge,
    stock=excluded.stock, featured=excluded.featured, active=excluded.active, decant=excluded.decant,
    image_url=excluded.image_url, has_5ml=excluded.has_5ml, has_10ml=excluded.has_10ml, bottle_ml=excluded.bottle_ml,
    sell_bottle=excluded.sell_bottle, decant_ml=excluded.decant_ml, extra_images=excluded.extra_images, updated_at=now();
end $$;

create or replace function coxinha.admin_delete_product(p_email text, p_pw text, p_id text) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  delete from products where id = p_id;
end $$;

create or replace function coxinha.admin_reorder(p_email text, p_pw text, p_ids text[]) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update products set position = t.ord from unnest(p_ids) with ordinality as t(pid, ord) where products.id = t.pid;
end $$;

-- ---------- Estoque ----------
create or replace function coxinha.admin_set_stock(p_email text, p_pw text, p_id text, p_stock int) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update products set stock = case when p_stock is null then null else greatest(p_stock,0) end, updated_at=now() where id = p_id;
end $$;

create or replace function coxinha.admin_set_decant(p_email text, p_pw text, p_id text, p_ml int) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update products set decant_ml = case when p_ml is null then null else greatest(p_ml,0) end, updated_at=now() where id = p_id;
end $$;

-- ---------- Configurações ----------
create or replace function coxinha.admin_save_settings(p_email text, p_pw text, p_whats text, p_banner text) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update settings set whats = regexp_replace(p_whats,'\D','','g'), banner = coalesce(p_banner,'') where id=1;
end $$;

create or replace function coxinha.admin_save_size_prices(p_email text, p_pw text, p5 numeric, p10 numeric) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  if p5 <= 0 or p10 <= 0 then raise exception 'preco invalido'; end if;
  update settings set price_5ml = p5, price_10ml = p10 where id = 1;
end $$;

-- ---------- Pedidos (cliente) — preços sempre vêm do banco, nunca do navegador ----------
create or replace function coxinha.create_order(p_items jsonb, p_name text, p_place text, p_pay text, p_gift boolean, p_obs text)
returns bigint language plpgsql security definer set search_path = coxinha as $$
declare it jsonb; pr products%rowtype; st settings%rowtype; q int; sz text; unit numeric; lbl text; ml int;
        lines jsonb := '[]'; tot numeric := 0; new_id bigint;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 or jsonb_array_length(p_items) > 30 then
    raise exception 'pedido invalido'; end if;
  if (select count(*) from orders where status='pendente' and created_at > now() - interval '1 minute') > 30 then
    raise exception 'muitos pedidos, tente em instantes'; end if;
  select * into st from settings where id = 1;
  for it in select * from jsonb_array_elements(p_items) loop
    select * into pr from products where id = it->>'id' and active;
    if not found then continue; end if;
    sz := coalesce(nullif(it->>'size',''),'frasco');
    q := least(greatest(coalesce((it->>'q')::int,1),1),50);
    if sz in ('5ml','10ml') then
      ml := case when sz='5ml' then 5 else 10 end;
      if (sz='5ml' and not pr.has_5ml) or (sz='10ml' and not pr.has_10ml) then continue; end if;
      if pr.decant_ml is null then
        if not (pr.sell_bottle and coalesce(pr.stock,1) > 0) then continue; end if;
      elsif pr.decant_ml < ml then continue;
      end if;
      unit := case when sz='5ml' then st.price_5ml else st.price_10ml end; lbl := ' decante ' || ml || ' ml';
    elsif sz = 'frasco' then
      if not (pr.sell_bottle and coalesce(pr.stock,1) > 0) then continue; end if;
      unit := pr.price; lbl := '';
    else continue; end if;
    lines := lines || jsonb_build_object('id',pr.id,'name',pr.name||lbl,'size',sz,'q',q,'of','','price',unit);
    tot := tot + unit*q;
  end loop;
  if jsonb_array_length(lines) = 0 then raise exception 'pedido invalido'; end if;
  insert into orders(customer_name,place,pay,gift,obs,items,total)
  values (left(coalesce(p_name,''),80), left(coalesce(p_place,''),120), left(coalesce(p_pay,''),20), coalesce(p_gift,false), left(coalesce(p_obs,''),300), lines, tot)
  returning id into new_id;
  return new_id;
end $$;

create or replace function coxinha.create_order_v2(p_items jsonb, p_name text, p_phone text, p_place text, p_pay text, p_gift boolean, p_obs text)
returns bigint language plpgsql security definer set search_path = coxinha as $$
declare new_id bigint;
begin
  new_id := coxinha.create_order(p_items, p_name, p_place, p_pay, p_gift, p_obs);
  update orders set customer_phone = left(regexp_replace(coalesce(p_phone,''),'\D','','g'),15) where id = new_id;
  return new_id;
end $$;

-- ---------- Pedidos (painel) ----------
create or replace function coxinha.admin_list_orders(p_email text, p_pw text, p_status text) returns setof orders
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  return query select * from orders where status = p_status
    order by case when p_status='pendente' then created_at end asc, closed_at desc nulls last limit 100;
end $$;

create or replace function coxinha.admin_update_order_customer(p_email text, p_pw text, p_id bigint, p_name text, p_phone text, p_place text) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update orders set customer_name = left(coalesce(p_name,''),80),
                    customer_phone = left(regexp_replace(coalesce(p_phone,''),'\D','','g'),15),
                    place = left(coalesce(p_place,''),120)
  where id = p_id;
end $$;

-- Finalizar: baixa o estoque (frasco em unidades, decante em ml)
create or replace function coxinha.admin_finalize_order(p_email text, p_pw text, p_id bigint) returns jsonb
language plpgsql security definer set search_path = coxinha as $$
declare o orders%rowtype; it jsonb; short jsonb := '[]'; cur int; need int;
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  select * into o from orders where id = p_id for update;
  if not found then raise exception 'pedido nao encontrado'; end if;
  if o.status <> 'pendente' then raise exception 'este pedido ja foi %', o.status; end if;
  for it in select * from jsonb_array_elements(o.items) loop
    if coalesce(it->>'size','frasco') = 'frasco' then
      select stock into cur from products where id = it->>'id' for update;
      need := (it->>'q')::int;
      if cur is not null then
        if cur < need then short := short || jsonb_build_object('name',it->>'name','tinha',cur,'pedido',need); end if;
        update products set stock = greatest(cur - need, 0), updated_at = now() where id = it->>'id';
      end if;
    else
      select decant_ml into cur from products where id = it->>'id' for update;
      need := (it->>'q')::int * case when it->>'size'='5ml' then 5 else 10 end;
      if cur is not null then
        if cur < need then short := short || jsonb_build_object('name',it->>'name','tinha',cur,'pedido',need); end if;
        update products set decant_ml = greatest(cur - need, 0), updated_at = now() where id = it->>'id';
      end if;
    end if;
  end loop;
  update orders set status='finalizado', closed_at=now(), closed_by=lower(trim(p_email)) where id = p_id;
  return jsonb_build_object('faltou', short);
end $$;

create or replace function coxinha.admin_cancel_order(p_email text, p_pw text, p_id bigint) returns void
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  update orders set status='cancelado', closed_at=now(), closed_by=lower(trim(p_email)) where id = p_id and status='pendente';
  if not found then raise exception 'pedido ja fechado'; end if;
end $$;

-- ---------- Relatórios ----------
create or replace function coxinha.admin_report(p_email text, p_pw text, p_from timestamptz, p_to timestamptz) returns setof orders
language plpgsql security definer set search_path = coxinha as $$
begin
  if not _admin_ok(p_email,p_pw) then raise exception 'acesso negado'; end if;
  return query select * from orders where status = 'finalizado' and closed_at >= p_from and closed_at < p_to order by closed_at;
end $$;

-- ---------- Armazenamento das fotos (produtos e anúncios) ----------
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('coxinha-produtos','coxinha-produtos',true,5242880,array['image/jpeg','image/png','image/webp'])
on conflict (id) do nothing;

-- ---------- Permissões da API ----------
grant select on coxinha.products, coxinha.settings to anon, authenticated;
grant all on all tables in schema coxinha to service_role;
grant all on all sequences in schema coxinha to service_role;
grant execute on all functions in schema coxinha to anon, authenticated, service_role;
revoke execute on function coxinha._admin_ok(text,text) from anon, authenticated;

-- =====================================================================
-- DADOS INICIAIS — TROQUE AQUI antes de rodar
-- =====================================================================
insert into coxinha.settings(id,whats,banner)
values (1,'5521999999999','Fritas na hora · Entrega grátis acima de R$ 50 no bairro');

insert into coxinha.admins(email,pw_hash)
values ('seu-email@exemplo.com', extensions.crypt('TroqueEstaSenha123', extensions.gen_salt('bf')));
