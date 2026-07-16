import { defineConfig } from '@playwright/test'

// Sem E2E_BASE_URL a suíte roda contra um build local (comportamento padrão).
// Com E2E_BASE_URL (ex: a URL da Vercel) ela testa um deploy já publicado, e
// aí não faz sentido subir servidor local nenhum.
const externalBaseURL = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: externalBaseURL ?? 'http://localhost:3000',
  },
  // `next dev` (Turbopack e webpack) tem um bug no Next.js 16.2.10 onde
  // middleware.ts nunca é executado em modo dev - confirmado empiricamente
  // (um middleware mínimo que só seta um header não roda em `next dev`, mas
  // roda normalmente em `next build && next start`). Sem isso, toda a
  // suíte e2e passaria mesmo com o middleware quebrado, já que ele nunca
  // seria exercitado de verdade. Rodar contra um build de produção também
  // testa o comportamento real que vai para produção.
  ...(externalBaseURL
    ? {}
    : {
        webServer: {
          command: 'npm run build && npm run start',
          url: 'http://localhost:3000',
          reuseExistingServer: true,
          timeout: 180_000,
        },
      }),
})
