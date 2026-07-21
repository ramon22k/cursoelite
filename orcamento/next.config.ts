import type { NextConfig } from "next";
import path from "path";

// Este app vive na subpasta `orcamento/` de um repo que também tem outro app
// Next.js (crm-app) na raiz, com seu próprio `package-lock.json` e um
// `middleware.ts` que importa `@/lib/supabase/*`. Sem fixar a raiz, o Next
// infere o repo pai como workspace e tenta compilar aquele middleware,
// quebrando o build (inclusive na Vercel). Por isso `turbopack.root` fica
// sempre apontado para esta pasta.
//
// NÃO defina `outputFileTracingRoot` aqui: na Vercel isso conflita com o
// diretório de saída e causa `ENOENT .next/package.json`. Deixe a Vercel
// gerenciar o tracing — o aviso de "must have the same value" é inofensivo e
// o build segue normalmente (a resolução de módulos usa `turbopack.root`).
const nextConfig: NextConfig = {
  turbopack: { root: path.resolve(__dirname) },
};

export default nextConfig;
