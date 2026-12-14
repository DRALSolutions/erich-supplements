/**
 * Conteúdo da landing page em um só lugar.
 * Para trocar textos, links, produtos ou horários, edite apenas este arquivo.
 */

export const links = {
  /** catálogo do próprio site (app/catalogo), lido da planilha */
  catalog: "/catalogo",
  instagram: "https://www.instagram.com/erichsupplements/",
  whatsapp: "https://wa.me/message/2SSBLUJ5IKQDA1",
  /** quem fez o site (crédito no rodapé) */
  dral: "https://www.instagram.com/dralsolutions/",
  maps: "https://maps.app.goo.gl/cHgQC7d5hzQexoYy9",
  /** páginas legais (app/privacidade, app/termos, app/trocas) */
  privacy: "/privacidade",
  terms: "/termos",
  returns: "/trocas",
} as const;

/**
 * Categorias do catálogo usadas nos cards da home. O valor é o nome da categoria na aba
 * "Categorias" da planilha em "slug" (minúsculas, sem acento, espaço vira "-"):
 * "Pré-treino" -> "pre-treino". Se a categoria for renomeada na planilha, atualize aqui
 * (enquanto isso o card abre o catálogo inteiro, sem filtro).
 */
export const catalogCategories = {
  whey: "proteinas",
  creatina: "creatina",
  preTreino: "pre-treino",
  snacks: "snacks",
  /** produtos da Linha Erich (camiseta, coqueteleira, boné…) */
  acessorios: "acessorios",
} as const;

/** Link do catálogo já filtrado por uma categoria. */
export function catalogFor(slug: string) {
  return `${links.catalog}?categoria=${encodeURIComponent(slug)}#produtos`;
}

export const site = {
  name: "Erich Supplements",
  title: "Erich Supplements | Suplementos em Porciúncula/RJ",
  description:
    "Erich Supplements: suplementos, performance e saúde. Loja física em Porciúncula/RJ e entregas na região. Whey, creatina, pré-treino e mais.",
  instagramHandle: "@erichsupplements",
  /**
   * Número do WhatsApp da loja, com DDI e DDD (ex.: "5522999999999").
   * Usado pela sacola do catálogo para abrir a conversa já com o pedido escrito.
   * Vazio: o WhatsApp abre com a mensagem e pede para escolher o contato.
   */
  whatsappNumber: "5522998120449",
  logo: "/images/logo.webp",
  address: {
    street: "Rua Schwartz Vieira, 292",
    city: "Porciúncula/RJ",
  },
  /** Identificação da empresa (rodapé e páginas legais), como no cartão CNPJ. */
  company: {
    legalName: "66.345.251 Jarbas Gomes de Melo",
    cnpj: "66.345.251/0001-16",
    /**
     * Canal de privacidade (LGPD): e-mail para pedidos sobre dados pessoais.
     * Vazio: as páginas indicam o WhatsApp da loja.
     */
    privacyEmail: "",
  },
} as const;

/** Votos de sucesso recebidos na inauguração (quadro no bloco "Visite"). O trecho é cópia fiel do documento. */
export const tribute = {
  image: { src: "/images/votos-de-sucesso.webp", width: 996, height: 1220 },
  /** só o papel, sem a moldura: é o que abre para ler */
  paper: { src: "/images/votos-de-sucesso-papel.webp", width: 713, height: 953 },
  quote: "Que essa inauguração seja o primeiro passo de uma história de muitas realizações.",
  author: "Jefferson Antônio Soares Moreira",
  role: "Vereador da Câmara Municipal de Porciúncula",
  date: "12 de agosto de 2026",
} as const;

/** Data da última revisão das páginas legais (aparece no topo de cada uma). */
export const legalUpdatedAt = "14 de dezembro de 2026";

/** "Razão social · CNPJ … · endereço", só com o que estiver preenchido. */
export function companyLine() {
  const { legalName, cnpj } = site.company;
  return [legalName || site.name, cnpj && `CNPJ ${cnpj}`, `${site.address.street}, ${site.address.city}`]
    .filter(Boolean)
    .join(" · ");
}

