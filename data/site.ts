/**
 * Conteúdo da landing page em um só lugar.
 * Para trocar textos, links, produtos ou horários, edite apenas este arquivo.
 */

export const links = {
  catalog: "https://erichsupplements.vercatalogo.online/?q=&categoria=OELbej&pmin=&pmax=",
  catalogHome: "https://erichsupplements.vercatalogo.online/",
  instagram: "https://www.instagram.com/erichsupplements/",
  whatsapp: "https://wa.me/message/2SSBLUJ5IKQDA1",
  /** quem fez o site (crédito no rodapé) */
  dral: "https://www.instagram.com/dralsolutions/",
  maps: "https://www.google.com/maps/search/?api=1&query=Rua+Schwartz+Vieira+292+Porci%C3%BAncula+RJ",
} as const;

/**
 * Códigos das categorias do catálogo (vercatalogo). Para achar um código novo:
 * abra o catálogo, marque a categoria no filtro e copie o valor de "categoria=" da URL.
 */
export const catalogCategories = {
  whey: "OELbej",
  creatina: "OQLGgy",
  creatinaGummy: "VBeXvD",
  preTreino: "VpQNK0",
  barrinhas: "OeNmj5",
  pastaDeAmendoim: "ODbZe6",
  bebidas: "wqpWk0",
  alfajor: "OKv9MY",
} as const;

/** Link do catálogo já filtrado por uma ou mais categorias. */
export function catalogFor(...ids: string[]) {
  const params = new URLSearchParams({ q: "" });
  ids.forEach((id) => params.append("categoria", id));
  params.append("pmin", "");
  params.append("pmax", "");
  return `${links.catalogHome}?${params}`;
}

/**
 * Link direto de um produto no catálogo. O código é o final da URL da página do produto
 * (ex.: .../produto/dark-wolf-whey-100-cookies -> "dark-wolf-whey-100-cookies").
 */
export function catalogProduct(slug: string) {
  return `${links.catalogHome}produto/${slug}`;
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
  whatsappNumber: "",
  logo: "/images/logo.webp",
  address: {
    street: "Rua Schwartz Vieira, 292",
    city: "Porciúncula/RJ",
  },
} as const;

export type Category = {
  title: string[];
  description: string;
  href: string;
  /** Foto que preenche o card inteiro. `position` = parte da foto que fica visível no recorte. */
  image: { src: string; alt: string; position?: string };
  variant?: "big" | "wide";
};

export const categories: Category[] = [
  {
    title: ["Whey", "Protein"],
    description: "Proteína pura para recuperação e ganho de massa magra.",
    href: catalogFor(catalogCategories.whey),
    image: {
      src: "/images/categorias/whey-morango.webp",
      alt: "Pote de Whey 100% Pure sabor morango com morangos e respingos de leite",
      position: "center 45%",
    },
    variant: "big",
  },
  {
    title: ["Creatina"],
    description: "Mais força e desempenho no treino.",
    href: catalogFor(catalogCategories.creatina, catalogCategories.creatinaGummy),
    image: {
      src: "/images/categorias/creatina.webp",
      alt: "Mão servindo creatina Max Titanium com pó subindo sobre os potes",
      position: "center 62%",
    },
  },
  {
    title: ["Pré-treino"],
    description: "Foco e energia do início ao fim.",
    href: catalogFor(catalogCategories.preTreino),
    image: {
      src: "/images/categorias/pre-treino.webp",
      alt: "Mãos segurando um pote de gomas de energia contra o céu azul",
      position: "center 40%",
    },
  },
  {
    title: ["Snacks proteicos"],
    description: "Barrinhas, pastas e bebidas com muito sabor e proteína.",
    href: catalogFor(
      catalogCategories.barrinhas,
      catalogCategories.pastaDeAmendoim,
      catalogCategories.bebidas,
      catalogCategories.alfajor,
    ),
    image: {
      src: "/images/categorias/snacks.webp",
      alt: "Caixa aberta de barrinhas de proteína Bold de vários sabores",
      position: "center 42%",
    },
    variant: "wide",
  },
];

export type Product = {
  tag: string;
  brand: string;
  name: string;
  info: string;
  image: { src: string; alt: string; width: number; height: number };
  href: string;
  /** Produto em destaque (card grande). */
  featured?: boolean;
};

