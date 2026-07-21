# Ferramenta de Orçamentos (Mármore/Granito) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** App web isolado (`orcamento/`) que monta orçamentos de chapas de mármore/granito e gera PDF pelo navegador, sem login e sem banco.

**Architecture:** Next.js (App Router) com uma página cliente que guarda o orçamento em estado React. O cálculo vive em funções puras (`src/lib/calc.ts`), testadas isoladamente. Dados da empresa persistem no `localStorage`. O PDF é o layout de impressão HTML/CSS renderizado via `window.print()` (sem dependências extras).

**Tech Stack:** Next.js 16.2.10, React 19.2.4, TypeScript, Tailwind CSS v4, Vitest 4 (unit + component via jsdom docblock).

## Global Constraints

- **App isolado** em `orcamento/` com seu próprio `package.json`/`node_modules` — não compartilha nada com o `crm-app` do diretório pai.
- **Versões fixas** (iguais ao pai): `next@16.2.10`, `react@19.2.4`, `react-dom@19.2.4`, `eslint-config-next@16.2.10`.
- **Sem login e sem banco de dados.** Nenhuma dependência de Supabase/auth.
- **Idioma pt-BR:** `<html lang="pt-BR">`, todo texto de UI em português, moeda em Real (R$) no formato brasileiro (`1.234,56`).
- **Motor de cálculo = "Opção 1"** do spec: desconto reduz os produtos; frete/seguro/IPI incidem sobre os produtos **já com desconto** (fator `f` proporcional por item). Ver `docs/superpowers/specs/2026-07-21-orcamento-marmores-design.md`.
- **Ambiente de execução:** o ambiente de ferramentas tem `npm` e rede funcionando e escreve direto no diretório do projeto — o implementador roda `npm install`/`test`/`build` ele mesmo (rótulos "USUÁRIO roda" nos passos são herança da primeira versão; podem ser executados pelo próprio agente). Só instalações globais/PATH ficam fora do alcance da máquina real.
- **Todos os caminhos são relativos a `orcamento/`** (ex.: `orcamento/src/lib/calc.ts`).

---

## File Structure

```
orcamento/
├── package.json
├── tsconfig.json
├── next.config.ts
├── postcss.config.mjs
├── eslint.config.mjs
├── vitest.config.ts
├── .gitignore
├── src/
│   ├── app/
│   │   ├── layout.tsx          # root layout (pt-BR), importa globals.css
│   │   ├── globals.css         # Tailwind + estilos de impressão (@media print)
│   │   └── page.tsx            # renderiza <OrcamentoEditor/>
│   ├── lib/
│   │   ├── calc.ts             # tipos + motor de cálculo (puro)
│   │   └── format.ts           # formatação BRL e parse de números
│   ├── hooks/
│   │   └── useEmpresa.ts       # persistência da empresa no localStorage
│   └── components/
│       ├── OrcamentoEditor.tsx # componente cliente principal (estado do orçamento)
│       ├── ClienteForm.tsx
│       ├── ItensTable.tsx
│       ├── AcrescimosForm.tsx
│       ├── RodapeForm.tsx
│       ├── ResumoTotais.tsx    # totais ao vivo
│       ├── EmpresaConfig.tsx   # configurações da empresa
│       └── OrcamentoDocumento.tsx # layout de impressão (vira o PDF)
└── tests/
    └── unit/
        ├── calc.test.ts
        ├── format.test.ts
        └── editor.test.tsx     # // @vitest-environment jsdom
```

---

## Task 1: Scaffold do app isolado

**Files:**
- Create: `orcamento/package.json`
- Create: `orcamento/tsconfig.json`
- Create: `orcamento/next.config.ts`
- Create: `orcamento/postcss.config.mjs`
- Create: `orcamento/eslint.config.mjs`
- Create: `orcamento/vitest.config.ts`
- Create: `orcamento/.gitignore`
- Create: `orcamento/src/app/layout.tsx`
- Create: `orcamento/src/app/globals.css`
- Create: `orcamento/src/app/page.tsx`

**Interfaces:**
- Produces: um app Next.js que roda em `http://localhost:3000` com uma página inicial placeholder; alias `@/*` → `orcamento/src/*`; Vitest configurado (default env `node`).

- [ ] **Step 1: Criar `orcamento/package.json`**

```json
{
  "name": "orcamento",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "eslint",
    "test:unit": "vitest run"
  },
  "dependencies": {
    "next": "16.2.10",
    "react": "19.2.4",
    "react-dom": "19.2.4"
  },
  "devDependencies": {
    "@tailwindcss/postcss": "^4",
    "@testing-library/react": "^16.1.0",
    "@testing-library/user-event": "^14.5.2",
    "@types/node": "^20",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "@vitejs/plugin-react": "^4.3.4",
    "eslint": "^9",
    "eslint-config-next": "16.2.10",
    "jsdom": "^25.0.1",
    "tailwindcss": "^4",
    "typescript": "^5",
    "vitest": "^4.1.10"
  }
}
```

- [ ] **Step 2: Criar `orcamento/tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2017",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./src/*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

- [ ] **Step 3: Criar `orcamento/next.config.ts`, `orcamento/postcss.config.mjs`, `orcamento/eslint.config.mjs`, `orcamento/.gitignore`**

`orcamento/next.config.ts`:
```ts
import type { NextConfig } from "next";

const nextConfig: NextConfig = {};

export default nextConfig;
```

`orcamento/postcss.config.mjs`:
```js
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
  },
};

export default config;
```

`orcamento/eslint.config.mjs`:
```js
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([".next/**", "out/**", "build/**", "next-env.d.ts"]),
]);

export default eslintConfig;
```

`orcamento/.gitignore`:
```
/node_modules
/.next/
/out/
/coverage
/build
.DS_Store
*.pem
npm-debug.log*
.env*.local
.vercel
*.tsbuildinfo
next-env.d.ts
```

- [ ] **Step 4: Criar `orcamento/vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'node:path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

- [ ] **Step 5: Criar `orcamento/src/app/globals.css`**

```css
@import "tailwindcss";

:root {
  --background: #ffffff;
  --foreground: #171717;
}

body {
  background: var(--background);
  color: var(--foreground);
  font-family: system-ui, -apple-system, Arial, sans-serif;
}

/* Impressão: esconde a UI de edição e mostra só o documento do orçamento */
@media print {
  .no-print { display: none !important; }
  .print-only { display: block !important; }
}
.print-only { display: none; }
```

