// Produtos e ferramentas acompanhados no setor "Web Design Control" do painel.
// Para incluir, tirar ou corrigir algo, edite as listas abaixo.

export type Platform = {
  name: string;
  description: string;
  /** Endereço público do produto. */
  url: string;
  /** Endereço usado para ver se está no ar (pode ser uma rota de saúde da API). */
  checkUrl: string;
  /** Repositório no GitHub, no formato dono/nome. Precisa ser público nesta fase. */
  repo: string;
  /** Onde roda e o que usa. */
  stack: string[];
  accent: string;
};

export const PLATFORMS: Platform[] = [
  {
    name: "TendiDesk",
    description: "Atendimento e gestão para empresas.",
    url: "https://tendidesk.com.br",
    checkUrl: "https://tendidesk.com.br",
    repo: "JohnflavioO/tendi",
    stack: ["Vercel", "Supabase"],
    accent: "#38BDF8",
  },
  {
    name: "ShopConect",
    description: "Loja virtual de óculos exclusivos.",
    url: "https://bewe-store.vercel.app",
    checkUrl: "https://bewe-store.vercel.app",
    repo: "JohnflavioO/shop-conect",
    stack: ["Vercel", "Supabase"],
    accent: "#F472B6",
  },
  {
    name: "On Connect",
    description: "API de conexão com o WhatsApp, com webhooks.",
    url: "https://onconnect.tendidesk.com.br",
    // A rota /health/live bloqueia consultas de outros sites (cabeçalho de segurança),
    // então checamos o endereço principal: se responde, o servidor está no ar.
    checkUrl: "https://onconnect.tendidesk.com.br/",
    repo: "JohnflavioO/on-connect",
    stack: ["VPS Hostinger", "Docker", "Supabase"],
    accent: "#34D399",
  },
];

export type AiTool = {
  name: string;
  plan: "Grátis" | "Pago";
  /** Valor por mês, em reais. Deixe null enquanto não souber. */
  monthlyCost: number | null;
  use?: string;
};

export const AI_TOOLS: AiTool[] = [
  { name: "Muse", plan: "Grátis", monthlyCost: null },
  { name: "Claude", plan: "Pago", monthlyCost: 110 },
  { name: "ChatGPT", plan: "Pago", monthlyCost: 39.99 },
];