export const products: Product[] = [
  {
    tag: "Mais vendido",
    brand: "Dark Wolf Nutrition",
    name: "Whey 100% Pure",
    info: "26g de proteína · 5,8g de BCAAs · 900g",
    image: {
      src: "/images/produtos/darkwolf-whey-pure.webp",
      alt: "Pote de Whey 100% Pure Dark Wolf 900g sabor cookies",
      width: 600,
      height: 824,
    },
    href: catalogProduct("dark-wolf-whey-100-cookies"),
    featured: true,
  },
  {
    tag: "Isolado",
    brand: "Dux Human Health",
    name: "Whey Protein Isolado",
    info: "26g de proteína por dose · 900g",
    image: {
      src: "/images/produtos/dux-whey-isolado.webp",
      alt: "Pote de Whey Protein Isolado Dux 900g sabor chocolate branco",
      width: 600,
      height: 824,
    },
    href: catalogProduct("dux-whey-isolado-chocolate-branco-900g"),
  },
  {
    tag: "Refil",
    brand: "Dark Wolf Nutrition",
    name: "Whey Protein Evolut",
    info: "22g de proteína · sem glúten · 900g",
    image: {
      src: "/images/produtos/darkwolf-whey-evolut.webp",
      alt: "Embalagem refil de Whey Protein Evolut Dark Wolf 900g sabor doce de leite",
      width: 600,
      height: 824,
    },
    href: catalogProduct("dark-wolf-whey-evolut-doce-de-leite"),
  },
  {
    tag: "Concentrado",
    brand: "Dux Human Health",
    name: "Whey Protein Concentrado",
    info: "20g de proteína por dose · 900g",
    image: {
      src: "/images/produtos/dux-whey-concentrado.webp",
      alt: "Pote de Whey Protein Concentrado Dux 900g sabor chocolate branco",
      width: 600,
      height: 824,
    },
    href: catalogProduct("dux-whey-concentrado-chocolate-branco-900g"),
  },
];

/**
 * Fotos dos cards de categoria no topo do catálogo (/catalogo).
 * A chave é o nome da categoria na planilha em "slug" (minúsculas, sem acento, espaço vira "-"):
 * "Whey Protein" -> "whey-protein". Categoria sem foto aqui aparece com fundo escuro.
 */
export const catalogCategoryPhotos: Record<string, { src: string; position?: string }> = {
  "whey-protein": { src: "/images/categorias/whey-morango.webp", position: "center 45%" },
  creatina: { src: "/images/categorias/creatina.webp", position: "center 62%" },
  "pre-treino": { src: "/images/categorias/pre-treino.webp", position: "center 40%" },
  "snacks-proteicos": { src: "/images/categorias/snacks.webp", position: "center 42%" },
  "linha-erich": { src: "/images/personalizados/modelo-apontando.webp", position: "center 18%" },
  // outros nomes comuns para as mesmas categorias
  whey: { src: "/images/categorias/whey-morango.webp", position: "center 45%" },
  proteinas: { src: "/images/categorias/whey-morango.webp", position: "center 45%" },
  creatinas: { src: "/images/categorias/creatina.webp", position: "center 62%" },
  "pre-treinos": { src: "/images/categorias/pre-treino.webp", position: "center 40%" },
  snacks: { src: "/images/categorias/snacks.webp", position: "center 42%" },
  "barras-e-snacks": { src: "/images/categorias/snacks.webp", position: "center 42%" },
};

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

/** Foto grande logo abaixo do hero (de ponta a ponta). Ideal: horizontal, boa resolução. */
export const heroPhoto: StorePhoto = {
  label: "Foto principal da loja (horizontal)",
  alt: "Fachada da loja Erich Supplements em Porciúncula/RJ, com a vitrine aberta mostrando as prateleiras de suplementos",
  src: "/images/loja-fachada.webp",
};

/** Galeria "Por dentro da loja": 1 foto larga + 2 grandes lado a lado (todas de ponta a ponta). */
export const galleryPhotos: StorePhoto[] = [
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
    label: "Atendimento no balcão",
    alt: "Balcão de atendimento da loja com barrinhas de proteína, e o letreiro Erich Supplements na parede ao fundo",
    src: "/images/loja-balcao.webp",
  },
];

/**
 * Produtos personalizados da marca (seção "A loja", abaixo do texto).
 * Para colocar uma foto: salve em public/images/personalizados/ e preencha `src`.
 * Sem `src` aparece um marcador no lugar.
 */
export type BrandProduct = StorePhoto & {
  name: string;
  /** inclinação da foto, em graus */
  angle?: number;
  /** card mais largo (foto deitada, ex.: camiseta frente e costas) */
  wide?: boolean;
};

export const brandProducts: BrandProduct[] = [
  {
    name: "Camiseta Erich",
    label: "Camiseta Erich",
    alt: "Camiseta preta Erich Supplements: frente com o E verde e costas com ERICH SUPPLEMENTS na vertical",
    src: "/images/personalizados/camiseta-erich-branco.webp",
    wide: true,
  },
  {
    name: "Coqueteleira Erich",
    label: "Coqueteleira Erich",
    alt: "Coqueteleira preta Erich Supplements com tampa verde e logo na lateral",
    src: "/images/personalizados/coqueteleira-erich.webp",
    angle: -24,
  },
  {
    name: "Chaveiro porta-cápsulas Erich",
    label: "Chaveiro porta-cápsulas Erich",
    alt: "Chaveiro porta-cápsulas Erich Supplements: mini pote preto com tampa de rosca, argola e cápsulas dentro",
    src: "/images/personalizados/chaveiro-erich.webp",
    angle: 10,
  },
  {
    name: "Boné Erich",
    label: "Boné Erich",
    alt: "Boné preto Erich Supplements com logo bordado em branco e verde e friso verde na aba",
    src: "/images/personalizados/bone-erich.webp",
    angle: -6,
  },
];
