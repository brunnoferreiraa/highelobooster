export type Division = { value: string; label: string };
export type Tier = { name: string; price: number; divisions: readonly Division[] };
export type QueueOption = { value: string; label: string; modifier: number };
export type CopyCard = { title: string; description: string };
export type FAQ = { question: string; answer: string };
export type ServiceKey = "elojob-lol" | "elojob-valorant" | "duojob-lol" | "duojob-valorant";

export type ServiceConfig = {
  serviceKey: ServiceKey;
  game: string;
  eyebrow: string;
  heroTitle: string;
  heroDescription: string;
  accentText: string;
  accentSurface: string;
  accentButton: string;
  heroBullets: readonly string[];
  tiers: readonly Tier[];
  queueOptions: readonly QueueOption[];
  defaultCurrent: { tier: string; division: string };
  defaultTarget: { tier: string; division: string };
  benefits: readonly CopyCard[];
  trustCards: readonly CopyCard[];
  faqs: readonly FAQ[];
  metadataTitle: string;
  metadataDescription: string;
};

export const serviceCatalog = {
  "elojob-lol": {
    serviceKey: "elojob-lol",
    game: "League of Legends",
    eyebrow: "Elojob LoL",
    heroTitle: "ELOJOB DE LOL COM PRECO CLARO, PRAZO ESTIMADO E ATENDIMENTO RAPIDO.",
    heroDescription:
      "Escolha seu elo atual, defina sua meta e veja o valor estimado da subida em poucos passos. A pagina foi pensada para vender Elojob com mais clareza, seguranca e conversao.",
    accentText: "text-sky-300",
    accentSurface: "bg-[radial-gradient(circle_at_80%_20%,_rgba(59,130,246,0.16),_transparent_26%)]",
    accentButton: "bg-sky-400 hover:bg-sky-300",
    heroBullets: ["Boosters experientes", "Solo/Duo e Flex", "Simulacao imediata"],
    tiers: [
      { name: "Ferro", price: 8, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Bronze", price: 8, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Prata", price: 10, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Ouro", price: 14, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Platina", price: 23, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Esmeralda", price: 35, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Diamante", price: 55, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Mestre", price: 100, divisions: [{ value: "1", label: "" }] },
    ],
    queueOptions: [
      { value: "solo", label: "Solo / Duo", modifier: 1 },
      { value: "flex", label: "Flex", modifier: 0.92 },
    ],
    defaultCurrent: { tier: "Ouro", division: "4" },
    defaultTarget: { tier: "Platina", division: "2" },
    trustCards: [
      { title: "Sigilo e seguranca", description: "A oferta pode destacar discricao, cuidado operacional e suporte dedicado durante toda a subida." },
      { title: "Preco transparente", description: "O cliente visualiza valor estimado e prazo antes de falar com a equipe, reduzindo atrito no fechamento." },
      { title: "Oferta por fila", description: "Solo/Duo e Flex aparecem de forma clara para vender melhor cada modalidade de boost." },
    ],
    benefits: [
      { title: "Conversao direta", description: "Aqui o foco esta em transformar interesse em pedido com menos distracao e mais clareza comercial." },
      { title: "Oferta premium", description: "A pagina posiciona o servico como uma solucao profissional para subir com rapidez e mais confianca." },
      { title: "Adicionais prontos", description: "A estrutura aceita boost express, wins extras, cupom real e integracao com checkout depois." },
      { title: "Duvidas resolvidas", description: "As perguntas desta rota ajudam a responder objecoes comuns antes do cliente chamar o suporte." },
    ],
    faqs: [
      { question: "Quanto custa para subir no LoL?", answer: "O valor depende do elo atual, da meta desejada e da fila escolhida. A simulacao da pagina ja entrega uma estimativa rapida para acelerar o atendimento." },
      { question: "Esse resumo ja serve como orcamento?", answer: "Sim. Ele funciona como uma base comercial clara para o cliente entender o pedido antes de falar com a equipe." },
      { question: "Posso ajustar tabela e modalidades depois?", answer: "Sim. Os tiers, filas e valores podem ser alterados com facilidade sem reescrever a pagina." },
    ],
    metadataTitle: "HighElo Booster | Elojob LoL",
    metadataDescription:
      "Pagina interna de Elojob para League of Legends com resumo visual do pedido, prazo estimado e FAQ comercial.",
  },
  "elojob-valorant": {
    serviceKey: "elojob-valorant",
    game: "Valorant",
    eyebrow: "Elojob Valorant",
    heroTitle: "ELOJOB DE VALORANT COM RANK UP RAPIDO, PRECO CLARO E SUPORTE DEDICADO.",
    heroDescription:
      "Defina o rank atual e a meta desejada para simular o valor do pedido em segundos. A pagina foi montada para vender melhor Valorant com foco em agilidade, seguranca e clareza comercial.",
    accentText: "text-rose-300",
    accentSurface: "bg-[radial-gradient(circle_at_80%_20%,_rgba(244,63,94,0.18),_transparent_26%)]",
    accentButton: "bg-rose-400 hover:bg-rose-300",
    heroBullets: ["Fila competitiva", "Simulacao imediata", "Suporte dedicado"],
    tiers: [
      { name: "Ferro", price: 5, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Bronze", price: 7, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Prata", price: 11, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Ouro", price: 17, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Platina", price: 23, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Diamante", price: 40, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Ascendente", price: 65, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Imortal", price: 90, divisions: [{ value: "1", label: "" }] },
    ],
    queueOptions: [{ value: "competitiva", label: "Competitiva", modifier: 1 }],
    defaultCurrent: { tier: "Ouro", division: "3" },
    defaultTarget: { tier: "Platina", division: "1" },
    trustCards: [
      { title: "Atendimento discreto", description: "A oferta reforca sigilo, acompanhamento e suporte em um tom mais premium para fechar melhor o pedido." },
      { title: "Valor na hora", description: "Quem chega aqui encontra valor estimado, prazo e modalidade sem precisar navegar por etapas longas." },
      { title: "Oferta feita para Valorant", description: "Separar a jornada por jogo deixa a copy mais especifica e melhora a conversao." },
    ],
    benefits: [
      { title: "Mais conversao", description: "A jornada foi feita para levar o cliente do rank atual ao pedido com menos duvida e mais clareza." },
      { title: "Oferta premium", description: "Valorant ganha argumentos comerciais proprios de fila competitiva, rapidez e suporte." },
      { title: "Mesmo ecossistema", description: "A pagina segue a identidade da home, mas com uma copy muito mais direcionada para esse jogo." },
      { title: "Pronto para escalar", description: "Checkout, login, cupom real ou atendimento por WhatsApp podem ser ligados nessa mesma base." },
    ],
    faqs: [
      { question: "Quanto custa o Elojob de Valorant?", answer: "O valor varia conforme o rank atual e a meta desejada. A simulacao da pagina ja entrega uma estimativa imediata para agilizar o atendimento." },
      { question: "Esse resumo pode virar um pedido real?", answer: "Sim. Ele pode ser usado como base comercial para atendimento, formulario, checkout ou automacao depois." },
      { question: "Da para abrir outras modalidades depois?", answer: "Sim. A mesma estrutura pode receber duo, placements, coaching, wins e outras ofertas sem perder consistencia." },
    ],
    metadataTitle: "HighElo Booster | Elojob Valorant",
    metadataDescription:
      "Pagina interna de Elojob para Valorant com configuracao de ranking, resumo visual de pedido e FAQ dedicado.",
  },
  "duojob-lol": {
    serviceKey: "duojob-lol",
    game: "Duojob LoL",
    eyebrow: "Duojob League of Legends",
    heroTitle: "DUOJOB DE LOL PARA SUBIR JOGANDO AO LADO DE UM BOOSTER.",
    heroDescription:
      "Ideal para quem quer evoluir no rank sem entregar a conta. Escolha sua meta, jogue com um booster experiente e apresente a oferta como uma experiencia mais segura, premium e participativa.",
    accentText: "text-sky-300",
    accentSurface: "bg-[radial-gradient(circle_at_80%_20%,_rgba(59,130,246,0.16),_transparent_26%)]",
    accentButton: "bg-sky-400 hover:bg-sky-300",
    heroBullets: ["Jogue na propria conta", "Solo/Duo e Flex", "Subida acompanhada"],
    tiers: [
      { name: "Ferro", price: 14, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Bronze", price: 15, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Prata", price: 20, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Ouro", price: 27, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Platina", price: 37, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Esmeralda", price: 71, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Diamante", price: 98, divisions: [{ value: "4", label: "IV" }, { value: "3", label: "III" }, { value: "2", label: "II" }, { value: "1", label: "I" }] },
      { name: "Mestre", price: 110, divisions: [{ value: "1", label: "" }] },
    ],
    queueOptions: [
      { value: "solo", label: "Duo em Solo / Duo", modifier: 1 },
      { value: "flex", label: "Duo em Flex", modifier: 0.95 },
    ],
    defaultCurrent: { tier: "Prata", division: "2" },
    defaultTarget: { tier: "Ouro", division: "2" },
    trustCards: [
      { title: "Mais controle da conta", description: "O cliente joga na propria conta e sente mais seguranca durante toda a experiencia." },
      { title: "Experiencia premium", description: "O Duojob posiciona a oferta como algo mais participativo, confortavel e valorizado." },
      { title: "Oferta separada vende melhor", description: "Ter uma rota propria para duo deixa a mensagem mais clara e aumenta o valor percebido." },
    ],
    benefits: [
      { title: "Jogue e aprenda", description: "A copy pode valorizar call, macro e leitura de jogo em tempo real durante a subida." },
      { title: "Mais conforto", description: "Essa oferta e ideal para quem quer subir de elo sem terceirizar a conta inteira." },
      { title: "Pacotes premium", description: "A pagina aceita planos por horas, por wins ou combinacoes com coaching depois." },
      { title: "Mesmo padrao comercial", description: "A identidade continua alinhada com home, Elojob e demais paginas internas do sistema." },
    ],
    faqs: [
      { question: "Duojob e mais seguro para quem nao quer entregar a conta?", answer: "Sim. Para quem prefere jogar na propria conta, o Duojob e uma oferta mais confortavel e com mais controle da experiencia." },
      { question: "Posso transformar essa rota em coaching?", answer: "Sim. A base funciona muito bem para coaching, acompanhamento por horas ou pacotes mais premium." },
      { question: "Os valores podem ser ajustados depois?", answer: "Sim. A tabela continua totalmente configuravel para voce adaptar a precificacao real." },
    ],
    metadataTitle: "HighElo Booster | Duojob LoL",
    metadataDescription:
      "Pagina interna de Duojob para League of Legends com foco em jogo acompanhado, aprendizado e conversao.",
  },
  "duojob-valorant": {
    serviceKey: "duojob-valorant",
    game: "Duojob Valorant",
    eyebrow: "Duojob Valorant",
    heroTitle: "DUOJOB DE VALORANT PARA SUBIR DE RANK COM UM BOOSTER AO SEU LADO.",
    heroDescription:
      "Uma oferta ideal para quem quer ganhar rank jogando junto, mantendo mais controle da conta e uma experiencia premium do primeiro contato ao fechamento do pedido.",
    accentText: "text-rose-300",
    accentSurface: "bg-[radial-gradient(circle_at_80%_20%,_rgba(244,63,94,0.18),_transparent_26%)]",
    accentButton: "bg-rose-400 hover:bg-rose-300",
    heroBullets: ["Conta com o cliente", "Duo competitivo", "Subida acompanhada"],
    tiers: [
      { name: "Ferro", price: 10, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Bronze", price: 10, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Prata", price: 16, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Ouro", price: 25, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Platina", price: 33, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Diamante", price: 59, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Ascendente", price: 82, divisions: [{ value: "3", label: "3" }, { value: "2", label: "2" }, { value: "1", label: "1" }] },
      { name: "Imortal", price: 96, divisions: [{ value: "1", label: "" }] },
    ],
    queueOptions: [{ value: "competitiva", label: "Duo competitivo", modifier: 1 }],
    defaultCurrent: { tier: "Prata", division: "3" },
    defaultTarget: { tier: "Ouro", division: "1" },
    trustCards: [
      { title: "Jogue com mais seguranca", description: "O cliente acompanha cada partida de perto e mantem mais controle sobre a propria conta." },
      { title: "Mais valor percebido", description: "Separar Duojob de Elojob deixa a oferta mais clara e mais premium para vender." },
      { title: "Fluxo pronto para converter", description: "Valorant agora entrega uma jornada completa entre Elojob, Duojob, contato e acesso." },
    ],
    benefits: [
      { title: "Experiencia premium", description: "A copy pode valorizar call, leitura de round e evolucao em tempo real durante a subida." },
      { title: "Mais aprendizado", description: "O Duojob conversa melhor com quem quer subir de rank e jogar ao lado do booster." },
      { title: "Pronto para atendimento rapido", description: "WhatsApp, formulario, checkout ou CRM podem ser conectados sem refazer a pagina." },
      { title: "Escalavel", description: "A oferta pode crescer com pacotes de horas, md3, placements, wins ou outros produtos." },
    ],
    faqs: [
      { question: "Duojob de Valorant e diferente do Elojob?", answer: "Sim. Aqui o foco e subir jogando junto com o booster, o que aumenta controle, conforto e valor percebido da oferta." },
      { question: "A precificacao pode mudar depois?", answer: "Sim. Os valores continuam configuraveis para voce ajustar de acordo com sua tabela real." },
      { question: "Posso usar essa estrutura em outros jogos?", answer: "Sim. O componente compartilhado aceita novas configuracoes e pode ser replicado para outras ofertas." },
    ],
    metadataTitle: "HighElo Booster | Duojob Valorant",
    metadataDescription:
      "Pagina interna de Duojob para Valorant com foco em rank up acompanhado e fluxo comercial dedicado.",
  },
} satisfies Record<ServiceKey, ServiceConfig>;

export function getServiceConfig(serviceKey: string): ServiceConfig | null {
  return serviceCatalog[serviceKey as ServiceKey] ?? null;
}
