import type { Product, ProductCategory } from "@/types/product";

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  "Audio",
  "Workspace",
  "Home",
];

export const PRODUCTS: Product[] = [
  {
    id: "prod_solis_anc",
    slug: "solis-anc-headphones",
    name: "Solis Over-Ear Headphones",
    subtitle: "Active noise cancellation · 42h battery",
    category: "Audio",
    price: 329,
    description:
      "Machined from bead-blasted aluminum and finished with supple lambskin cushions, Solis delivers balanced studio acoustics and adaptive noise cancellation engineered for long listening sessions.",
    details: [
      "Custom 40mm neodymium drivers tuned for natural midrange clarity",
      "Adaptive hybrid active noise cancellation with transparency mode",
      "42-hour battery life with USB-C fast charging (10 min = 5 hours)",
      "Multipoint Bluetooth 5.4 pairing across two active devices",
    ],
    specs: [
      { label: "Weight", value: "276 g" },
      { label: "Drivers", value: "40 mm dynamic" },
      { label: "Connectivity", value: "Bluetooth 5.4 / USB-C / 3.5 mm" },
      { label: "Materials", value: "Anodized aluminum, lambskin, memory foam" },
      { label: "Warranty", value: "2-year limited warranty" },
    ],
    variants: [
      {
        id: "var_solis_silver",
        name: "Silver / Charcoal",
        colorHex: "#C7C8C4",
        sku: "NRU-SOL-SLV",
      },
      {
        id: "var_solis_graphite",
        name: "Graphite / Obsidian",
        colorHex: "#3C3D3B",
        sku: "NRU-SOL-GRP",
      },
    ],
    image: "/images/solis-headphones.jpg",
    imageAlt: "Solis wireless over-ear headphones in brushed aluminum and charcoal leather",
    gallery: [
      {
        src: "/images/solis-headphones.jpg",
        alt: "Solis wireless over-ear headphones three-quarter studio view",
      },
      {
        src: "/images/hero-editorial.jpg",
        alt: "Solis headphones styled on a travertine table alongside stoneware pitcher",
      },
    ],
    badge: "Bestseller",
    inStock: true,
    rating: 4.9,
    reviewCount: 148,
    featured: true,
  },
  {
    id: "prod_koda_speaker",
    slug: "koda-studio-speaker",
    name: "Koda Studio Speaker",
    subtitle: "Acoustic wool wrap · AirPlay 2 & Bluetooth",
    category: "Audio",
    price: 249,
    description:
      "A compact architectural speaker upholstered in woven Danish wool with a precision-knurled aluminum rotary dial. Designed to fill quiet rooms with warm, omnidirectional sound.",
    details: [
      "Dual-driver acoustic array with dedicated passive bass radiator",
      "Precision CNC-machined top volume dial with tactile detents",
      "Seamless Wi-Fi AirPlay 2, Spotify Connect, and Bluetooth 5.3",
      "Removable acoustic wool sleeve for effortless long-term care",
    ],
    specs: [
      { label: "Dimensions", value: "118 × 118 × 210 mm" },
      { label: "Output", value: "45 W Class-D amplification" },
      { label: "Frequency Range", value: "48 Hz – 22 kHz" },
      { label: "Finish", value: "Oatmeal wool / brushed aluminum" },
      { label: "Power", value: "Braided AC cable included" },
    ],
    variants: [
      {
        id: "var_koda_oat",
        name: "Oatmeal Wool",
        colorHex: "#D4CCBE",
        sku: "NRU-KOD-OAT",
      },
      {
        id: "var_koda_stone",
        name: "Warm Stone",
        colorHex: "#9C988F",
        sku: "NRU-KOD-STN",
      },
    ],
    image: "/images/koda-speaker.jpg",
    imageAlt: "Koda compact wireless bookshelf speaker wrapped in oatmeal wool fabric",
    badge: "New",
    inStock: true,
    rating: 4.8,
    reviewCount: 64,
    featured: true,
  },
  {
    id: "prod_echo_earbuds",
    slug: "echo-ceramic-earbuds",
    name: "Echo Ceramic Earbuds",
    subtitle: "Matte acoustic shell · Wireless charging",
    category: "Audio",
    price: 179,
    description:
      "Sculpted to sit flush in the ear with zero pressure, Echo combines a soft-touch ceramic-coated shell with balanced sound and a pocketable pebble charging case.",
    details: [
      "Soft-matte pebble case supporting Qi wireless and USB-C charging",
      "Dual beamforming microphones for crisp voice calls outdoors",
      "IPX4 sweat and light rain resistance for everyday commuting",
      "Includes four sizes of medical-grade silicone ear tips",
    ],
    specs: [
      { label: "Battery", value: "8 h earbuds / 30 h with case" },
      { label: "Drivers", value: "11 mm composite diaphragm" },
      { label: "Water Resistance", value: "IPX4 rated" },
      { label: "Case Weight", value: "42 g" },
      { label: "Connectivity", value: "Bluetooth 5.3" },
    ],
    variants: [
      {
        id: "var_echo_ivory",
        name: "Matte Ivory",
        colorHex: "#EAE5DA",
        sku: "NRU-ECH-IVR",
      },
      {
        id: "var_echo_sand",
        name: "Desert Sand",
        colorHex: "#C9BCA8",
        sku: "NRU-ECH-SND",
      },
    ],
    image: "/images/echo-earbuds.jpg",
    imageAlt: "Echo matte ivory wireless earbuds inside sculpted pebble charging case",
    inStock: true,
    rating: 4.7,
    reviewCount: 92,
    featured: true,
  },
  {
    id: "prod_forma_lamp",
    slug: "forma-task-lamp",
    name: "Forma Task Lamp",
    subtitle: "Articulated arm · Brushed brass pivot",
    category: "Workspace",
    price: 185,
    compareAtPrice: 210,
    description:
      "An ultra-slim architectural desk lamp pairing matte powder-coated aluminum with a solid brushed brass friction hinge. Delivers glare-free warm-to-daylight illumination.",
    details: [
      "High-CRI (95+) linear LED array reduces eye strain during late work",
      "Touch-sensitive dimming bar with three calibrated color temperatures",
      "Weighted steel base keeps the footprint compact and stable",
      "Precision friction hinge holds position smoothly without exposed springs",
    ],
    specs: [
      { label: "Height", value: "440 mm extended" },
      { label: "Color Temp", value: "2700K / 3500K / 4500K" },
      { label: "Brightness", value: "620 lumens max" },
      { label: "CRI", value: "95+ natural rendering" },
      { label: "Materials", value: "Powder-coated aluminum, solid brass" },
    ],
    variants: [
      {
        id: "var_forma_obsidian",
        name: "Obsidian / Brass",
        colorHex: "#262625",
        sku: "NRU-FRM-OBS",
      },
      {
        id: "var_forma_anodized",
        name: "Raw Silver",
        colorHex: "#BCBEBB",
        sku: "NRU-FRM-SLV",
      },
    ],
    image: "/images/forma-lamp.jpg",
    imageAlt: "Forma minimalist articulated LED desk lamp in matte black with brass joint",
    gallery: [
      {
        src: "/images/forma-lamp.jpg",
        alt: "Forma matte black task lamp studio profile",
      },
      {
        src: "/images/editorial-workbench.jpg",
        alt: "Forma desk lamp illuminating an oak workbench in morning light",
      },
    ],
    badge: "Bestseller",
    inStock: true,
    rating: 4.9,
    reviewCount: 203,
    featured: true,
  },
  {
    id: "prod_mono_keyboard",
    slug: "mono-75-keyboard",
    name: "Mono 75 Mechanical Keyboard",
    subtitle: "CNC aluminum · Hot-swappable tactile switches",
    category: "Workspace",
    price: 215,
    description:
      "A compact 75% mechanical keyboard machined from a single block of recycled aluminum. Gasket-mounted acoustics and muted stone PBT keycaps deliver calm, deliberate typing.",
    details: [
      "Gasket-mounted plate with layered acoustic silicone dampening",
      "Hot-swappable 5-pin PCB compatible with standard MX switches",
      "Tri-mode connectivity: USB-C wired, 2.4 GHz wireless, and Bluetooth",
      "Mac and Windows keycap legends included in the box",
    ],
    specs: [
      { label: "Layout", value: "75% compact (84 keys)" },
      { label: "Weight", value: "1,420 g" },
      { label: "Switches", value: "Noru Quiet Tactile (lubed)" },
      { label: "Keycaps", value: "Dye-sub PBT, matte profile" },
      { label: "Battery", value: "4,000 mAh rechargeable" },
    ],
    variants: [
      {
        id: "var_mono_stone",
        name: "Silver / Stone",
        colorHex: "#CFCBC2",
        sku: "NRU-MNO-STN",
      },
      {
        id: "var_mono_slate",
        name: "Silver / Slate",
        colorHex: "#555755",
        sku: "NRU-MNO-SLT",
      },
    ],
    image: "/images/mono-keyboard.jpg",
    imageAlt: "Mono 75 mechanical keyboard with anodized silver frame and neutral stone keycaps",
    gallery: [
      {
        src: "/images/mono-keyboard.jpg",
        alt: "Mono 75 mechanical keyboard three-quarter studio view",
      },
      {
        src: "/images/editorial-workbench.jpg",
        alt: "Aluminum keyboard styled on an oak studio desk",
      },
    ],
    badge: "New",
    inStock: true,
    rating: 4.8,
    reviewCount: 77,
    featured: true,
  },
  {
    id: "prod_sora_notebook",
    slug: "sora-linen-notebook",
    name: "Sora Linen Notebook",
    subtitle: "Japanese bookcloth · 120 gsm archival paper",
    category: "Workspace",
    price: 38,
    description:
      "Hardbound in tactile oatmeal bookcloth with thread-sewn lay-flat binding. Filled with fountain-pen-friendly cream paper subtly printed with a 5 mm dot grid.",
    details: [
      "192 numbered pages of acid-free 120 gsm Japanese cream stock",
      "Smyth-sewn binding opens completely flat on any desk surface",
      "Woven cotton ribbon bookmark and gusseted rear storage pocket",
      "Minimal blind-debossed spine for clean shelf organization",
    ],
    specs: [
      { label: "Format", value: "A5 (148 × 210 mm)" },
      { label: "Pages", value: "192 pages, 5 mm dot grid" },
      { label: "Paper", value: "120 gsm archival ivory" },
      { label: "Cover", value: "Oatmeal woven linen board" },
    ],
    variants: [
      {
        id: "var_sora_oatmeal",
        name: "Oatmeal Linen",
        colorHex: "#DFDAD0",
        sku: "NRU-SRA-OAT",
      },
      {
        id: "var_sora_charcoal",
        name: "Charcoal Linen",
        colorHex: "#434340",
        sku: "NRU-SRA-CHR",
      },
    ],
    image: "/images/sora-notebook.jpg",
    imageAlt: "Sora hardcover linen notebook resting on a sunlit oak workbench",
    gallery: [
      {
        src: "/images/sora-notebook.jpg",
        alt: "Sora linen notebook in warm morning light",
      },
      {
        src: "/images/editorial-workbench.jpg",
        alt: "Sora notebook paired with desk lamp and ceramic mug",
      },
    ],
    inStock: true,
    rating: 4.8,
    reviewCount: 112,
    featured: true,
  },
  {
    id: "prod_vessel_pitcher",
    slug: "vessel-stoneware-pitcher",
    name: "Vessel Stoneware Pitcher",
    subtitle: "Wheel-thrown ceramic · Speckled matte glaze",
    category: "Home",
    price: 84,
    description:
      "Thrown in small batches from iron-rich speckled stoneware and dipped in a satin bone glaze. Shaped with a tapered lip for clean pouring of water, iced tea, or filter coffee.",
    details: [
      "Individually wheel-thrown — subtle speckle variations make each unique",
      "Comfortably contoured handle stays balanced when full",
      "Food-safe matte exterior glaze with sealed high-gloss interior",
      "Dishwasher safe; hand washing recommended to preserve satin finish",
    ],
    specs: [
      { label: "Capacity", value: "900 ml (30 oz)" },
      { label: "Height", value: "178 mm" },
      { label: "Diameter", value: "110 mm base" },
      { label: "Material", value: "High-fired speckled stoneware" },
    ],
    variants: [
      {
        id: "var_vessel_cream",
        name: "Speckled Cream",
        colorHex: "#E6DFD2",
        sku: "NRU-VSL-CRM",
      },
      {
        id: "var_vessel_ash",
        name: "Ash Gray",
        colorHex: "#A8A59E",
        sku: "NRU-VSL-ASH",
      },
    ],
    image: "/images/vessel-pitcher.jpg",
    imageAlt: "Vessel speckled cream stoneware pitcher on a travertine table",
    gallery: [
      {
        src: "/images/vessel-pitcher.jpg",
        alt: "Vessel speckled stoneware pitcher close-up view",
      },
      {
        src: "/images/hero-editorial.jpg",
        alt: "Vessel pitcher in minimalist sunlit studio setting",
      },
    ],
    badge: "Limited",
    inStock: true,
    rating: 4.9,
    reviewCount: 41,
    featured: true,
  },
  {
    id: "prod_kiln_mug",
    slug: "kiln-speckled-mug",
    name: "Kiln Speckled Mug",
    subtitle: "Raw clay foot · 340 ml capacity",
    category: "Home",
    price: 32,
    description:
      "An everyday ceramic mug with an unglazed raw clay base that grounds cleanly against timber and stone surfaces. Sized generously for morning pour-overs and loose-leaf tea.",
    details: [
      "Kiln-fired at 1,240°C for exceptional thermal retention and chip resistance",
      "Thick rounded rim shaped for a comfortable sip",
      "Unglazed stoneware foot reveals warm toasted clay flecks",
      "Microwave and dishwasher safe for daily use",
    ],
    specs: [
      { label: "Capacity", value: "340 ml (11.5 oz)" },
      { label: "Height", value: "92 mm" },
      { label: "Weight", value: "310 g" },
      { label: "Material", value: "Speckled stoneware ceramic" },
    ],
    variants: [
      {
        id: "var_kiln_sand",
        name: "Speckled Sand",
        colorHex: "#DCD4C6",
        sku: "NRU-KLN-SND",
      },
      {
        id: "var_kiln_clay",
        name: "Raw Clay",
        colorHex: "#B59C82",
        sku: "NRU-KLN-CLY",
      },
    ],
    image: "/images/kiln-mug.jpg",
    imageAlt: "Kiln speckled ceramic coffee mug resting on a warm oak desk",
    gallery: [
      {
        src: "/images/kiln-mug.jpg",
        alt: "Kiln speckled ceramic mug close-up",
      },
      {
        src: "/images/editorial-workbench.jpg",
        alt: "Kiln mug beside linen notebook on sunlit desk",
      },
    ],
    inStock: true,
    rating: 4.8,
    reviewCount: 89,
    featured: true,
  },
];

export function getAllProducts(): Product[] {
  return PRODUCTS;
}

export function getProductBySlug(slug: string): Product | undefined {
  return PRODUCTS.find((product) => product.slug === slug);
}

export function getProductsByCategory(category: ProductCategory): Product[] {
  return PRODUCTS.filter((product) => product.category === category);
}

export function getRelatedProducts(product: Product, limit = 4): Product[] {
  const sameCategory = PRODUCTS.filter(
    (item) => item.id !== product.id && item.category === product.category
  );
  const others = PRODUCTS.filter(
    (item) => item.id !== product.id && item.category !== product.category
  );
  return [...sameCategory, ...others].slice(0, limit);
}

export function isValidCategory(value: string): value is ProductCategory {
  return PRODUCT_CATEGORIES.includes(value as ProductCategory);
}