- [ ] **Step 6: Criar `orcamento/src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Orçamentos — Chapas de Mármore e Granito",
  description: "Ferramenta para montar orçamentos e gerar PDF.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 7: Criar `orcamento/src/app/page.tsx` (placeholder)**

```tsx
export default function Page() {
  return <h1>Orçamentos — em construção</h1>;
}
```

- [ ] **Step 8: Instalar dependências e subir o dev server (USUÁRIO roda)**

Peça ao usuário para executar, dentro de `orcamento/`:
```bash
! cd orcamento && npm install
! cd orcamento && npm run dev
```
Expected: `npm install` conclui sem erros; `npm run dev` sobe em `http://localhost:3000` mostrando "Orçamentos — em construção". Encerrar o dev com Ctrl+C antes de continuar.

- [ ] **Step 9: Commit**

```bash
git add orcamento/
git commit -m "feat(orcamento): scaffold do app isolado de orçamentos"
```

---

## Task 2: Motor de cálculo (`calc.ts`)

**Files:**
- Create: `orcamento/src/lib/calc.ts`
- Test: `orcamento/tests/unit/calc.test.ts`

**Interfaces:**
- Produces (tipos e funções consumidos por toda a UI):
  ```ts
  export type ItemM2 = { tipo: 'm2'; nome: string; comprimento: number; altura: number; qtdChapas: number; precoM2: number; ipiPercent: number }
  export type ItemChapa = { tipo: 'chapa'; nome: string; qtd: number; precoChapa: number; ipiPercent: number }
  export type Item = ItemM2 | ItemChapa
  export type Desconto = { tipo: 'percent' | 'valor'; valor: number }
  export type Orcamento = { itens: Item[]; fretePercent: number; seguroPercent: number; custosAdicionais: number; desconto: Desconto }
  export type ItemCalculado = { area: number; valor: number; valorComDesconto: number; ipi: number }
  export type Totais = { itens: ItemCalculado[]; produtos: number; descontoValor: number; produtosComDesconto: number; frete: number; seguro: number; custosAdicionais: number; ipi: number; total: number }
  export function areaItem(item: Item): number
  export function valorItem(item: Item): number
  export function calcularOrcamento(o: Orcamento): Totais
  ```

- [ ] **Step 1: Escrever os testes que falham**

```ts
// orcamento/tests/unit/calc.test.ts
import { describe, it, expect } from 'vitest'
import { areaItem, valorItem, calcularOrcamento, type Orcamento } from '@/lib/calc'

describe('areaItem / valorItem', () => {
  it('m²: área = comprimento × altura × qtdChapas e valor = área × preçoM2', () => {
    const item = { tipo: 'm2', nome: 'Granito', comprimento: 2, altura: 1, qtdChapas: 5, precoM2: 100, ipiPercent: 0 } as const
    expect(areaItem(item)).toBeCloseTo(10, 6)
    expect(valorItem(item)).toBeCloseTo(1000, 6)
  })

  it('chapa: área = 0 e valor = qtd × precoChapa', () => {
    const item = { tipo: 'chapa', nome: 'Mármore', qtd: 3, precoChapa: 500, ipiPercent: 0 } as const
    expect(areaItem(item)).toBe(0)
    expect(valorItem(item)).toBeCloseTo(1500, 6)
  })
})

describe('calcularOrcamento — exemplo de referência do spec (R$ 2.073,50)', () => {
  const orcamento: Orcamento = {
    itens: [
      { tipo: 'm2', nome: 'Item 1', comprimento: 10, altura: 1, qtdChapas: 1, precoM2: 100, ipiPercent: 5 },
      { tipo: 'm2', nome: 'Item 2', comprimento: 5, altura: 1, qtdChapas: 1, precoM2: 200, ipiPercent: 0 },
    ],
    fretePercent: 3,
    seguroPercent: 1,
    custosAdicionais: 50,
    desconto: { tipo: 'percent', valor: 5 },
  }
  const t = calcularOrcamento(orcamento)

  it('produtos = 2000', () => expect(t.produtos).toBeCloseTo(2000, 2))
  it('descontoValor = 100', () => expect(t.descontoValor).toBeCloseTo(100, 2))
  it('produtosComDesconto = 1900', () => expect(t.produtosComDesconto).toBeCloseTo(1900, 2))
  it('frete = 57', () => expect(t.frete).toBeCloseTo(57, 2))
  it('seguro = 19', () => expect(t.seguro).toBeCloseTo(19, 2))
  it('ipi = 47.5 (só item 1, já com desconto)', () => expect(t.ipi).toBeCloseTo(47.5, 2))
  it('total = 2073.5', () => expect(t.total).toBeCloseTo(2073.5, 2))
})

describe('calcularOrcamento — casos de borda', () => {
  it('desconto por valor fixo', () => {
    const t = calcularOrcamento({
      itens: [{ tipo: 'm2', nome: 'X', comprimento: 1, altura: 1, qtdChapas: 1, precoM2: 1000, ipiPercent: 0 }],
      fretePercent: 0, seguroPercent: 0, custosAdicionais: 0,
      desconto: { tipo: 'valor', valor: 200 },
    })
    expect(t.produtosComDesconto).toBeCloseTo(800, 2)
    expect(t.total).toBeCloseTo(800, 2)
  })

  it('produtos = 0 não quebra (fator = 1, total = custos adicionais)', () => {
    const t = calcularOrcamento({
      itens: [], fretePercent: 5, seguroPercent: 5, custosAdicionais: 30,
      desconto: { tipo: 'percent', valor: 10 },
    })
    expect(t.produtos).toBe(0)
    expect(t.total).toBeCloseTo(30, 2)
  })

  it('desconto não pode passar do valor dos produtos', () => {
    const t = calcularOrcamento({
      itens: [{ tipo: 'chapa', nome: 'Y', qtd: 1, precoChapa: 100, ipiPercent: 0 }],
      fretePercent: 0, seguroPercent: 0, custosAdicionais: 0,
      desconto: { tipo: 'valor', valor: 500 },
    })
    expect(t.descontoValor).toBeCloseTo(100, 2)
    expect(t.produtosComDesconto).toBeCloseTo(0, 2)
    expect(t.total).toBeCloseTo(0, 2)
  })
})
```