/** Canal de privacidade: e-mail, se houver; senão o WhatsApp da loja. */
export const privacyChannel = site.company.privacyEmail
  ? { label: site.company.privacyEmail, href: `mailto:${site.company.privacyEmail}` }
  : { label: "WhatsApp da loja", href: links.whatsapp };

export type Category = {
  title: string[];
  description: string;
  /** categoria da planilha (slug): o link e a foto do card ("Imagem" da aba Categorias) vêm dela */
  slug: string;
  href: string;
  variant?: "big" | "wide";
};

export const categories: Category[] = [
  {
    title: ["Whey", "Protein"],
    description: "Proteína pura para recuperação e ganho de massa magra.",
    slug: catalogCategories.whey,
    href: catalogFor(catalogCategories.whey),
    variant: "big",
  },
  {
    title: ["Creatina"],
    description: "Mais força e desempenho no treino.",
    slug: catalogCategories.creatina,
    href: catalogFor(catalogCategories.creatina),
  },
  {
    title: ["Pré-treino"],
    description: "Foco e energia do início ao fim.",
    slug: catalogCategories.preTreino,
    href: catalogFor(catalogCategories.preTreino),
  },
  {
    title: ["Snacks proteicos"],
    description: "Barrinhas, pastas e bebidas com muito sabor e proteína.",
    slug: catalogCategories.snacks,
    href: catalogFor(catalogCategories.snacks),
    variant: "wide",
  },
];

export type Product = {
  /** categoria em que o produto é o mais pedido */
  category: string;
  brand: string;
  name: string;
  /** para que serve, em uma frase */
  purpose: string;
  /** dados do rótulo */
  specs: string[];
  /** aviso de consumo */
  note?: string;
  image: { src: string; alt: string; width: number; height: number };
  href: string;
};

/** "Mais pedidos" da home: o mais pedido de cada categoria. */
export const products: Product[] = [
  {
    category: "Creatina",
    brand: "Dark Wolf Nutrition",
    name: "Creatina Monohidratada",
    purpose: "Auxilia no desempenho em exercícios de alta intensidade e curta duração.",
    specs: [
      "Refil de 500 g",
      "cerca de 166 doses de 3 g",
      "zero açúcares e zero sódio",
      "matéria-prima importada",
    ],
    image: {
      src: "/images/produtos/darkwolf-creatina.webp",
      alt: "Pacote de Creatina Monohidratada Dark Wolf 500g",
      width: 600,
      height: 824,
    },
    href: catalogFor(catalogCategories.creatina),
  },
  {
    category: "Whey",
    brand: "Dark Wolf Nutrition",
    name: "Whey 100% Pure Paçoca",
    purpose: "Auxilia na formação e manutenção da massa muscular e complementa a ingestão diária de proteínas.",
    specs: [
      "900 g",
      "porção de 40 g",
      "26 g de proteínas",
      "5,8 g de BCAAs",
      "2 g de glutamina",
      "sabor paçoca",
    ],
    image: {
      src: "/images/produtos/darkwolf-whey-pure-pacoca.webp",
      alt: "Pote de Whey 100% Pure Dark Wolf 900g sabor paçoca",
      width: 600,
      height: 824,
    },
    href: catalogFor(catalogCategories.whey),
  },
  {
    category: "Pré-treino",
    brand: "Dark Wolf Nutrition",
    name: "Pré-treino Alcateia",
    purpose: "Suporte ao desempenho e à concentração durante o treino.",
    specs: [
      "300 g (30 doses de 10 g)",
      "400 mg de cafeína",
      "2.000 mg de beta-alanina",
      "2.000 mg de taurina",
      "1.000 mg de L-arginina",
      "sabor energético",
    ],
    note: "Alto teor de cafeína por dose.",
    image: {
      src: "/images/produtos/darkwolf-alcateia-pre-treino.webp",
      alt: "Pote de pré-treino Alcateia Dark Wolf 300g sabor energético",
      width: 600,
      height: 824,
    },
    href: catalogFor(catalogCategories.preTreino),
  },
  {
    category: "Proteína da carne",
    brand: "Dark Wolf Nutrition",
    name: "Beef Protein Juice",
    purpose: "Proteína de origem bovina: uma alternativa à proteína do soro do leite.",
    specs: [
      "900 g",
      "32 g de proteína por porção",
      "zero lactose, açúcar e glúten",
      "sabor abacaxi com hortelã",
    ],
    image: {
      src: "/images/produtos/darkwolf-beef-protein-abacaxi.webp",
      alt: "Pote de Beef Protein Juice Dark Wolf 900g sabor abacaxi com hortelã",
      width: 600,
      height: 824,
    },
    href: catalogFor(catalogCategories.whey),
  },
];


