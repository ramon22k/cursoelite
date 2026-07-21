import type { NextConfig } from "next";
import path from "path";

// Este app vive na subpasta `orcamento/` de um repo que também tem outro app
// Next.js (crm-app) na raiz, com seu próprio `package-lock.json` e um
// `middleware.ts` que importa `@/lib/supabase/*`. Sem fixar a raiz, o Next
// infere o repo pai como workspace e tenta compilar aquele middleware,
// quebrando o build (inclusive na Vercel). Por isso `turbopack.root` fica
// SEMPRE apontado para esta pasta.
//
// `outputFileTracingRoot` recebe o mesmo valor: o Next exige que os dois
// sejam iguais quando ambos estão definidos. (Na Vercel, se ela injetar o
// próprio `outputFileTracingRoot`, surge apenas um aviso inofensivo — o build
// segue normalmente porque a resolução de módulos usa `turbopack.root`.)
const appRoot = path.resolve(__dirname);

const nextConfig: NextConfig = {
  turbopack: { root: appRoot },
  outputFileTracingRoot: appRoot,
};

export default nextConfig;