- [ ] **Step 2: Rodar e ver falhar (USUÁRIO roda)**

```bash
! cd orcamento && npm run test:unit
```
Expected: FAIL — `Cannot find module '@/lib/calc'` (arquivo ainda não existe).

- [ ] **Step 3: Implementar `orcamento/src/lib/calc.ts`**

```ts
export type ItemM2 = {
  tipo: 'm2'
  nome: string
  comprimento: number
  altura: number
  qtdChapas: number
  precoM2: number
  ipiPercent: number
}

export type ItemChapa = {
  tipo: 'chapa'
  nome: string
  qtd: number
  precoChapa: number
  ipiPercent: number
}

export type Item = ItemM2 | ItemChapa

export type Desconto = { tipo: 'percent' | 'valor'; valor: number }

export type Orcamento = {
  itens: Item[]
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
}

export type ItemCalculado = {
  area: number
  valor: number
  valorComDesconto: number
  ipi: number
}

export type Totais = {
  itens: ItemCalculado[]
  produtos: number
  descontoValor: number
  produtosComDesconto: number
  frete: number
  seguro: number
  custosAdicionais: number
  ipi: number
  total: number
}

export function areaItem(item: Item): number {
  return item.tipo === 'm2' ? item.comprimento * item.altura * item.qtdChapas : 0
}

export function valorItem(item: Item): number {
  return item.tipo === 'm2'
    ? item.comprimento * item.altura * item.qtdChapas * item.precoM2
    : item.qtd * item.precoChapa
}

export function calcularOrcamento(o: Orcamento): Totais {
  const produtos = o.itens.reduce((soma, item) => soma + valorItem(item), 0)

  const descontoBruto =
    o.desconto.tipo === 'percent'
      ? produtos * (o.desconto.valor / 100)
      : o.desconto.valor
  const descontoValor = Math.min(Math.max(descontoBruto, 0), produtos)

  const produtosComDesconto = produtos - descontoValor
  const fator = produtos > 0 ? produtosComDesconto / produtos : 1

  const itens: ItemCalculado[] = o.itens.map((item) => {
    const valor = valorItem(item)
    const valorComDesconto = valor * fator
    return {
      area: areaItem(item),
      valor,
      valorComDesconto,
      ipi: valorComDesconto * (item.ipiPercent / 100),
    }
  })

  const frete = produtosComDesconto * (o.fretePercent / 100)
  const seguro = produtosComDesconto * (o.seguroPercent / 100)
  const ipi = itens.reduce((soma, i) => soma + i.ipi, 0)
  const total =
    produtosComDesconto + frete + seguro + o.custosAdicionais + ipi

  return {
    itens,
    produtos,
    descontoValor,
    produtosComDesconto,
    frete,
    seguro,
    custosAdicionais: o.custosAdicionais,
    ipi,
    total,
  }
}
```

- [ ] **Step 4: Rodar e ver passar (USUÁRIO roda)**

```bash
! cd orcamento && npm run test:unit
```
Expected: PASS — todos os testes de `calc.test.ts` verdes.

- [ ] **Step 5: Commit**

```bash
git add orcamento/src/lib/calc.ts orcamento/tests/unit/calc.test.ts
git commit -m "feat(orcamento): motor de cálculo do orçamento com testes"
```

---

## Task 3: Formatação BRL (`format.ts`)

**Files:**
- Create: `orcamento/src/lib/format.ts`
- Test: `orcamento/tests/unit/format.test.ts`

**Interfaces:**
- Produces:
  ```ts
  export function formatBRL(valor: number): string   // 1234.5 -> "R$ 1.234,50"
  export function formatNumero(valor: number, casas?: number): string // 10 -> "10,00"
  export function parseNumero(texto: string): number  // "1.234,56" -> 1234.56 ; "" -> 0
  ```

- [ ] **Step 1: Escrever os testes que falham**

```ts
// orcamento/tests/unit/format.test.ts
import { describe, it, expect } from 'vitest'
import { formatBRL, formatNumero, parseNumero } from '@/lib/format'

describe('formatBRL', () => {
  it('formata em Real brasileiro', () => {
    expect(formatBRL(1234.5)).toBe('R$ 1.234,50')
    expect(formatBRL(0)).toBe('R$ 0,00')
  })
})

describe('formatNumero', () => {
  it('usa vírgula decimal', () => {
    expect(formatNumero(10)).toBe('10,00')
    expect(formatNumero(2.5, 2)).toBe('2,50')
  })
})

describe('parseNumero', () => {
  it('aceita formato brasileiro e vazio', () => {
    expect(parseNumero('1.234,56')).toBeCloseTo(1234.56, 2)
    expect(parseNumero('10,5')).toBeCloseTo(10.5, 2)
    expect(parseNumero('')).toBe(0)
    expect(parseNumero('abc')).toBe(0)
  })
})
```

> Nota: `Intl.NumberFormat` usa NBSP (U+00A0) entre "R$" e o numero; `semNbsp` normaliza para espaco comum, entao os testes comparam com espaco comum e o resultado fica deterministico.

- [ ] **Step 2: Rodar e ver falhar (USUÁRIO roda)**

```bash
! cd orcamento && npm run test:unit
```
Expected: FAIL — `Cannot find module '@/lib/format'`.

- [ ] **Step 3: Implementar `orcamento/src/lib/format.ts`**

```ts
const brl = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
})

// Intl usa NBSP (U+00A0) como separador; normalizamos para espaço comum
// para o resultado ser determinístico e não vazar NBSP para a UI/PDF.
function semNbsp(s: string): string {
  return s.replace(/\u00A0/g, ' ')
}

export function formatBRL(valor: number): string {
  return semNbsp(brl.format(Number.isFinite(valor) ? valor : 0))
}

export function formatNumero(valor: number, casas = 2): string {
  return semNbsp(
    new Intl.NumberFormat('pt-BR', {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }).format(Number.isFinite(valor) ? valor : 0),
  )
}

export function parseNumero(texto: string): number {
  if (!texto) return 0
  const limpo = texto
    .trim()
    .replace(/\./g, '')
    .replace(',', '.')
    .replace(/[^0-9.\-]/g, '')
  const n = parseFloat(limpo)
  return Number.isFinite(n) ? n : 0
}
```

- [ ] **Step 4: Rodar e ver passar (USUÁRIO roda)**