/** days: 0 = domingo … 6 = sábado */
export const openingHours = [
  { days: [1, 2, 3, 4], label: "Segunda a quinta", hours: "9h – 16h" },
  { days: [5], label: "Sexta", hours: "9h – 19h" },
  { days: [6], label: "Sábado", hours: "9h – 13h" },
  { days: [0], label: "Domingo", hours: "Fechado", closed: true },
] as const;

/**
 * Fotos da loja. Para colocar uma foto: salve o arquivo em public/images/loja/
 * e preencha `src` (ex.: "/images/loja/fachada.webp"). Sem `src` aparece um marcador no lugar.
 */
export type StorePhoto = { label: string; alt: string; src?: string };

/** As 3 fotos logo abaixo do hero, nesta ordem: esquerda em cima, esquerda embaixo, direita inteira. */
export const heroPhotos: StorePhoto[] = [
  {
    label: "Ambiente geral (horizontal)",
    alt: "Interior da loja Erich Supplements com prateleiras de whey, creatina e suplementos dos dois lados e o balcão ao fundo",
    src: "/images/loja-interior.webp",
  },
  {
    label: "Prateleiras de suplementos",
    alt: "Prateleiras da loja com pacotes e potes de whey Max Titanium, e uma mão apontando para um dos potes",
    src: "/images/loja-prateleiras.webp",
  },
  {
    label: "Frente da loja",
    alt: "Frente da loja Erich Supplements, com o letreiro sobre a vitrine de vidro e as prateleiras iluminadas lá dentro",
    src: "/images/loja-fachada.webp",
  },
];

/**
 * Slide do carrossel da loja: a frase e o texto ficam dentro da imagem.
 * `layout` (sem ele, a foto preenche o slide):
 * - "portrait": foto em pé, à direita, dissolvendo no fundo preto;
 * - "cutout": foto recortada (fundo transparente), à direita, sobre fundo quase preto.
 */
export type StoreSlide = {
  headline: string;
  title: string;
  text: string;
  /** `position` = parte da foto que fica visível quando ela preenche o slide */
  photo: { src: string; alt: string; position?: string };
  layout?: "portrait" | "cutout";
  /** mostra o logo da loja no slide (feito para o layout "cutout") */
  logo?: boolean;
  /** Botão do slide. Sem ele, o botão é "Como chegar" (mapa). */
  cta?: { label: string; href: string };
};

