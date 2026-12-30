import type { GarmentSilhouette } from '../three/garmentModels';
import type { FabricWeave } from '../three/proceduralTextures';

export interface ProductVariantColor {
  name: string;
  hex: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  subtitle: string;
  gender: 'men' | 'women';
  category:
    | 'traditional'
    | 'formal'
    | 'casual'
    | 'western'
    | 'luxury'
    | 'seasonal';
  subType: string;
  collection: string;
  pricePkr: number;
  image: string | null;
  swatchPosterTone?: {
    bg: string;
    accent: string;
    pattern: 'weave' | 'arch' | 'diamond' | 'stripe';
  };
  silhouette: GarmentSilhouette;
  weave: FabricWeave;
  colors: ProductVariantColor[];
  sizes: string[];
  fabric: string;
  care: string;
  description: string;
  craftNotes: string;
  stock: number;
  isNew?: boolean;
  isBestSeller?: boolean;
  featured?: boolean;
}

export const HERO_IMAGE = '/src/assets/images/hero_zarka_atelier_1798630196977.jpg';

export const PRODUCTS: Product[] = [
  {
    id: 'zrk-ivory-sherwani',
    sku: 'ZRK-M-014',
    name: 'Badshahi Ivory Raw Silk Sherwani',
    subtitle: 'Hand-couched antique zari collar & waistcoat set',
    gender: 'men',
    category: 'traditional',
    subType: 'Sherwani & Waistcoat',
    collection: 'Lahore Nocturne',
    pricePkr: 48500,
    image: '/src/assets/images/mens_ivory_sherwani_1798630197062.jpg',
    silhouette: 'sherwani',
    weave: 'raw-silk',
    colors: [
      { name: 'Chalk Ivory', hex: '#EDE7DA' },
      { name: 'Obsidian Slate', hex: '#1E1F21' },
      { name: 'Sandstone Khaki', hex: '#B9A489' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    fabric: '100% Pure Raw Silk with Bemberg lining',
    care: 'Specialist dry clean only. Store in breathable cotton garment bag.',
    description:
      'Cut in our signature structured silhouette in Lahore, the Badshahi Sherwani pairs slubbed pure raw silk with restrained antique gold zardozi along the mandarin collar, placket, and cuffs.',
    craftNotes: '18 hours of hand-guided zardozi embroidery on a wooden adda frame.',
    stock: 9,
    isNew: true,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'zrk-emerald-peshwas',
    sku: 'ZRK-W-021',
    name: 'Shalimar Emerald Silk Ensemble',
    subtitle: 'Embroidered raw silk kameez & sheer organza dupatta',
    gender: 'women',
    category: 'luxury',
    subType: 'Formal Eastern',
    collection: 'Garden Reverie',
    pricePkr: 36900,
    image: '/src/assets/images/womens_emerald_peshwas_1798630197122.jpg',
    silhouette: 'peshwas',
    weave: 'raw-silk',
    colors: [
      { name: 'Forest Emerald', hex: '#134A3C' },
      { name: 'Deep Teal', hex: '#15474F' },
      { name: 'Antique Gold', hex: '#8E6D36' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    fabric: 'Pure Mulberry Raw Silk kameez with hand-finished silk organza dupatta',
    care: 'Dry clean only. Steam lightly from reverse side.',
    description:
      'Inspired by twilight reflections across Mughal garden pavilions, this emerald three-piece features fine geometric border work, a softly flared cut, and a translucent organza dupatta.',
    craftNotes: 'Delicate tilla & kora scalloped edging hand-stitched along all four dupatta borders.',
    stock: 6,
    isNew: true,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'zrk-charcoal-prince-coat',
    sku: 'ZRK-M-032',
    name: 'Clifton Charcoal Prince Coat',
    subtitle: 'Tailored wool-silk band-collar blazer with brass hardware',
    gender: 'men',
    category: 'formal',
    subType: 'Jackets & Blazers',
    collection: 'Modern Atelier',
    pricePkr: 32500,
    image: '/src/assets/images/mens_charcoal_blazer_1798630197976.jpg',
    silhouette: 'jacket',
    weave: 'wool-silk',
    colors: [
      { name: 'Charcoal Flannel', hex: '#383A3D' },
      { name: 'Midnight Navy', hex: '#1E2534' },
      { name: 'Espresso Wool', hex: '#362A24' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    fabric: 'Italian wool-silk blend (70/30) with brushed brass buttons',
    care: 'Dry clean only. Hang on wide contoured shoulder hanger.',
    description:
      'Engineered to bridge boardroom sharpness and festive evening wear, the Clifton Prince Coat pairs effortlessly over both crisp black kurtas and fine merino turtlenecks.',
    craftNotes: 'Half-canvas chest construction for natural drape and long-term shoulder shape.',
    stock: 11,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'zrk-burgundy-velvet',
    sku: 'ZRK-W-045',
    name: 'Maharani Oxblood Velvet Shawl Set',
    subtitle: 'Micro-velvet heirloom shawl over ivory silk kurta & trouser',
    gender: 'women',
    category: 'seasonal',
    subType: 'Winter Luxury',
    collection: 'Winter Edit',
    pricePkr: 44000,
    image: '/src/assets/images/womens_burgundy_velvet_1798630198638.jpg',
    silhouette: 'peshwas',
    weave: 'velvet',
    colors: [
      { name: 'Oxblood Burgundy', hex: '#4B151E' },
      { name: 'Ink Plum', hex: '#321E33' },
      { name: 'Pine Noir', hex: '#192F29' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    fabric: 'Plush 9000-grade micro-velvet shawl with raw silk base suit',
    care: 'Dry clean only. Avoid direct iron contact on velvet pile.',
    description:
      'A winter centerpiece built around a generously proportioned oxblood micro-velvet shawl finished with botanical antique gold borders, balanced by a serene chalk-ivory raw silk suit.',
    craftNotes: 'Mughal floral border motifs crafted with matte dabka and metallic thread.',
    stock: 4,
    isNew: true,
    featured: true,
  },
  {
    id: 'zrk-ivory-pret',
    sku: 'ZRK-W-058',
    name: 'Margalla Tonal Cotton-Lawn Set',
    subtitle: 'Minimalist embroidered daytime kurta & straight trouser',
    gender: 'women',
    category: 'casual',
    subType: 'Eastern Wear',
    collection: 'Everyday Form',
    pricePkr: 14500,
    image: '/src/assets/images/womens_ivory_pret_1798630198353.jpg',
    silhouette: 'kurta',
    weave: 'lawn',
    colors: [
      { name: 'Alabaster Ivory', hex: '#F0ECE3' },
      { name: 'Warm Sage', hex: '#8F9B8C' },
      { name: 'Mist Grey', hex: '#B9BAB5' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fabric: 'Combed long-staple Pakistani cotton-lawn (100%)',
    care: 'Gentle cold machine wash or hand wash. Line dry in shade.',
    description:
      'Breathable summer elegance refined down to its essentials. Features crisp tonal geometric threadwork down the placket, concealed buttons, and ankle-skimming tailored trousers.',
    craftNotes: 'Woven in Faisalabad using breathable high-twist cotton yarns for peak humidity.',
    stock: 22,
    isNew: true,
    isBestSeller: true,
    featured: true,
  },
  {
    id: 'zrk-obsidian-sherwani-coat',
    sku: 'ZRK-M-063',
    name: 'Nocturne Black Raw Silk Jacket',
    subtitle: 'Embroidered cuff evening sherwani jacket',
    gender: 'men',
    category: 'formal',
    subType: 'Traditional Formal',
    collection: 'Lahore Nocturne',
    pricePkr: 41000,
    image: '/src/assets/images/hero_zarka_atelier_1798630196977.jpg',
    silhouette: 'sherwani',
    weave: 'raw-silk',
    colors: [
      { name: 'Obsidian Black', hex: '#191918' },
      { name: 'Gunmetal Olive', hex: '#3B4036' },
      { name: 'Deep Bronze', hex: '#524031' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    fabric: 'Heavyweight matka raw silk with satin interior lining',
    care: 'Dry clean only.',
    description:
      'Seen in our Lahore Nocturne campaign, this razor-clean black raw silk jacket concentrates intricate antique brass embroidery solely at the collar and cuffs for unmistakable modern poise.',
    craftNotes: 'Matched hand-cast antique brass buttons along the concealed center closure.',
    stock: 7,
    isNew: true,
    featured: true,
  },
  {
    id: 'zrk-indigo-kurta',
    sku: 'ZRK-M-071',
    name: 'Indus Handloom Cotton Kurta',
    subtitle: 'Relaxed band-collar everyday kurta with tonal placket',
    gender: 'men',
    category: 'casual',
    subType: 'Shirts & Kurtas',
    collection: 'Everyday Form',
    pricePkr: 8900,
    image: null,
    swatchPosterTone: { bg: '#222D3D', accent: '#C8A56C', pattern: 'weave' },
    silhouette: 'kurta',
    weave: 'lawn',
    colors: [
      { name: 'Deep Indigo', hex: '#222D3D' },
      { name: 'Raw Linen', hex: '#D6CCBC' },
      { name: 'Slate Charcoal', hex: '#343638' },
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    fabric: '100% Organic Handloom Cotton',
    care: 'Cold wash separately with mild detergent.',
    description:
      'A crisp daily staple tailored with generous side slits, breathable weave, and tonal topstitching. Designed for Pakistani summers and smart-casual office Fridays.',
    craftNotes: 'Natural pre-washed enzyme finish prevents shrinkage and softens with every wear.',
    stock: 30,
    isBestSeller: true,
  },
  {
    id: 'zrk-sand-trousers',
    sku: 'ZRK-M-078',
    name: 'Civic Pleated Tailored Trousers',
    subtitle: 'High-twist tropical wool slim-straight dress trouser',
    gender: 'men',
    category: 'western',
    subType: 'Trousers',
    collection: 'Modern Atelier',
    pricePkr: 11200,
    image: null,
    swatchPosterTone: { bg: '#B7AA96', accent: '#231F1B', pattern: 'stripe' },
    silhouette: 'jacket',
    weave: 'wool-silk',
    colors: [
      { name: 'Limestone Sand', hex: '#B7AA96' },
      { name: 'Anthracite', hex: '#2A2C2E' },
      { name: 'Espresso', hex: '#3B2F27' },
    ],
    sizes: ['30', '32', '34', '36', '38'],
    fabric: 'Breathable tropical wool blend with crisp drape',
    care: 'Dry clean or cool steam press.',
    description:
      'Clean single-pleat front trousers with side adjusters for a belt-free modern waistline, equally sharp tucked under an oxford shirt or paired with a kurta.',
    craftNotes: 'Reinforced horn buttons and breathable cotton pocketing.',
    stock: 18,
  },
  {
    id: 'zrk-obsidian-tee',
    sku: 'ZRK-M-082',
    name: 'Atelier Heavyweight Pima T-Shirt',
    subtitle: '240 GSM combed cotton crew neck',
    gender: 'men',
    category: 'casual',
    subType: 'T-Shirts',
    collection: 'Everyday Form',
    pricePkr: 4800,
    image: null,
    swatchPosterTone: { bg: '#1B1A18', accent: '#A67332', pattern: 'diamond' },
    silhouette: 'kurta',
    weave: 'lawn',
    colors: [
      { name: 'Carbon Black', hex: '#1B1A18' },
      { name: 'Chalk White', hex: '#F2F0EC' },
      { name: 'Stone Olive', hex: '#5E6353' },
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    fabric: '240 GSM Long-Staple Pima Cotton',
    care: 'Machine wash cold inside out.',
    description:
      'Boxy-tailored heavyweight jersey with a structured ribbed neckline that retains its shape wash after wash. Built as the foundation layer under blazers and overshirts.',
    craftNotes: 'Double-needle hem stitching for crisp minimalist structure.',
    stock: 42,
    isNew: true,
  },
  {
    id: 'zrk-saffron-silk-wrap',
    sku: 'ZRK-W-090',
    name: 'Zari Burnished Gold Evening Coat',
    subtitle: 'Open-front western fusion raw silk trench coat',
    gender: 'women',
    category: 'western',
    subType: 'Western Wear',
    collection: 'Modern Atelier',
    pricePkr: 28500,
    image: null,
    swatchPosterTone: { bg: '#7D5830', accent: '#F3DFB5', pattern: 'arch' },
    silhouette: 'jacket',
    weave: 'raw-silk',
    colors: [
      { name: 'Burnished Brass', hex: '#7D5830' },
      { name: 'Graphite Black', hex: '#1F1E1C' },
      { name: 'Warm Camel', hex: '#A88966' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    fabric: 'Structured raw silk outer with silk charmeuse lining',
    care: 'Dry clean only.',
    description:
      'A sleek contemporary outer layer designed to drape over monochromatic wide-leg trousers or tailored eastern separates for gallery openings and evening dinners.',
    craftNotes: 'Concealed magnetic cuff tabs and tonal French interior seams.',
    stock: 8,
    isNew: true,
  },
  {
    id: 'zrk-midnight-formal',
    sku: 'ZRK-W-095',
    name: 'Raat Midnight Velvet Peshwas',
    subtitle: 'Sculpted bodice formal gown with fine gold trim',
    gender: 'women',
    category: 'formal',
    subType: 'Formal Wear',
    collection: 'Lahore Nocturne',
    pricePkr: 52000,
    image: null,
    swatchPosterTone: { bg: '#15202E', accent: '#D5AA66', pattern: 'arch' },
    silhouette: 'peshwas',
    weave: 'velvet',
    colors: [
      { name: 'Midnight Indigo', hex: '#15202E' },
      { name: 'Charcoal Obsidian', hex: '#1A1A1A' },
      { name: 'Wine Velvet', hex: '#471B24' },
    ],
    sizes: ['XS', 'S', 'M', 'L'],
    fabric: 'Stretch micro-velvet bodice with silk-lined kalidar skirt',
    care: 'Dry clean only.',
    description:
      'Twelve hand-joined panels create fluid architectural volume with every step, finished with a whisper-thin antique gold neckline and sweeping sleeves.',
    craftNotes: 'Hand-pressed interior panel seams preserve crisp silhouette flow.',
    stock: 5,
    isBestSeller: true,
  },
  {
    id: 'zrk-stone-coord',
    sku: 'ZRK-W-099',
    name: 'Karachi Breeze Linen Co-ord',
    subtitle: 'Two-piece relaxed shirt and wide-leg trouser set',
    gender: 'women',
    category: 'seasonal',
    subType: 'Seasonal Pret',
    collection: 'Everyday Form',
    pricePkr: 12900,
    image: null,
    swatchPosterTone: { bg: '#C6BFAE', accent: '#2E2B26', pattern: 'weave' },
    silhouette: 'kurta',
    weave: 'lawn',
    colors: [
      { name: 'Warm Stone', hex: '#C6BFAE' },
      { name: 'Muted Terracotta', hex: '#94624D' },
      { name: 'Olive Ash', hex: '#63685A' },
    ],
    sizes: ['XS', 'S', 'M', 'L', 'XL'],
    fabric: 'European flax-cotton blend (55% linen / 45% cotton)',
    care: 'Cold gentle wash, steam while slightly damp.',
    description:
      'Effortlessly tailored coastal comfort featuring dropped shoulders, mother-of-pearl buttons, and breezy ankle-length trousers tailored for warm days.',
    craftNotes: 'Breathable garment-washed weave softens naturally with wear.',
    stock: 19,
  },
];

export const PAKISTAN_CITIES = [
  'Lahore',
  'Karachi',
  'Islamabad',
  'Rawalpindi',
  'Faisalabad',
  'Multan',
  'Peshawar',
  'Quetta',
  'Sialkot',
  'Gujranwala',
  'Hyderabad',
  'Bahawalpur',
  'Abbottabad',
];

export function formatPkr(amount: number): string {
  return `PKR ${amount.toLocaleString('en-PK')}`;
}