```bash
! cd orcamento && npm run test:unit
```
Expected: PASS — `calc.test.ts` e `format.test.ts` verdes.

- [ ] **Step 5: Commit**

```bash
git add orcamento/src/lib/format.ts orcamento/tests/unit/format.test.ts
git commit -m "feat(orcamento): helpers de formatação e parse em pt-BR"
```

---

## Task 4: Persistência da empresa (`useEmpresa` + `EmpresaConfig`)

**Files:**
- Create: `orcamento/src/hooks/useEmpresa.ts`
- Create: `orcamento/src/components/EmpresaConfig.tsx`

**Interfaces:**
- Consumes: nada.
- Produces:
  ```ts
  export type Empresa = { logoDataUrl: string; nome: string; cnpj: string; endereco: string; telefone: string; email: string }
  export const EMPRESA_VAZIA: Empresa
  export function useEmpresa(): { empresa: Empresa; setEmpresa: (e: Empresa) => void }
  // componente:
  export default function EmpresaConfig(props: { empresa: Empresa; onChange: (e: Empresa) => void }): JSX.Element
  ```

- [ ] **Step 1: Implementar `orcamento/src/hooks/useEmpresa.ts`**

```ts
'use client'

import { useEffect, useState } from 'react'

export type Empresa = {
  logoDataUrl: string
  nome: string
  cnpj: string
  endereco: string
  telefone: string
  email: string
}

export const EMPRESA_VAZIA: Empresa = {
  logoDataUrl: '',
  nome: '',
  cnpj: '',
  endereco: '',
  telefone: '',
  email: '',
}

const STORAGE_KEY = 'orcamento.empresa'

export function useEmpresa() {
  const [empresa, setEmpresaState] = useState<Empresa>(EMPRESA_VAZIA)

  useEffect(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY)
      if (salvo) setEmpresaState({ ...EMPRESA_VAZIA, ...JSON.parse(salvo) })
    } catch {
      // ignora localStorage indisponível / JSON inválido
    }
  }, [])

  function setEmpresa(e: Empresa) {
    setEmpresaState(e)
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(e))
    } catch {
      // ignora
    }
  }

  return { empresa, setEmpresa }
}
```

- [ ] **Step 2: Implementar `orcamento/src/components/EmpresaConfig.tsx`**

```tsx
'use client'

import type { Empresa } from '@/hooks/useEmpresa'

export default function EmpresaConfig({
  empresa,
  onChange,
}: {
  empresa: Empresa
  onChange: (e: Empresa) => void
}) {
  function set<K extends keyof Empresa>(campo: K, valor: Empresa[K]) {
    onChange({ ...empresa, [campo]: valor })
  }

  function onLogo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => set('logoDataUrl', String(reader.result))
    reader.readAsDataURL(file)
  }

  const input = 'border rounded px-2 py-1 w-full'

  return (
    <details className="no-print border rounded p-4">
      <summary className="font-semibold cursor-pointer">Configurações da empresa</summary>
      <div className="grid gap-3 mt-3 sm:grid-cols-2">
        <label className="grid gap-1">Nome
          <input className={input} value={empresa.nome} onChange={(e) => set('nome', e.target.value)} />
        </label>
        <label className="grid gap-1">CNPJ
          <input className={input} value={empresa.cnpj} onChange={(e) => set('cnpj', e.target.value)} />
        </label>
        <label className="grid gap-1">Endereço
          <input className={input} value={empresa.endereco} onChange={(e) => set('endereco', e.target.value)} />
        </label>
        <label className="grid gap-1">Telefone
          <input className={input} value={empresa.telefone} onChange={(e) => set('telefone', e.target.value)} />
        </label>
        <label className="grid gap-1">E-mail
          <input className={input} value={empresa.email} onChange={(e) => set('email', e.target.value)} />
        </label>
        <label className="grid gap-1">Logo
          <input type="file" accept="image/*" onChange={onLogo} />
        </label>
      </div>
      {empresa.logoDataUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={empresa.logoDataUrl} alt="Logo" className="mt-3 h-16 object-contain" />
      )}
    </details>
  )
}
```

- [ ] **Step 3: Verificar tipos (USUÁRIO roda)**

```bash
! cd orcamento && npx tsc --noEmit
```
Expected: sem erros de tipo.

- [ ] **Step 4: Commit**

```bash
git add orcamento/src/hooks/useEmpresa.ts orcamento/src/components/EmpresaConfig.tsx
git commit -m "feat(orcamento): configuração da empresa com persistência no localStorage"
```

---

## Task 5: Editor do orçamento (estado + subformulários + totais ao vivo)

**Files:**
- Create: `orcamento/src/components/ClienteForm.tsx`
- Create: `orcamento/src/components/ItensTable.tsx`
- Create: `orcamento/src/components/AcrescimosForm.tsx`
- Create: `orcamento/src/components/RodapeForm.tsx`
- Create: `orcamento/src/components/ResumoTotais.tsx`
- Create: `orcamento/src/components/OrcamentoEditor.tsx`
- Modify: `orcamento/src/app/page.tsx`

**Interfaces:**
- Consumes: `calcularOrcamento`, tipos `Item`, `Desconto` (Task 2); `formatBRL`, `parseNumero` (Task 3); `useEmpresa`, `EmpresaConfig` (Task 4).
- Produces (tipos de estado da UI, usados também na Task 6):
  ```ts
  export type Cliente = { nome: string; documento: string; contato: string }
  export type Rodape = { validadeDias: string; condicaoPagamento: string; prazoEntrega: string; observacoes: string }
  export type EstadoOrcamento = {
    numero: string
    data: string           // ISO yyyy-mm-dd
    cliente: Cliente
    itens: Item[]
    fretePercent: number
    seguroPercent: number
    custosAdicionais: number
    desconto: Desconto
    rodape: Rodape
  }
  // OrcamentoEditor não recebe props (default export).
  ```

- [ ] **Step 1: Criar `orcamento/src/components/ClienteForm.tsx`**

