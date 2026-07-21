import type { NextConfig } from "next";

// Este app vive na subpasta `orcamento/` de um repo que também tem outro app
// Next.js (crm-app) na raiz — com `package-lock.json` e um `middleware.ts` que
// importa `@/lib/supabase/*`. Sem fixar a raiz, o Next infere o repo pai como
// workspace e tenta compilar aquele middleware, quebrando o build.
//
// Usamos `process.cwd()` (o diretório onde `next build` de fato roda = esta
// pasta, tanto localmente quanto na Vercel com Root Directory = orcamento).
// É mais confiável que `__dirname`, que num config compilado pode resolver
// para outro caminho na Vercel e deixar de isolar o app pai.
//
// Não definimos `outputFileTracingRoot`: na Vercel ele conflita com o
// diretório de saída e causa `ENOENT .next/package.json`.
const nextConfig: NextConfig = {
  turbopack: { root: process.cwd() },
};

export default nextConfig;
