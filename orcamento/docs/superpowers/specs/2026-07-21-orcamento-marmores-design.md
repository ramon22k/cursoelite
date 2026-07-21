# Ferramenta de Orçamentos — Distribuidora de Chapas de Mármore e Granito

**Data:** 2026-07-21
**Status:** Aprovado (design)

## Objetivo

Uma ferramenta web simples para montar orçamentos de chapas de mármore e
granito e gerar um PDF para enviar ao cliente. Começar simples e ir
aperfeiçoando com o tempo.

## Escopo e decisões

- **App independente** (Opção A), morando na pasta `orcamento/` como um projeto
  Next.js próprio — separado do CRM `crm-app` que existe no mesmo repositório.
- **Sem login e sem banco de dados** neste estágio.
- **Sem histórico de orçamentos salvos** por enquanto (montar + gerar PDF).
- Dados da empresa (logo, CNPJ, endereço…) guardados no **`localStorage`** do
  navegador, para não redigitar a cada orçamento.
- Caminho aberto para, no futuro, adicionar persistência/histórico (banco) e/ou
  integrar ao CRM.

## Stack

- **Next.js** (App Router) + **TypeScript**, hospedado na Vercel (root do deploy
  = `orcamento/`).
- **Tailwind CSS** para o layout.
- Cálculo em **funções puras de TypeScript**, isoladas da UI e testáveis.
- **PDF gerado no navegador** a partir de um layout de impressão dedicado.
- Testes: **Vitest** (motor de cálculo) e um teste da página.

> Nota de implementação: a versão do Next.js deste projeto pode ter diferenças
> em relação ao conhecido. Consultar `node_modules/next/dist/docs/` antes de
> escrever código (ver AGENTS.md do repositório).

## Telas

### a) Editor de orçamento (página principal `/`)

Seções:

- **Número e data do orçamento**: número **digitado manualmente**; data
  preenchida (editável).
- **Cliente**: nome, CNPJ/CPF, contato.
- **Itens** (tabela, linhas adicionáveis). Cada item tem um seletor
  **"Por m²"** ou **"Chapa inteira"**:
  - *Por m²*: nome, comprimento, altura, qtd de chapas, preço do m² → mostra
    **área** e **valor** calculados.
  - *Chapa inteira*: nome, qtd, preço por chapa → **valor**.
  - Campo **IPI %** por item (pode ser 0).
- **Acréscimos e desconto (gerais)**: frete %, seguro %, custos adicionais (R$),
  desconto (**% ou R$**).
- **Rodapé do orçamento**: validade (dias), condição de pagamento, prazo de
  entrega, observações.
- **Resumo ao vivo**: produtos, desconto, frete, seguro, custos, IPI e **total**,
  recalculando a cada digitação.
- Botões: **Gerar PDF** e **Limpar**.

### b) Configurações da empresa

Logo (upload), nome, CNPJ, endereço, telefone, e-mail. Salvo no `localStorage`.

## Modelo de dados (um orçamento)

```
Orcamento
├── numero (manual), data
├── empresa (do localStorage): logo, nome, cnpj, endereco, telefone, email
├── cliente: nome, documento, contato
├── itens[]:
│     tipo: "m2" | "chapa"
│     nome
│     // se m2: comprimento, altura, qtdChapas, precoM2
│     // se chapa: qtd, precoChapa
│     ipiPercent
├── fretePercent
├── seguroPercent
├── custosAdicionais (R$)
├── desconto: { tipo: "percent" | "valor", valor }
└── rodape: validadeDias, condicaoPagamento, prazoEntrega, observacoes
```

## Motor de cálculo (aprovado — "Opção 1")

Para cada item:

- `valorItem` =
  - m²: `comprimento × altura × qtdChapas × precoM2`
  - chapa: `qtd × precoChapa`

Depois:

1. `produtos` = soma dos `valorItem`
2. `desconto` = (`percent` → `produtos × d%`) ou (`valor` fixo)
3. `produtosComDesconto` = `produtos − desconto`
4. **fator de desconto** `f` = `produtosComDesconto ÷ produtos`
   (aplicado proporcionalmente a cada item; se `produtos = 0`, `f = 1`)
5. `frete` = `produtosComDesconto × frete%`
6. `seguro` = `produtosComDesconto × seguro%`
7. `ipi` = Σ (`valorItem × f × ipi%_do_item`)
8. `total` = `produtosComDesconto + frete + seguro + custosAdicionais + ipi`

### Exemplo de referência (deve virar teste)

- Item 1: `10 m² × R$ 100 = R$ 1.000` — IPI 5%
- Item 2: `5 m² × R$ 200 = R$ 1.000` — sem IPI
- Frete 3%, Seguro 1%, Custos adicionais R$ 50, Desconto 5%

| Etapa | Valor |
|---|---|
| Produtos | R$ 2.000,00 |
| Desconto 5% | − R$ 100,00 |
| Produtos com desconto | R$ 1.900,00 |
| Frete 3% (s/ 1.900) | R$ 57,00 |
| Seguro 1% (s/ 1.900) | R$ 19,00 |
| Custos adicionais | R$ 50,00 |
| IPI 5% (item 1 já com desconto = 950) | R$ 47,50 |
| **TOTAL** | **R$ 2.073,50** |

## Geração de PDF

Layout de impressão contendo:

- **Cabeçalho da empresa**: logo, nome, CNPJ, endereço, telefone/e-mail.
- **Número e data** do orçamento.
- **Dados do cliente**: nome, CNPJ/CPF, contato.
- **Tabela de itens**: nome, medidas/m², quantidade, preço unitário, valor.
- **Quadro de totais**: produtos, desconto, frete, seguro, custos, IPI, total.
- **Rodapé**: validade, condição de pagamento, prazo de entrega, observações.

Gerado no navegador; o usuário salva/baixa o PDF para enviar ao cliente.

## Testes

- **Unitários do motor de cálculo**: o exemplo dos R$ 2.073,50; itens com e sem
  IPI; desconto `%` e `valor` fixo; os dois tipos de item; caso `produtos = 0`.
- **Da página**: preencher itens e conferir que o total exibido está correto.

## Fora de escopo (por enquanto)

- Login / múltiplos usuários.
- Banco de dados / histórico de orçamentos salvos.
- Cadastro de catálogo de materiais.
- Integração com o CRM `crm-app`.