```tsx
'use client'

export type Cliente = { nome: string; documento: string; contato: string }

export default function ClienteForm({
  cliente,
  onChange,
}: {
  cliente: Cliente
  onChange: (c: Cliente) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-3">
      <legend className="font-semibold px-1">Cliente</legend>
      <label className="grid gap-1">Nome
        <input className={input} value={cliente.nome} onChange={(e) => onChange({ ...cliente, nome: e.target.value })} />
      </label>
      <label className="grid gap-1">CNPJ/CPF
        <input className={input} value={cliente.documento} onChange={(e) => onChange({ ...cliente, documento: e.target.value })} />
      </label>
      <label className="grid gap-1">Contato
        <input className={input} value={cliente.contato} onChange={(e) => onChange({ ...cliente, contato: e.target.value })} />
      </label>
    </fieldset>
  )
}
```

- [ ] **Step 2: Criar `orcamento/src/components/ItensTable.tsx`**

```tsx
'use client'

import type { Item } from '@/lib/calc'
import { areaItem, valorItem } from '@/lib/calc'
import { formatBRL, formatNumero, parseNumero } from '@/lib/format'

export const ITEM_M2_NOVO: Item = {
  tipo: 'm2', nome: '', comprimento: 0, altura: 0, qtdChapas: 1, precoM2: 0, ipiPercent: 0,
}
export const ITEM_CHAPA_NOVO: Item = {
  tipo: 'chapa', nome: '', qtd: 1, precoChapa: 0, ipiPercent: 0,
}

export default function ItensTable({
  itens,
  onChange,
}: {
  itens: Item[]
  onChange: (itens: Item[]) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'

  function atualizar(idx: number, patch: Partial<Item>) {
    onChange(itens.map((it, i) => (i === idx ? ({ ...it, ...patch } as Item) : it)))
  }
  function trocarTipo(idx: number, tipo: Item['tipo']) {
    const base = tipo === 'm2' ? ITEM_M2_NOVO : ITEM_CHAPA_NOVO
    onChange(itens.map((it, i) => (i === idx ? { ...base, nome: it.nome, ipiPercent: it.ipiPercent } : it)))
  }
  function remover(idx: number) {
    onChange(itens.filter((_, i) => i !== idx))
  }

  return (
    <div className="no-print border rounded p-4">
      <div className="flex items-center justify-between mb-3">
        <h2 className="font-semibold">Itens</h2>
        <div className="flex gap-2">
          <button type="button" className="border rounded px-3 py-1" onClick={() => onChange([...itens, { ...ITEM_M2_NOVO }])}>
            + Item por m²
          </button>
          <button type="button" className="border rounded px-3 py-1" onClick={() => onChange([...itens, { ...ITEM_CHAPA_NOVO }])}>
            + Chapa inteira
          </button>
        </div>
      </div>

      <div className="grid gap-4">
        {itens.map((item, idx) => (
          <div key={idx} className="border rounded p-3 grid gap-2">
            <div className="flex items-center gap-2">
              <select
                className="border rounded px-2 py-1"
                value={item.tipo}
                onChange={(e) => trocarTipo(idx, e.target.value as Item['tipo'])}
              >
                <option value="m2">Por m²</option>
                <option value="chapa">Chapa inteira</option>
              </select>
              <input
                className={input}
                placeholder="Nome do material"
                value={item.nome}
                onChange={(e) => atualizar(idx, { nome: e.target.value })}
              />
              <button type="button" className="border rounded px-3 py-1" onClick={() => remover(idx)}>
                Remover
              </button>
            </div>

            {item.tipo === 'm2' ? (
              <div className="grid gap-2 sm:grid-cols-5">
                <label className="grid gap-1 text-sm">Comprimento (m)
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.comprimento)}
                    onChange={(e) => atualizar(idx, { comprimento: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Altura (m)
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.altura)}
                    onChange={(e) => atualizar(idx, { altura: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Qtd. chapas
                  <input className={input} inputMode="numeric" defaultValue={String(item.qtdChapas)}
                    onChange={(e) => atualizar(idx, { qtdChapas: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Preço do m²
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.precoM2)}
                    onChange={(e) => atualizar(idx, { precoM2: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">IPI %
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.ipiPercent)}
                    onChange={(e) => atualizar(idx, { ipiPercent: parseNumero(e.target.value) })} />
                </label>
              </div>
            ) : (
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="grid gap-1 text-sm">Qtd.
                  <input className={input} inputMode="numeric" defaultValue={String(item.qtd)}
                    onChange={(e) => atualizar(idx, { qtd: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">Preço por chapa
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.precoChapa)}
                    onChange={(e) => atualizar(idx, { precoChapa: parseNumero(e.target.value) })} />
                </label>
                <label className="grid gap-1 text-sm">IPI %
                  <input className={input} inputMode="decimal" defaultValue={formatNumero(item.ipiPercent)}
                    onChange={(e) => atualizar(idx, { ipiPercent: parseNumero(e.target.value) })} />
                </label>
              </div>
            )}

            <p className="text-sm text-right text-gray-600">
              {item.tipo === 'm2' && <>Área: {formatNumero(areaItem(item))} m² · </>}
              Valor: {formatBRL(valorItem(item))}
            </p>
          </div>
        ))}
        {itens.length === 0 && <p className="text-sm text-gray-500">Nenhum item ainda. Adicione um acima.</p>}
      </div>
    </div>
  )
}
```

> Nota: os inputs numéricos usam `defaultValue` (não controlado) para permitir digitação livre em pt-BR; o estado numérico é atualizado no `onChange` via `parseNumero`.

- [ ] **Step 3: Criar `orcamento/src/components/AcrescimosForm.tsx`**

```tsx
'use client'

import type { Desconto } from '@/lib/calc'
import { formatNumero, parseNumero } from '@/lib/format'

export type Acrescimos = {
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
}

export default function AcrescimosForm({
  valor,
  onChange,
}: {
  valor: Acrescimos
  onChange: (a: Acrescimos) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-4">
      <legend className="font-semibold px-1">Acréscimos e desconto</legend>
      <label className="grid gap-1 text-sm">Frete %
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.fretePercent)}
          onChange={(e) => onChange({ ...valor, fretePercent: parseNumero(e.target.value) })} />
      </label>
      <label className="grid gap-1 text-sm">Seguro %
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.seguroPercent)}
          onChange={(e) => onChange({ ...valor, seguroPercent: parseNumero(e.target.value) })} />
      </label>
      <label className="grid gap-1 text-sm">Custos adicionais (R$)
        <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.custosAdicionais)}
          onChange={(e) => onChange({ ...valor, custosAdicionais: parseNumero(e.target.value) })} />
      </label>
      <div className="grid gap-1 text-sm">
        <span>Desconto</span>
        <div className="flex gap-1">
          <select className="border rounded px-2 py-1"
            value={valor.desconto.tipo}
            onChange={(e) => onChange({ ...valor, desconto: { ...valor.desconto, tipo: e.target.value as Desconto['tipo'] } })}>
            <option value="percent">%</option>
            <option value="valor">R$</option>
          </select>
          <input className={input} inputMode="decimal" defaultValue={formatNumero(valor.desconto.valor)}
            onChange={(e) => onChange({ ...valor, desconto: { ...valor.desconto, valor: parseNumero(e.target.value) } })} />
        </div>
      </div>
    </fieldset>
  )
}
```

