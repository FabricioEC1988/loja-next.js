# Minha Loja — Next.js 15 + Supabase + Mercado Pago

Stack: Next.js 15 (App Router) · TypeScript · Tailwind CSS · Supabase · Zustand · Mercado Pago

## Pré-requisitos

- Node.js 20+
- Conta no [Supabase](https://supabase.com) (gratuita)
- Conta no [Mercado Pago Developers](https://www.mercadopago.com.br/developers)

---

## 1. Instalar dependências

```bash
npm install
```

---

## 2. Configurar Supabase

1. Crie um projeto em https://supabase.com/dashboard
2. Vá em **SQL Editor** e execute todo o conteúdo de `supabase-schema.sql`
3. Vá em **Settings → API** e copie:
   - `URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` → `SUPABASE_SERVICE_ROLE_KEY`

---

## 3. Configurar variáveis de ambiente

```bash
cp .env.local.example .env.local
# Edite .env.local com suas chaves
```

---

## 4. Configurar Mercado Pago

1. Acesse https://www.mercadopago.com.br/developers/panel
2. Crie um aplicativo e copie o **Access Token** (use o de teste primeiro)
3. Cole em `MP_ACCESS_TOKEN` no `.env.local`

**Para webhooks em desenvolvimento**, use o [ngrok](https://ngrok.com):
```bash
ngrok http 3000
# Copie a URL https e configure em:
# NEXT_PUBLIC_APP_URL=https://xxxx.ngrok.io
```

---

## 5. Rodar em desenvolvimento

```bash
npm run dev
# Acesse http://localhost:3000
```

---

## Estrutura de arquivos

```
app/
├── (shop)/               # Páginas públicas da loja
│   ├── page.tsx          # Home com grid de produtos
│   ├── produtos/[slug]/  # Detalhe do produto
│   ├── carrinho/         # Carrinho de compras
│   └── pedidos/[id]/     # Status do pedido
│
├── api/
│   ├── produtos/         # GET lista / POST criar
│   ├── pedidos/          # POST criar pedido + checkout MP
│   └── pagamento/webhook # Webhook Mercado Pago
│
components/
├── Header.tsx            # Navbar com carrinho
├── CardProduto.tsx       # Card do produto com animação
├── BotaoAdicionarCarrinho.tsx
│
lib/
├── supabase.ts           # Clients browser / server / admin
├── useCarrinho.ts        # Store Zustand persistido
└── utils.ts              # cn(), formatarPreco(), slugify()
│
types/index.ts            # Produto, Pedido, ItemCarrinho...
supabase-schema.sql       # SQL para criar as tabelas
```

---

## Deploy (Vercel)

```bash
# Instale a CLI da Vercel
npm i -g vercel

# Deploy
vercel

# Configure as variáveis de ambiente no painel da Vercel
# ou via: vercel env add
```

## Deploy (seu servidor Linux Mint)

```bash
npm run build
npm start
# Recomendado: use PM2 + Nginx como proxy reverso
```

---

## Próximos passos sugeridos

- [ ] Busca de produtos por texto
- [ ] Filtro por categoria na home
- [ ] Formulário de checkout antes do redirecionamento MP
- [ ] Página de pedidos do cliente (por e-mail)
- [ ] Upload de imagens para Supabase Storage
- [ ] Painel admin simples para gerenciar produtos
