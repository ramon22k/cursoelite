# Orçamentos — Chapas de Mármore e Granito

Ferramenta web para montar orçamentos de chapas de mármore e granito e gerar um
PDF para enviar ao cliente. App **isolado** (Next.js), sem login e sem banco de
dados: os dados da empresa ficam salvos no próprio navegador.

## Recursos

- Itens vendidos **por m²** (comprimento × altura × qtd. de chapas × preço do m²)
  ou por **chapa inteira** (qtd × preço da chapa).
- **IPI por item**, **frete/seguro** (%) sobre o total, **custos adicionais** (R$)
  e **desconto** (% ou R$).
- Cálculo "Opção 1": o desconto reduz os produtos; frete/seguro/IPI incidem sobre
  os produtos já com desconto.
- **Total recalculado ao vivo** enquanto você digita.
- **Gerar PDF** pelo próprio navegador (imprime só o documento formatado).
- **Configurações da empresa** (logo, CNPJ, endereço, contato) salvas no navegador
  (`localStorage`).

## Rodar localmente

Pré-requisito: **Node.js 20+**.

```bash
cd orcamento
npm install
npm run dev
```

Abra <http://localhost:3000>.

## Testes

```bash
npm run test:unit
```

Cobrem o motor de cálculo (incluindo o exemplo de referência de **R$ 2.073,50**),
a formatação em Real e o total ao vivo do editor.

## Build de produção

```bash
npm run build
npm run start
```

> Se o `next build` falhar no prerender com um erro interno em `_global-error` /
> `_not-found`, apague o cache e rode de novo: `rm -rf .next && npm run build`.

## Deploy na Vercel

O app vive na subpasta `orcamento/`, então o passo essencial é apontar o
**Root Directory** para ela.

1. Em **vercel.com** → **Add New… → Project**, importe o repositório
   `cursoelite` (login com a conta GitHub que tem o repo).
2. Em **Root Directory**, clique em **Edit** e selecione **`orcamento`**.
   (Sem isso, a Vercel tenta buildar o app da raiz, não esta ferramenta.)
3. Presets detectados automaticamente — pode manter:
   - **Framework:** Next.js
   - **Build Command:** `next build`
   - **Install Command:** `npm install`
   - **Environment Variables:** nenhuma (não usa banco nem chaves).
4. Clique em **Deploy**. Ao final você recebe uma URL `*.vercel.app`.
5. Cada `git push` na `main` re-deploya automaticamente.

### Alternativa por CLI

No seu terminal (comandos interativos):

```bash
npm i -g vercel
cd orcamento
vercel          # login no navegador + configuração; confirme o diretório orcamento/
vercel --prod   # publica em produção
```

## Observações

- Os dados da empresa (logo etc.) ficam no `localStorage` **do dispositivo/navegador**
  em que forem preenchidos — não sincronizam entre máquinas.
- O plano **Hobby** da Vercel é gratuito, porém **não comercial**: ótimo para
  desenvolvimento e testes. Para uso real na distribuidora, migrar para um **VPS**.

## Estrutura

```
orcamento/
├── src/
│   ├── app/            # layout, página e estilos (inclui @media print)
│   ├── components/     # editor, subformulários, resumo e documento do PDF
│   ├── hooks/          # useEmpresa (persistência no localStorage)
│   └── lib/            # calc.ts (motor de cálculo) e format.ts (R$/pt-BR)
├── tests/unit/         # testes (Vitest)
└── docs/superpowers/   # spec de design e plano de implementação
```