- [ ] **Step 4: Criar `orcamento/src/components/RodapeForm.tsx`**

```tsx
'use client'

export type Rodape = {
  validadeDias: string
  condicaoPagamento: string
  prazoEntrega: string
  observacoes: string
}

export default function RodapeForm({
  rodape,
  onChange,
}: {
  rodape: Rodape
  onChange: (r: Rodape) => void
}) {
  const input = 'border rounded px-2 py-1 w-full'
  return (
    <fieldset className="no-print border rounded p-4 grid gap-3 sm:grid-cols-2">
      <legend className="font-semibold px-1">Condições</legend>
      <label className="grid gap-1 text-sm">Validade (dias)
        <input className={input} inputMode="numeric" value={rodape.validadeDias}
          onChange={(e) => onChange({ ...rodape, validadeDias: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">Condição de pagamento
        <input className={input} value={rodape.condicaoPagamento}
          onChange={(e) => onChange({ ...rodape, condicaoPagamento: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm">Prazo de entrega
        <input className={input} value={rodape.prazoEntrega}
          onChange={(e) => onChange({ ...rodape, prazoEntrega: e.target.value })} />
      </label>
      <label className="grid gap-1 text-sm sm:col-span-2">Observações
        <textarea className={input} rows={3} value={rodape.observacoes}
          onChange={(e) => onChange({ ...rodape, observacoes: e.target.value })} />
      </label>
    </fieldset>
  )
}
```

- [ ] **Step 5: Criar `orcamento/src/components/ResumoTotais.tsx`**

```tsx
'use client'

import type { Totais } from '@/lib/calc'
import { formatBRL } from '@/lib/format'

export default function ResumoTotais({ totais }: { totais: Totais }) {
  const linha = 'flex justify-between py-1'
  return (
    <div className="no-print border rounded p-4 sm:sticky sm:top-4 h-fit">
      <h2 className="font-semibold mb-2">Resumo</h2>
      <div className={linha}><span>Produtos</span><span>{formatBRL(totais.produtos)}</span></div>
      <div className={linha}><span>Desconto</span><span>- {formatBRL(totais.descontoValor)}</span></div>
      <div className={linha}><span>Frete</span><span>{formatBRL(totais.frete)}</span></div>
      <div className={linha}><span>Seguro</span><span>{formatBRL(totais.seguro)}</span></div>
      <div className={linha}><span>Custos adicionais</span><span>{formatBRL(totais.custosAdicionais)}</span></div>
      <div className={linha}><span>IPI</span><span>{formatBRL(totais.ipi)}</span></div>
      <div className="flex justify-between py-2 mt-2 border-t font-bold text-lg">
        <span>Total</span><span data-testid="total">{formatBRL(totais.total)}</span>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Criar `orcamento/src/components/OrcamentoEditor.tsx`**

```tsx
'use client'

import { useMemo, useState } from 'react'
import type { Desconto, Item } from '@/lib/calc'
import { calcularOrcamento } from '@/lib/calc'
import { useEmpresa } from '@/hooks/useEmpresa'
import EmpresaConfig from '@/components/EmpresaConfig'
import ClienteForm, { type Cliente } from '@/components/ClienteForm'
import ItensTable from '@/components/ItensTable'
import AcrescimosForm from '@/components/AcrescimosForm'
import RodapeForm, { type Rodape } from '@/components/RodapeForm'
import ResumoTotais from '@/components/ResumoTotais'

export type EstadoOrcamento = {
  numero: string
  data: string
  cliente: Cliente
  itens: Item[]
  fretePercent: number
  seguroPercent: number
  custosAdicionais: number
  desconto: Desconto
  rodape: Rodape
}

const ESTADO_INICIAL: EstadoOrcamento = {
  numero: '',
  data: new Date().toISOString().slice(0, 10),
  cliente: { nome: '', documento: '', contato: '' },
  itens: [],
  fretePercent: 0,
  seguroPercent: 0,
  custosAdicionais: 0,
  desconto: { tipo: 'percent', valor: 0 },
  rodape: { validadeDias: '15', condicaoPagamento: '', prazoEntrega: '', observacoes: '' },
}

