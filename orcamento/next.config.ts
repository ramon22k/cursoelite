import type { NextConfig } from "next";
import path from "path";

// Este app vive na subpasta `orcamento/` de um repo que também tem outro app
// Next.js (crm-app) na raiz. Localmente, isso confunde a detecção de raiz do
// Next (múltiplos lockfiles), então fixamos a raiz nesta pasta — e casamos
// `outputFileTracingRoot` com `turbopack.root` (o Next exige o mesmo valor
// quando ambos estão definidos).
//
// Na Vercel o Root Directory já é `orcamento/` e a própria Vercel injeta um
// `outputFileTracingRoot`; fixar `turbopack.root` aqui geraria conflito
// ("must have the same value"). Por isso, na Vercel deixamos a config vazia.
const nextConfig: NextConfig = process.env.VERCEL
  ? {}
  : {
      turbopack: { root: path.resolve(__dirname) },
      outputFileTracingRoot: path.resolve(__dirname),
    };

export default nextConfig;
