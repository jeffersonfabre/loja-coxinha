# Coxinha Dourada — loja de coxinhas pelo WhatsApp (v1.0.0)

Loja online em que o cliente monta a sacola de coxinhas e finaliza o pedido pelo WhatsApp, com painel **Gerenciar** para o vendedor. Adaptada do Kit Loja WhatsApp v1.0.0.

**Ver antes de configurar:** enquanto `site/config.js` estiver com `SEU-PROJETO`, a loja abre em **modo demonstração** com o cardápio de exemplo (arquivo `site/demo-data.js`). Nada é gravado e o botão de pedido mostra a mensagem que iria para o WhatsApp. Basta trocar as chaves (passo 3) para a loja passar a usar o banco.

Pense no kit como uma casa pré-montada: a estrutura (site, banco, regras de segurança) já vem pronta, e você só troca a fachada (nome, logo, cores, WhatsApp) e conecta a luz (Supabase e Vercel).


## Esta instalação (já configurada)

- **Banco:** projeto Supabase "Camila Souza Nail", esquema próprio **`coxinha`** (tabelas, funções e a pasta de fotos `coxinha-produtos`). Nada do esquema `public` é usado.
- **Funções:** `coxinha-admin-upload` e `coxinha-anuncios`.
- **Obrigatório uma vez:** em Supabase → Project Settings → Data API → *Exposed schemas*, adicione `coxinha` (mantendo os que já estão lá).
- **Site:** GitHub `jeffersonfabre/loja-coxinha`, publicado na Vercel com a pasta `site` como raiz.
- A senha do painel não fica no repositório: troque-a em **Gerenciar → Acessos**.

---

## O que vem pronto

**Loja (cliente)**
- Cardápio com busca, filtros (categoria: Salgadas, Doces, Combos, Bebidas; recheio: Frango, Carne, Queijo, Cremosa, Picante, Vegetariana, Festa) e ordenação por preço
- Página do produto com até 3 fotos e quantidade
- Sacola com nome, WhatsApp, **entrega ou retirada no balcão**, endereço, pagamento (Pix, cartão ou dinheiro com troco) e observação → pedido numerado direto no WhatsApp
- "Esgotado" com botão **Avise-me**
- Até 2 anúncios no topo da página inicial
- Instala como app no celular (PWA)

**Painel Gerenciar** (botão no topo, login por e-mail e senha)
- **Pedidos:** pendentes, finalizar (baixa o estoque) ou cancelar, editar cliente, comprovante em PDF
- **Estoque:** unidades de cada item (ou sem controle, para itens sob encomenda)
- **Relatórios:** vendas por mês com gráfico, inventário e comprovantes, em PDF e Excel
- **Cardápio:** cadastro com fotos, preço, preço antigo, selo, categoria, recheio e ordem da vitrine
- **Loja e WhatsApp:** número que recebe os pedidos e aviso do topo (ex.: taxa de entrega)
- **Acessos:** incluir ou remover quem gerencia
- **Anúncios:** até 2 imagens no topo da loja

---

## O que tem no pacote

```
kit-loja-coxinha/
├── LEIAME.md                       este guia
├── site/                           o site (vai para o GitHub e a Vercel)
│   ├── index.html                  página única (loja + painel)
│   ├── config.js                   ← chaves do Supabase (TROCAR)
│   ├── demo-data.js                cardápio do modo demonstração
│   ├── app.js                      loja
│   ├── admin.js                    painel Gerenciar
│   ├── reports.js                  relatórios PDF/Excel
│   ├── styles.css                  visual (cores no início do arquivo)
│   ├── sw.js / manifest.webmanifest   app no celular
│   ├── vercel.json                 configuração da Vercel
│   ├── img/                        logo, ícones e ilustrações do cardápio
│   └── .github/workflows/supabase-keepalive.yml   ← mantém o banco ativo (TROCAR chaves)
└── supabase/
    ├── 01_banco.sql                tabelas, segurança e funções (rodar 1 vez)
    ├── 02_produtos_exemplo.sql     opcional: cardápio de exemplo (11 itens)
    └── functions/
        ├── admin-upload/index.ts   envio de fotos dos produtos
        └── anuncios/index.ts       anúncios da página inicial
```

---

## Passo a passo (cerca de 30 minutos)

### 1. Criar o banco no Supabase
1. Em supabase.com → **New project**. Região: **South America (São Paulo)**.
2. Abra o arquivo `supabase/01_banco.sql` e, **no final dele**, troque:
   - `5521999999999` → WhatsApp que vai receber os pedidos (55 + DDD + número)
   - `seu-email@exemplo.com` e `TroqueEstaSenha123` → seu login do painel
3. No Supabase: **SQL Editor → New query**, cole o arquivo inteiro e clique em **Run**.
4. Opcional: rode também `02_produtos_exemplo.sql` para já ter o cardápio de exemplo (coxinhas, combos e bebidas).

