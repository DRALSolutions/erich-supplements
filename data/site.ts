/**
 * Conteúdo da landing page em um só lugar.
 * Para trocar textos, links, produtos ou horários, edite apenas este arquivo.
 */

export const links = {
  catalog: "https://erichsupplements.vercatalogo.online/?q=&categoria=OELbej&pmin=&pmax=",
  catalogHome: "https://erichsupplements.vercatalogo.online/",
  instagram: "https://www.instagram.com/erichsupplements/",
  whatsapp: "https://wa.me/message/2SSBLUJ5IKQDA1",
  maps: "https://www.google.com/maps/search/?api=1&query=Rua+Schwartz+Vieira+292+Porci%C3%BAncula+RJ",
} as const;

export const site = {
  name: "Erich Supplements",
  title: "Erich Supplements | Suplementos em Porciúncula/RJ",
  description:
    "Erich Supplements: suplementos, performance e saúde. Loja física em Porciúncula/RJ e entregas na região. Whey, creatina, pré-treino e mais.",
  instagramHandle: "@erichsupplements",
  logo: "/images/logo.webp",
  address: {
    street: "Rua Schwartz Vieira, 292",
    unit: "Loja 5",
    city: "Porciúncula/RJ",
  },
} as const;

export const navItems = [
  { href: "#pote", label: "O pote" },
  { href: "#categorias", label: "Categorias" },
  { href: "#destaques", label: "Produtos" },
  { href: "#loja", label: "A loja" },
  { href: "#visite", label: "Horários" },
] as const;

export const heroStats = [
  { value: "100%", label: "originais" },
  { value: "5+", label: "marcas top" },
  { value: "Entrega", label: "na região" },
] as const;

export const brands = ["Integralmédica", "Max Titanium", "Dark Wolf", "Dux Nutrition", "Atlhetica"] as const;

export const insideNutrition = {
  chips: [
    { value: "26g", label: "proteína" },
    { value: "5,8g", label: "BCAAs" },
    { value: "120", label: "kcal" },
    { value: "0g", label: "glúten" },
  ],
  /** Rótulos presos ao pote 3D (u = volta do rótulo, v = altura; 0–1). */
  callouts: [
    { side: "left", u: 0.612, v: 0.25, text: "120 kcal por dose" },
    { side: "left", u: 0.612, v: 0.383, text: "26g de proteína" },
    { side: "right", u: 0.788, v: 0.315, text: "Só 2,4g de açúcares" },
    { side: "right", u: 0.752, v: 0.888, text: "Não contém glúten" },
  ],
} as const;

export type Category = {
  title: string[];
  description: string;
  href: string;
  variant?: "big" | "wide" | "green";
};

export const categories: Category[] = [
  {
    title: ["Whey", "Protein"],
    description: "Proteína pura para recuperação e ganho de massa magra.",
    href: links.catalog,
    variant: "big",
  },
  { title: ["Creatina"], description: "Mais força e desempenho no treino.", href: links.catalogHome },
  {
    title: ["Pré-treino"],
    description: "Foco e energia do início ao fim.",
    href: links.catalogHome,
    variant: "green",
  },
  {
    title: ["Snacks proteicos"],
    description: "Barrinhas, pastas e bebidas com muito sabor e proteína.",
    href: links.catalogHome,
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
  /** Card onde o pote 3D "pousa" (apenas um). */
  is3d?: boolean;
};

export const products: Product[] = [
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
    href: links.catalog,
  },
  {
    tag: "Whey · 3D",
    brand: "Dark Wolf Nutrition",
    name: "Whey 100% Pure",
    info: "26g de proteína · 5,8g de BCAAs · 900g",
    image: {
      src: "/images/produtos/darkwolf-whey-pure.webp",
      alt: "Pote de Whey 100% Pure Dark Wolf 900g sabor cookies",
      width: 600,
      height: 824,
    },
    href: links.catalog,
    is3d: true,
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
    href: links.catalog,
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
    href: links.catalog,
  },
];

export const storeHighlights = [
  "Produtos originais e com procedência",
  "Atendimento personalizado",
  "As principais marcas em um só lugar",
] as const;

/** days: 0 = domingo … 6 = sábado */
export const openingHours = [
  { days: [1, 2, 3, 4], label: "Segunda a quinta", hours: "9h – 16h" },
  { days: [5], label: "Sexta", hours: "9h – 19h" },
  { days: [6], label: "Sábado", hours: "9h – 13h" },
  { days: [0], label: "Domingo", hours: "Fechado", closed: true },
] as const;