/** Slides do carrossel (mínimo de 3, para as laterais ficarem preenchidas). */
export const storeSlides: StoreSlide[] = [
  {
    headline: "Vem conhecer a loja",
    title: "Segunda a sábado",
    text: `${site.address.street}, ${site.address.city}.`,
    photo: {
      src: "/images/loja-fachada.webp",
      alt: "Fachada da loja Erich Supplements em Porciúncula/RJ, com a vitrine aberta mostrando as prateleiras de suplementos",
      position: "center 35%",
    },
  },
  {
    headline: "Atendimento de quem treina",
    title: "No balcão",
    text: "Tire suas dúvidas e leve o produto na hora.",
    photo: {
      src: "/images/dono/corrida-noite.webp",
      alt: "Corredor com boné e camiseta da Erich Supplements durante uma prova à noite",
      position: "center 22%",
    },
    layout: "portrait",
  },
  {
    headline: "Linha Erich na loja",
    title: "Da marca",
    text: "Camiseta, boné, coqueteleira, marmita e chaveiro.",
    photo: {
      src: "/images/personalizados/coqueteleiras/juntas.webp",
      alt: "Coqueteleiras Erich Supplements nas cores preta, verde, azul, rosa, transparente e fumê",
    },
    layout: "cutout",
    logo: true,
  },
  {
    headline: "Escolha o seu no catálogo",
    title: "Catálogo online",
    text: "Monte a sacola e peça pelo WhatsApp.",
    photo: {
      src: "/images/loja-estante-produtos.webp",
      alt: "Estante da loja com potes de Beef Protein, whey, vitaminas, cápsulas e coqueteleiras",
      position: "center 52%",
    },
    cta: { label: "Ver catálogo", href: links.catalog },
  },
];

/**
 * Produtos personalizados da marca (seção "A loja", abaixo do texto).
 * Para colocar uma foto: salve em public/images/personalizados/ e preencha `src`.
 * Sem `src` aparece um marcador no lugar.
 */
export type ProductColor = { name: string; hex: string; src: string };
export type BrandProduct = StorePhoto & {
  name: string;
  /** card mais largo (foto deitada, ex.: camiseta frente e costas) */
  wide?: boolean;
  /** produto em várias cores: o card mostra uma por vez, com bolinhas para trocar (no lugar de `src`) */
  colors?: ProductColor[];
  /** foto com fundo branco, sem recorte: o branco some no fundo do card */
  whiteBackground?: boolean;
};

export const brandProducts: BrandProduct[] = [
  {
    name: "Camiseta Erich",
    label: "Camiseta Erich",
    alt: "Camiseta preta Erich Supplements: frente com o E verde e costas com ERICH SUPPLEMENTS na vertical",
    src: "/images/personalizados/camiseta-erich-branco.webp",
    wide: true,
    whiteBackground: true,
  },
  {
    name: "Coqueteleira Erich",
    label: "Coqueteleira Erich",
    alt: "Coqueteleira Erich Supplements com o logo na vertical",
    colors: [
      { name: "Verde", hex: "#4be000", src: "/images/personalizados/coqueteleiras/verde.webp" },
      { name: "Preta", hex: "#1b1a18", src: "/images/personalizados/coqueteleiras/preta.webp" },
      { name: "Rosa", hex: "#ea0a8c", src: "/images/personalizados/coqueteleiras/rosa.webp" },
      { name: "Azul", hex: "#0a5fe0", src: "/images/personalizados/coqueteleiras/azul.webp" },
      { name: "Transparente", hex: "#d5d8e0", src: "/images/personalizados/coqueteleiras/transparente.webp" },
      { name: "Fumê", hex: "#6f686b", src: "/images/personalizados/coqueteleiras/fume.webp" },
    ],
  },
  {
    name: "Boné Erich",
    label: "Boné Erich",
    alt: "Boné preto Erich Supplements com tela atrás e logo bordado em branco e verde",
    src: "/images/personalizados/bone-erich-trucker.webp",
  },
  {
    name: "Marmita Erich",
    label: "Marmita Erich",
    alt: "Marmita preta de dois andares com o E verde na tampa e o logo Erich Supplements na trava",
    src: "/images/personalizados/marmita-erich.webp",
  },
  {
    name: "Chaveiro porta-cápsulas Erich",
    label: "Chaveiro porta-cápsulas Erich",
    alt: "Chaveiro porta-cápsulas Erich Supplements: mini pote preto com tampa de rosca e mosquetão",
    src: "/images/personalizados/chaveiro-erich-mosquetao.webp",
  },
];