### 2. Criar as 2 funções do Supabase
Para cada pasta dentro de `supabase/functions/` (`admin-upload` e `anuncios`):
1. **Edge Functions → Deploy a new function → Via Editor**.
2. Nome da função **exatamente** igual ao da pasta.
3. Cole o conteúdo do `index.ts`.
4. Em **Settings** da função, **desligue "Verify JWT"**. A própria função confere o e-mail e a senha do painel.

### 3. Colocar as chaves no site
No Supabase: **Project Settings → API**. Copie:
- **Project URL** (ex.: `https://abcdxyz.supabase.co`)
- **Publishable key** (começa com `sb_publishable_`)

Cole nos dois lugares:
- `site/config.js` → `SUPABASE_URL` e `SUPABASE_KEY`
- `site/.github/workflows/supabase-keepalive.yml` → mesmas duas linhas

A chave pública pode ficar no código: ela só lê produtos. Tudo que grava passa pelas funções, que exigem o login do painel. **Nunca** coloque a chave `service_role` no site.

### 4. Personalizar a marca
O nome **Coxinha Dourada**, o logo e as ilustrações são um ponto de partida. Para usar o nome da sua loja:

| O quê | Onde |
|---|---|
| Nome da loja ("Coxinha Dourada") | `index.html`, `app.js`, `admin.js`, `reports.js`, `manifest.webmanifest` (use Localizar e substituir) |
| Frase "Crocante por fora, cremosa por dentro" e textos do topo | `app.js`, na função `render()` |
| Logo horizontal do topo | `site/img/logo-horizontal.png` |
| Selo redondo (cabeçalho, rodapé, login, PDF) | `site/img/selo.png` |
| Ícones do app e da aba | `site/img/icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `favicon.png` |
| Imagem ao compartilhar o link | `site/img/og.jpg` (1200 × 630) |
| Cores (chocolate e dourado) | `site/styles.css`: `--forest`, `--gold-1`, `--gold-2`, `--hero-bg` e a seção "identidade Coxinha Dourada" |
| Categorias (Salgadas, Doces…) | `app.js` e `admin.js`: `const GENDERS=[...]` |
| Recheios do filtro (Frango, Carne…) | `app.js` e `admin.js`: `const FAMS=[...]` |
| Crédito do desenvolvedor | `config.js` (`DEV_WHATS`) e rodapé em `app.js` |

As fotos do cardápio de exemplo são ilustrações. Troque pelas fotos reais das suas coxinhas no painel (**Cardápio → Editar → Foto 1**). Foto quadrada, de cima ou de lado, com fundo limpo, fica melhor.

**Sobre o banco:** as colunas de "decante" e "frasco" do kit original continuam no banco, mas ficam escondidas na loja e no painel. Não precisa mexer nelas.

### 5. Publicar
1. Crie um repositório **privado** no GitHub e suba o conteúdo da pasta `site/`.
2. Na Vercel: **Add New → Project → Import** o repositório. Framework: **Other**. Sem comando de build.
3. Em **Settings → Deployment Protection**, deixe "Vercel Authentication" **só para Preview**. Senão os clientes veem uma tela de login da Vercel.
4. Toda mudança enviada ao GitHub vai para o ar sozinha.

### 6. Manter o banco ativo
O Supabase gratuito pausa depois de 7 dias sem uso. O arquivo `.github/workflows/supabase-keepalive.yml` consulta o banco a cada 3 dias. Depois de subir ao GitHub, vá em **Actions → "Manter Supabase ativo" → Run workflow** e confira se ficou verde.

### 7. Conferir
- [ ] A loja abre e mostra o cardápio (sem a faixa amarela de "modo demonstração")
- [ ] **Gerenciar** entra com o e-mail e a senha do passo 1
- [ ] Cadastrar um produto com foto (testa a função `admin-upload`)
- [ ] Colocar na sacola → Enviar pedido → abre o WhatsApp com o número do pedido
- [ ] O pedido aparece em **Pedidos**; Finalizar baixa o estoque
- [ ] Subir um anúncio (testa a função `anuncios`) e ver no topo da loja
- [ ] Relatórios: Baixar PDF e Baixar Excel
- [ ] Em **Acessos**, trocar a senha de teste por uma forte

---

## Como funciona por dentro (resumo)

- **Site estático** (HTML, CSS e JavaScript puros, sem build) hospedado na Vercel.
- **Banco Supabase**: o público só lê `products` e `settings`. Pedidos, admins e qualquer alteração passam por funções que conferem e-mail e senha (senha guardada criptografada, com atraso a cada tentativa errada).
- **Preço é sempre do banco**: o navegador manda só quais itens e quantas unidades; o total é calculado no servidor.
- **Estoque só baixa quando o vendedor finaliza** o pedido no painel, em unidades.
- **Fotos e anúncios** ficam no armazenamento `produtos` do Supabase, enviados pelas duas funções.
- **Versão do app**: ao mudar o código, suba o número em `config.js` (`APP_VERSION`), em `sw.js` e nos `?v=` do `index.html`, para o celular dos clientes pegar a versão nova.

---

Desenvolvido por **DomDevLabs** · domdevlabs@gmail.com · WhatsApp (21) 99532-1173