export default function OrcamentoEditor() {
  const { empresa, setEmpresa } = useEmpresa()
  const [o, setO] = useState<EstadoOrcamento>(ESTADO_INICIAL)

  const totais = useMemo(
    () =>
      calcularOrcamento({
        itens: o.itens,
        fretePercent: o.fretePercent,
        seguroPercent: o.seguroPercent,
        custosAdicionais: o.custosAdicionais,
        desconto: o.desconto,
      }),
    [o],
  )

  const input = 'border rounded px-2 py-1'

  return (
    <main className="max-w-5xl mx-auto p-4 grid gap-4 sm:grid-cols-[1fr_20rem]">
      <div className="grid gap-4">
        <header className="no-print flex flex-wrap items-end gap-4">
          <h1 className="text-2xl font-bold mr-auto">Novo orçamento</h1>
          <label className="grid gap-1 text-sm">Número
            <input className={input} value={o.numero} onChange={(e) => setO({ ...o, numero: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">Data
            <input type="date" className={input} value={o.data} onChange={(e) => setO({ ...o, data: e.target.value })} />
          </label>
        </header>

        <EmpresaConfig empresa={empresa} onChange={setEmpresa} />
        <ClienteForm cliente={o.cliente} onChange={(cliente) => setO({ ...o, cliente })} />
        <ItensTable itens={o.itens} onChange={(itens) => setO({ ...o, itens })} />
        <AcrescimosForm
          valor={{
            fretePercent: o.fretePercent,
            seguroPercent: o.seguroPercent,
            custosAdicionais: o.custosAdicionais,
            desconto: o.desconto,
          }}
          onChange={(a) => setO({ ...o, ...a })}
        />
        <RodapeForm rodape={o.rodape} onChange={(rodape) => setO({ ...o, rodape })} />
      </div>

      <ResumoTotais totais={totais} />
    </main>
  )
}
```

- [ ] **Step 7: Atualizar `orcamento/src/app/page.tsx`**

```tsx
import OrcamentoEditor from '@/components/OrcamentoEditor'

export default function Page() {
  return <OrcamentoEditor />
}
```

- [ ] **Step 8: Verificar tipos e subir o app (USUÁRIO roda)**

```bash
! cd orcamento && npx tsc --noEmit
! cd orcamento && npm run dev
```
Expected: sem erros de tipo; em `http://localhost:3000` dá para adicionar itens (m² e chapa) e o **Total** no resumo muda ao digitar. Encerrar com Ctrl+C.

- [ ] **Step 9: Commit**

```bash
git add orcamento/src/components orcamento/src/app/page.tsx
git commit -m "feat(orcamento): editor com itens, acréscimos, condições e totais ao vivo"
```

---

## Task 6: Documento de impressão + Gerar PDF

**Files:**
- Create: `orcamento/src/components/OrcamentoDocumento.tsx`
- Modify: `orcamento/src/components/OrcamentoEditor.tsx` (renderizar o documento + botões)

**Interfaces:**
- Consumes: `EstadoOrcamento` (Task 5), `Empresa` (Task 4), `Totais` (Task 2), `formatBRL`/`formatNumero` (Task 3).
- Produces:
  ```ts
  export default function OrcamentoDocumento(props: {
    empresa: Empresa
    orcamento: EstadoOrcamento
    totais: Totais
  }): JSX.Element   // visível só na impressão (classe print-only)
  ```

- [ ] **Step 1: Criar `orcamento/src/components/OrcamentoDocumento.tsx`**

```tsx
import type { Empresa } from '@/hooks/useEmpresa'
import type { EstadoOrcamento } from '@/components/OrcamentoEditor'
import type { Totais } from '@/lib/calc'
import { formatBRL, formatNumero } from '@/lib/format'

export default function OrcamentoDocumento({
  empresa,
  orcamento,
  totais,
}: {
  empresa: Empresa
  orcamento: EstadoOrcamento
  totais: Totais
}) {
  const dataBR = orcamento.data
    ? new Date(orcamento.data + 'T00:00:00').toLocaleDateString('pt-BR')
    : ''

  return (
    <div className="print-only text-sm text-black">
      <header className="flex items-start justify-between border-b pb-3 mb-4">
        <div className="flex items-center gap-3">
          {empresa.logoDataUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={empresa.logoDataUrl} alt="Logo" className="h-16 object-contain" />
          )}
          <div>
            <p className="font-bold text-base">{empresa.nome}</p>
            {empresa.cnpj && <p>CNPJ: {empresa.cnpj}</p>}
            {empresa.endereco && <p>{empresa.endereco}</p>}
            <p>{[empresa.telefone, empresa.email].filter(Boolean).join(' · ')}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="font-bold">Orçamento {orcamento.numero}</p>
          <p>{dataBR}</p>
        </div>
      </header>

      <section className="mb-4">
        <p className="font-semibold">Cliente</p>
        <p>{orcamento.cliente.nome}</p>
        <p>{[orcamento.cliente.documento, orcamento.cliente.contato].filter(Boolean).join(' · ')}</p>
      </section>

      <table className="w-full border-collapse mb-4">
        <thead>
          <tr className="border-b text-left">
            <th className="py-1">Item</th>
            <th className="py-1 text-right">Qtd/Medidas</th>
            <th className="py-1 text-right">Valor</th>
          </tr>
        </thead>
        <tbody>
          {orcamento.itens.map((item, i) => (
            <tr key={i} className="border-b align-top">
              <td className="py-1">{item.nome || '—'}</td>
              <td className="py-1 text-right">
                {item.tipo === 'm2'
                  ? `${formatNumero(item.comprimento)}×${formatNumero(item.altura)} m · ${item.qtdChapas} ch · ${formatNumero(totais.itens[i]?.area ?? 0)} m²`
                  : `${item.qtd} chapa(s)`}
              </td>
              <td className="py-1 text-right">{formatBRL(totais.itens[i]?.valor ?? 0)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="ml-auto w-64">
        <Linha rotulo="Produtos" valor={formatBRL(totais.produtos)} />
        <Linha rotulo="Desconto" valor={`- ${formatBRL(totais.descontoValor)}`} />
        <Linha rotulo="Frete" valor={formatBRL(totais.frete)} />
        <Linha rotulo="Seguro" valor={formatBRL(totais.seguro)} />
        <Linha rotulo="Custos adicionais" valor={formatBRL(totais.custosAdicionais)} />
        <Linha rotulo="IPI" valor={formatBRL(totais.ipi)} />
        <div className="flex justify-between border-t font-bold py-1">
          <span>Total</span><span>{formatBRL(totais.total)}</span>
        </div>
      </div>

      <footer className="mt-6 border-t pt-3">
        {orcamento.rodape.validadeDias && <p>Validade: {orcamento.rodape.validadeDias} dias</p>}
        {orcamento.rodape.condicaoPagamento && <p>Pagamento: {orcamento.rodape.condicaoPagamento}</p>}
        {orcamento.rodape.prazoEntrega && <p>Prazo de entrega: {orcamento.rodape.prazoEntrega}</p>}
        {orcamento.rodape.observacoes && <p className="mt-2 whitespace-pre-wrap">{orcamento.rodape.observacoes}</p>}
      </footer>
    </div>
  )
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <div className="flex justify-between py-0.5">
      <span>{rotulo}</span><span>{valor}</span>
    </div>
  )
}
```

- [ ] **Step 2: Ligar o documento e os botões no `OrcamentoEditor.tsx`**

Adicionar o import no topo de `orcamento/src/components/OrcamentoEditor.tsx`:
```tsx
import OrcamentoDocumento from '@/components/OrcamentoDocumento'
```

Trocar o cabeçalho para incluir os botões **Gerar PDF** e **Limpar** (substituir o `<header>...</header>` existente por este):
```tsx
        <header className="no-print flex flex-wrap items-end gap-4">
          <h1 className="text-2xl font-bold mr-auto">Novo orçamento</h1>
          <label className="grid gap-1 text-sm">Número
            <input className={input} value={o.numero} onChange={(e) => setO({ ...o, numero: e.target.value })} />
          </label>
          <label className="grid gap-1 text-sm">Data
            <input type="date" className={input} value={o.data} onChange={(e) => setO({ ...o, data: e.target.value })} />
          </label>
          <button type="button" className="border rounded px-4 py-2 bg-black text-white" onClick={() => window.print()}>
            Gerar PDF
          </button>
          <button type="button" className="border rounded px-4 py-2" onClick={() => setO(ESTADO_INICIAL)}>
            Limpar
          </button>
        </header>
```

Adicionar o documento de impressão logo antes do fechamento `</main>` (depois de `<ResumoTotais .../>`):
```tsx
      <OrcamentoDocumento empresa={empresa} orcamento={o} totais={totais} />
```

> Nota: `OrcamentoDocumento` tem a classe `print-only` (escondido na tela, visível só na impressão). O `@media print` da Task 1 esconde tudo com `.no-print` e mostra o `.print-only`, então o PDF sai só com o documento.

- [ ] **Step 3: Verificar tipos e testar impressão (USUÁRIO roda)**

```bash
! cd orcamento && npx tsc --noEmit
! cd orcamento && npm run dev
```
Expected: sem erros de tipo. Preencher um orçamento, clicar **Gerar PDF** → abre o diálogo de impressão do navegador mostrando **apenas** o documento formatado (cabeçalho da empresa, cliente, tabela, totais, rodapé). "Salvar como PDF" gera o arquivo. Encerrar com Ctrl+C.

- [ ] **Step 4: Commit**

```bash
git add orcamento/src/components/OrcamentoDocumento.tsx orcamento/src/components/OrcamentoEditor.tsx
git commit -m "feat(orcamento): documento de impressão e geração de PDF via navegador"
```

---

## Task 7: Teste de componente do editor (total ao vivo)

**Files:**
- Create: `orcamento/tests/unit/editor.test.tsx`

**Interfaces:**
- Consumes: `OrcamentoEditor` (Task 5/6).

- [ ] **Step 1: Escrever o teste que falha**

```tsx
// @vitest-environment jsdom
import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, cleanup, fireEvent } from '@testing-library/react'
import OrcamentoEditor from '@/components/OrcamentoEditor'

afterEach(cleanup)

describe('OrcamentoEditor', () => {
  it('começa com total zerado', () => {
    render(<OrcamentoEditor />)
    expect(screen.getByTestId('total')).toHaveTextContent('R$')
    expect(screen.getByTestId('total')).toHaveTextContent('0,00')
  })

  it('ao adicionar um item por m² e preencher, o total reflete o valor', () => {
    render(<OrcamentoEditor />)
    fireEvent.click(screen.getByText('+ Item por m²'))

    const comprimento = screen.getByLabelText('Comprimento (m)') as HTMLInputElement
    const altura = screen.getByLabelText('Altura (m)') as HTMLInputElement
    const preco = screen.getByLabelText('Preço do m²') as HTMLInputElement

    fireEvent.change(comprimento, { target: { value: '2' } })
    fireEvent.change(altura, { target: { value: '1' } })
    fireEvent.change(preco, { target: { value: '100' } })

    // 2 × 1 × 1 chapa × 100 = 200
    expect(screen.getByTestId('total')).toHaveTextContent('200,00')
  })
})
```

> Nota: o matcher `toHaveTextContent` vem de `@testing-library/jest-dom`. Registrar o matcher via setup (próximo passo).

- [ ] **Step 2: Criar setup do jest-dom e registrar no vitest**

Adicionar `@testing-library/jest-dom` às devDependencies de `orcamento/package.json` (na lista existente):
```json
    "@testing-library/jest-dom": "^6.6.3",
```

Criar `orcamento/tests/setup.ts`:
```ts
import '@testing-library/jest-dom/vitest'
```

Atualizar `orcamento/vitest.config.ts` para carregar o setup (adicionar a chave `setupFiles`):
```ts
  test: {
    environment: 'node',
    setupFiles: ['./tests/setup.ts'],
    include: ['tests/unit/**/*.test.{ts,tsx}'],
  },
```

- [ ] **Step 3: Instalar a nova dep e rodar o teste (USUÁRIO roda)**

```bash
! cd orcamento && npm install
! cd orcamento && npm run test:unit
```
Expected: PASS — `calc.test.ts`, `format.test.ts` e `editor.test.tsx` todos verdes (o arquivo `editor.test.tsx` roda em jsdom pelo docblock).

- [ ] **Step 4: Commit**

```bash
git add orcamento/tests/unit/editor.test.tsx orcamento/tests/setup.ts orcamento/vitest.config.ts orcamento/package.json orcamento/package-lock.json
git commit -m "test(orcamento): teste de componente do editor com total ao vivo"
```

---

## Self-Review (do autor do plano)

**Spec coverage:**
- Venda por m² e por chapa inteira → Task 2 (`calc.ts`) + Task 5 (`ItensTable`). ✅
- IPI por item; frete/seguro no total; custos adicionais; desconto % ou R$ → Task 2 + Task 5 (`AcrescimosForm`). ✅
- Ordem de cálculo "Opção 1" (R$ 2.073,50) → Task 2 com teste de referência. ✅
- Número manual + data → Task 5 (`OrcamentoEditor`). ✅
- Cliente, itens, resumo ao vivo, rodapé (validade/pagamento/entrega/observações) → Tasks 5. ✅
- Configurações da empresa no localStorage (logo/CNPJ/etc.) → Task 4. ✅
- PDF no navegador com cabeçalho, cliente, tabela, totais, rodapé → Task 6. ✅
- App isolado, sem login/banco, pt-BR → Task 1 + Global Constraints. ✅
- Testes do motor de cálculo + teste da página → Task 2, 3, 7. ✅

**Placeholder scan:** sem TBD/TODO; todo passo com código tem código completo. ✅

**Type consistency:** `Item`/`Desconto`/`Totais`/`EstadoOrcamento`/`Empresa` usados de forma consistente entre tasks; `data-testid="total"` definido na Task 5 e consumido na Task 7. ✅
