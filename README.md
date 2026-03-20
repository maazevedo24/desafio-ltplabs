# Simple Online Store - Remix Version

Projeto de e-commerce migrado para Remix, mantendo o layout do design base e
adotando os padrões de dados do Remix (`loader` e `action`).

## Funcionalidades

- Homepage com lista de produtos
- Filtros por categorias (checkboxes)
- Ordenação por nome/preço
- Paginação
- Página de detalhe de produto
- Adição ao carrinho
- Carrinho com incremento/decremento de quantidade, remoção e limpeza total
- Layout responsivo

## Rotas

- `/` -> homepage
- `/product/:id` -> detalhe do produto
- `/cart` -> carrinho

## Como correr

```bash
npm install
npm run dev
```

Abrir `http://localhost:5173`.

## Build de produção

```bash
npm run build
npm start
```

## Como o Remix foi aplicado

### 1) Dados no servidor com `loader`

- A homepage usa `loader` para ler query params (`page`, `sort`, `category`) e buscar produtos/categorias.
- A página de detalhe usa `loader` para buscar o produto por `id`.
- O carrinho usa `loader` para ler sessão, resolver produtos e calcular totais.

### 2) Mutações com `action`

- Na página de detalhe, o botão "Add to Cart" faz `POST` para a própria rota.
- No carrinho, os botões de quantidade/remoção/limpar carrinho fazem `POST` para `action`.
- Cada `action` atualiza a sessão e redireciona para refletir o novo estado.

### 3) Sessão de carrinho no servidor

- O carrinho deixou de usar `localStorage/context`.
- Agora usa cookie session (`app/utils/cart.server.ts`) para persistir itens por utilizador.
- O contador do carrinho no header vem do `loader` do `root`, logo está sempre sincronizado entre páginas.

## Estrutura principal

- `app/root.tsx` -> documento base + loader global do contador + layout
- `app/components/Layout.tsx` -> header/nav/ícones/carrinho
- `app/routes/_index.tsx` -> homepage (loader + UI)
- `app/routes/product.$id.tsx` -> detalhe (loader + action)
- `app/routes/cart.tsx` -> carrinho (loader + action)
- `app/utils/products.server.ts` -> integração com DummyJSON
- `app/utils/cart.server.ts` -> sessão de carrinho
