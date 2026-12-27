// Produtos e ferramentas acompanhados no setor "Web Design Control" do painel.
// Para incluir, tirar ou corrigir algo, edite as listas abaixo.

export type Platform = {
  name: string;
  description: string;
  /** Endereço público do produto. */
  url: string;
  /** Endereço testado pelo monitor. Mudou aqui, mude também em aws/monitor/lambda_function.py. */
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
    description: "Lojas online por assinatura.",
    url: "https://shopconect.com.br",
    checkUrl: "https://shopconect.com.br",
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

// ── Sites de clientes ─────────────────────────────────────────────────────

export type ClientSite = {
  name: string;
  segment: string;
  /** Endereço público. null enquanto não houver. */
  url: string | null;
  /** Repositório no GitHub (dono/nome). null se não estiver na conta. */
  repo: string | null;
  /** Repositório privado: os dados do GitHub só aparecem com token (fase 2). */
  privateRepo?: boolean;
  hosting: string[];
  /** Aviso curto que aparece em destaque no cartão (o que falta, fase atual…). */
  note?: string;
};

export const ACTIVE_CLIENTS: ClientSite[] = [
  {
    name: "IPR Saúde",
    segment: "Clínica · website",
    url: "https://iprsaude.com.br",
    repo: "JohnflavioO/ipr-saude",
    privateRepo: true,
    hosting: ["Vercel"],
  },
  {
    name: "Lamil Transportes",
    segment: "Transportes · website",
    url: "https://lamiltransportes.com.br",
    repo: "JohnflavioO/lamil-premium-landing",
    privateRepo: true,
    hosting: ["Cloudflare"],
  },
  {
    name: "Cinee",
    segment: "E-commerce · em lançamento",
    note: "Falta configurar a forma de pagamento.",
    url: "https://cinee-store.vercel.app",
    repo: null,
    hosting: ["Vercel"],
  },
];

// Etapas de uma migração, na ordem.
export const MIGRATION_STEPS = ["Infraestrutura", "Layout", "Conteúdo", "Links", "Domínio e Deploy"] as const;
export type MigrationStep = (typeof MIGRATION_STEPS)[number];
export type StepStatus = "feito" | "andamento" | "pendente";

export type Migration = ClientSite & {
  /** Situação de cada etapa. Etapa ausente conta como pendente. */
  steps: Partial<Record<MigrationStep, StepStatus>>;
};

export const MIGRATIONS: Migration[] = [
  {
    name: "Dr. Jermute Moraes",
    segment: "Advocacia · website",
    url: "https://jermute-site.vercel.app",
    repo: "JohnflavioO/Jermute-site",
    hosting: ["Vercel"],
    steps: { Infraestrutura: "feito", Layout: "andamento", "Conteúdo": "andamento" },
  },
  {
    name: "Megacar Auto Service",
    segment: "Oficina · website",
    url: null,
    repo: null,
    hosting: [],
    steps: {
      Infraestrutura: "feito",
      Layout: "feito",
      "Conteúdo": "feito",
      Links: "feito",
      "Domínio e Deploy": "andamento",
    },
  },
];

export const migrationProgress = (m: Pick<Migration, "steps">) => {
  const score = MIGRATION_STEPS.reduce((acc, s) => acc + (m.steps[s] === "feito" ? 1 : m.steps[s] === "andamento" ? 0.5 : 0), 0);
  return Math.round((score / MIGRATION_STEPS.length) * 100);
};

export type AiTool = {
  name: string;
  plan: "Grátis" | "Pago";
  /** Valor por mês, em reais. Deixe null enquanto não souber. */
  monthlyCost: number | null;
  use?: string;
};

// Conta AWS da Studio On: créditos do plano grátis valem até esta data (Página inicial do console AWS).
export const AWS_FREE_PLAN_UNTIL = "2027-06-06";

export const AWS_SITES = [
  { name: "Studio On Design", url: "https://studioondesign.com.br", services: ["Amplify", "Lambda", "DynamoDB", "S3"] },
];

export const AI_TOOLS: AiTool[] = [
  { name: "Muse", plan: "Grátis", monthlyCost: null },
  { name: "Claude", plan: "Pago", monthlyCost: 110 },
  { name: "ChatGPT", plan: "Pago", monthlyCost: 39.99 },
];
