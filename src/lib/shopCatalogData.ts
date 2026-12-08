export interface ShopCategoryItem {
  slug: string;
  name: string;
  description: string;
  icon: string;
  imageUrl: string;
  sortOrder: number;
}

export interface ShopVariantItem {
  sku: string;
  sizeLabel: string;
  paperLabel: string;
  finishLabel: string;
  minQty: number;
  pricePerUnit: number;
  mrpPerUnit: number;
  inStock: boolean;
}

export interface ShopImageItem {
  url: string;
  altText: string;
  sortOrder: number;
}

export interface QuantitySlabItem {
  minQty: number;
  discountPercent: number;
  label: string;
}

export interface ShopProductItem {
  id: string;
  name: string;
  slug: string;
  description: string;
  categorySlug: string;
  basePrice: number;
  mrpPrice: number;
  discountPercent: number;
  minQuantity: number;
  ratingAvg: number;
  ratingCount: number;
  popularityScore: number;
  isTrending: boolean;
  isFeatured: boolean;
  isLaserCut: boolean;
  editorCategory?: string;
  customizerPath?: string;
  specs: {
    widthMm: number;
    heightMm: number;
    bleedMm: number;
    turnaround: string;
  };
  variants: ShopVariantItem[];
  images: ShopImageItem[];
  quantitySlabs: QuantitySlabItem[];
  frequentlyBoughtWith: string[];
}

export interface PincodeZoneItem {
  pincodePrefix: string;
  city: string;
  state: string;
  serviceable: boolean;
  minDays: number;
  maxDays: number;
  shippingFee: number;
  expressAvailable: boolean;
  codAvailable: boolean;
}

export interface PromoCouponItem {
  code: string;
  title: string;
  description: string;
  discountType: "PERCENT" | "FLAT";
  discountValue: number;
  minOrderAmount: number;
  maxDiscount?: number;
  isActive: boolean;
  expiresAt?: string;
}

export interface ShopReviewItem {
  id: string;
  productSlug: string;
  userId?: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  photoUrls: string[];
  verifiedPurchase: boolean;
  helpfulCount: number;
  status: "PENDING" | "APPROVED" | "REJECTED";
  createdAt: string;
}

export interface DealBannerItem {
  id: string;
  title: string;
  subtitle: string;
  badge?: string;
  ctaText: string;
  ctaHref: string;
  imageUrl?: string;
  discountTag?: string;
  endsAt?: string;
  placement: "HERO" | "DEAL_OF_DAY" | "FESTIVAL";
  isActive: boolean;
  sortOrder: number;
}

export const SHOP_CATEGORIES: ShopCategoryItem[] = [
  {
    slug: "wedding-cards",
    name: "Wedding Cards",
    description: "Royal foil-stamped suites, laser-cut invitations & ceremonial inserts",
    icon: "Sparkles",
    imageUrl: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=800&q=80",
    sortOrder: 1,
  },
  {
    slug: "visiting-cards",
    name: "Visiting Cards",
    description: "400–600 GSM cotton, velvet matte, spot UV & letterpress business cards",
    icon: "Layers",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=800&q=80",
    sortOrder: 2,
  },
  {
    slug: "certificates",
    name: "Certificates",
    description: "Parchment, linen & gold-foil embossed institutional certificates",
    icon: "ShieldCheck",
    imageUrl: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80",
    sortOrder: 3,
  },
  {
    slug: "banners",
    name: "Banners & Brochures",
    description: "Tri-fold brochures, standees & high-res event flex/fabric banners",
    icon: "Printer",
    imageUrl: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=800&q=80",
    sortOrder: 4,
  },
  {
    slug: "stickers",
    name: "Stickers & Labels",
    description: "Die-cut vinyl, waterproof product labels & metallic gold seals",
    icon: "Tag",
    imageUrl: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=800&q=80",
    sortOrder: 5,
  },
  {
    slug: "packaging-boxes",
    name: "Packaging Boxes",
    description: "3D custom rigid boxes, magnetic gift boxes & sweet/dry-fruit boxes",
    icon: "Box",
    imageUrl: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=80",
    sortOrder: 6,
  },
  {
    slug: "laser-cut-items",
    name: "Laser-Cut Items",
    description: "Custom metallic name plates (Gold, Silver, Copper, Pink) & acrylic signage",
    icon: "Scissors",
    imageUrl: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
    sortOrder: 7,
  },
  {
    slug: "envelopes",
    name: "Envelopes",
    description: "Deckle-edge, wax-seal & lined ceremonial shagun & invitation envelopes",
    icon: "Mail",
    imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
    sortOrder: 8,
  },
];

const DEFAULT_SLABS: QuantitySlabItem[] = [
  { minQty: 100, discountPercent: 5, label: "Buy 100+, save 5%" },
  { minQty: 250, discountPercent: 10, label: "Buy 250+, save 10%" },
  { minQty: 500, discountPercent: 15, label: "Buy 500+, save 15%" },
  { minQty: 1000, discountPercent: 25, label: "Buy 1000+, save 25%" },
];

export const SHOP_PRODUCTS: ShopProductItem[] = [
  {
    id: "sp-1",
    name: "Royal Mysore Gold Foil Wedding Suite",
    slug: "royal-mysore-gold-foil-wedding-suite",
    description: "Hand-crafted 500 GSM ivory cotton wedding card with 24K metallic gold foil stamping, matching lined envelope, and RSVP insert.",
    categorySlug: "wedding-cards",
    basePrice: 85,
    mrpPrice: 110,
    discountPercent: 23,
    minQuantity: 50,
    ratingAvg: 4.9,
    ratingCount: 142,
    popularityScore: 99,
    isTrending: true,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "WEDDING_CARD",
    specs: { widthMm: 127, heightMm: 178, bleedMm: 3, turnaround: "3-4 Days" },
    variants: [
      { sku: "WC-MYS-5X7-COT-GLD", sizeLabel: "5x7 in", paperLabel: "500 GSM Cotton", finishLabel: "Gold Foil", minQty: 50, pricePerUnit: 85, mrpPerUnit: 110, inStock: true },
      { sku: "WC-MYS-6X9-VEL-GLD", sizeLabel: "6x9 in", paperLabel: "450 GSM Velvet", finishLabel: "Gold Foil + Emboss", minQty: 50, pricePerUnit: 105, mrpPerUnit: 135, inStock: true },
      { sku: "WC-MYS-5X7-TEX-COP", sizeLabel: "5x7 in", paperLabel: "400 GSM Textured", finishLabel: "Copper Foil", minQty: 50, pricePerUnit: 78, mrpPerUnit: 98, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1000&q=80", altText: "Royal Mysore Gold Foil Wedding Suite front view", sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80", altText: "Matching lined envelope detail", sortOrder: 1 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["deckle-edge-wax-seal-envelopes", "metallic-gold-crest-sticker-seals"],
  },
  {
    id: "sp-2",
    name: "Lotus Laser-Cut Gatefold Wedding Card",
    slug: "lotus-laser-cut-gatefold-wedding-card",
    description: "Intricate CO2 laser-cut lotus gatefold jacket in pearl shimmer board with customizable inner ceremony card.",
    categorySlug: "wedding-cards",
    basePrice: 120,
    mrpPrice: 150,
    discountPercent: 20,
    minQuantity: 50,
    ratingAvg: 4.8,
    ratingCount: 89,
    popularityScore: 95,
    isTrending: true,
    isFeatured: true,
    isLaserCut: true,
    editorCategory: "WEDDING_CARD",
    specs: { widthMm: 140, heightMm: 200, bleedMm: 3, turnaround: "4-5 Days" },
    variants: [
      { sku: "WC-LOT-5X8-SHM-LSR", sizeLabel: "5.5x8 in", paperLabel: "350 GSM Pearl Shimmer", finishLabel: "Laser Cut + Gold Foil", minQty: 50, pricePerUnit: 120, mrpPerUnit: 150, inStock: true },
      { sku: "WC-LOT-5X8-MRN-LSR", sizeLabel: "5.5x8 in", paperLabel: "400 GSM Maroon Suede", finishLabel: "Laser Cut + Velvet", minQty: 50, pricePerUnit: 135, mrpPerUnit: 165, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80", altText: "Lotus Laser-Cut Gatefold Wedding Card", sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1000&q=80", altText: "Inside insert layout", sortOrder: 1 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["deckle-edge-wax-seal-envelopes", "acrylic-wedding-welcome-sign"],
  },
  {
    id: "sp-3",
    name: "Executive 600 GSM Cotton Visiting Cards",
    slug: "executive-600gsm-cotton-visiting-cards",
    description: "Ultra-thick 600 GSM duplexed European cotton visiting cards with crisp letterpress deboss or hot foil edges.",
    categorySlug: "visiting-cards",
    basePrice: 14,
    mrpPrice: 20,
    discountPercent: 30,
    minQuantity: 100,
    ratingAvg: 4.9,
    ratingCount: 310,
    popularityScore: 98,
    isTrending: true,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "VISITING_CARD",
    specs: { widthMm: 89, heightMm: 51, bleedMm: 3, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "VC-EXE-STD-600-MAT", sizeLabel: "89x51 mm", paperLabel: "600 GSM Cotton", finishLabel: "Matte + Gold Foil", minQty: 100, pricePerUnit: 14, mrpPerUnit: 20, inStock: true },
      { sku: "VC-EXE-STD-450-SUV", sizeLabel: "89x51 mm", paperLabel: "450 GSM Velvet", finishLabel: "Spot UV", minQty: 100, pricePerUnit: 11, mrpPerUnit: 15, inStock: true },
      { sku: "VC-EXE-SQR-600-EDG", sizeLabel: "65x65 mm", paperLabel: "600 GSM Cotton", finishLabel: "Gilded Edge", minQty: 100, pricePerUnit: 16, mrpPerUnit: 22, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1000&q=80", altText: "Executive 600 GSM Cotton Visiting Cards", sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?auto=format&fit=crop&w=1000&q=80", altText: "Stacked foil edge visiting cards", sortOrder: 1 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["die-cut-vinyl-brand-stickers", "rigid-magnetic-presentation-box"],
  },
  {
    id: "sp-4",
    name: "Velvet Soft-Touch Spot UV Business Cards",
    slug: "velvet-soft-touch-spot-uv-cards",
    description: "400 GSM art card laminated with silky velvet soft-touch film and raised 3D Spot UV gloss accents on your logo.",
    categorySlug: "visiting-cards",
    basePrice: 8,
    mrpPrice: 12,
    discountPercent: 33,
    minQuantity: 100,
    ratingAvg: 4.7,
    ratingCount: 196,
    popularityScore: 92,
    isTrending: false,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "VISITING_CARD",
    specs: { widthMm: 89, heightMm: 51, bleedMm: 3, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "VC-VEL-STD-400-SUV", sizeLabel: "89x51 mm", paperLabel: "400 GSM Velvet", finishLabel: "3D Spot UV", minQty: 100, pricePerUnit: 8, mrpPerUnit: 12, inStock: true },
      { sku: "VC-VEL-STD-400-SLV", sizeLabel: "89x51 mm", paperLabel: "400 GSM Velvet", finishLabel: "Silver Foil", minQty: 100, pricePerUnit: 10, mrpPerUnit: 14, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1572044162444-ad60f128bdea?auto=format&fit=crop&w=1000&q=80", altText: "Velvet Soft-Touch Spot UV Business Cards", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["corporate-trifold-brochures"],
  },
  {
    id: "sp-5",
    name: "A4 Archival Parchment Certificates",
    slug: "a4-archival-parchment-certificates",
    description: "Official academic, corporate, and award certificates printed on 300 GSM archival parchment with optional gold foil crest.",
    categorySlug: "certificates",
    basePrice: 32,
    mrpPrice: 45,
    discountPercent: 29,
    minQuantity: 25,
    ratingAvg: 4.9,
    ratingCount: 118,
    popularityScore: 88,
    isTrending: false,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "CERTIFICATE",
    specs: { widthMm: 297, heightMm: 210, bleedMm: 3, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "CR-ARC-A4-300-GLD", sizeLabel: "A4 (297x210 mm)", paperLabel: "300 GSM Parchment", finishLabel: "Gold Foil Seal", minQty: 25, pricePerUnit: 32, mrpPerUnit: 45, inStock: true },
      { sku: "CR-ARC-A4-350-MAT", sizeLabel: "A4 (297x210 mm)", paperLabel: "350 GSM Linen", finishLabel: "Matte Emboss", minQty: 25, pricePerUnit: 28, mrpPerUnit: 38, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1000&q=80", altText: "A4 Archival Parchment Certificates", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["metallic-gold-crest-sticker-seals", "deckle-edge-wax-seal-envelopes"],
  },
  {
    id: "sp-6",
    name: "Embossed University & Award Diploma",
    slug: "embossed-university-award-diploma",
    description: "Heavyweight 350 GSM ivory textured certificate stock with custom blind-embossed institutional seal.",
    categorySlug: "certificates",
    basePrice: 38,
    mrpPrice: 50,
    discountPercent: 24,
    minQuantity: 25,
    ratingAvg: 4.8,
    ratingCount: 64,
    popularityScore: 80,
    isTrending: false,
    isFeatured: false,
    isLaserCut: false,
    editorCategory: "CERTIFICATE",
    specs: { widthMm: 297, heightMm: 210, bleedMm: 3, turnaround: "2-3 Days" },
    variants: [
      { sku: "CR-DIP-A4-350-EMB", sizeLabel: "A4 (297x210 mm)", paperLabel: "350 GSM Textured", finishLabel: "Blind Emboss", minQty: 25, pricePerUnit: 38, mrpPerUnit: 50, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1455390582262-044cdead277a?auto=format&fit=crop&w=1000&q=80", altText: "Embossed University Award Diploma", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["metallic-gold-crest-sticker-seals"],
  },
  {
    id: "sp-7",
    name: "Corporate Tri-Fold Matte Brochures",
    slug: "corporate-trifold-brochures",
    description: "Crisp A4 tri-fold marketing brochures on 250 GSM silk-matte art paper with zero-crack creasing.",
    categorySlug: "banners",
    basePrice: 18,
    mrpPrice: 25,
    discountPercent: 28,
    minQuantity: 100,
    ratingAvg: 4.7,
    ratingCount: 95,
    popularityScore: 85,
    isTrending: false,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "BOOK_COVER",
    specs: { widthMm: 297, heightMm: 210, bleedMm: 3, turnaround: "2-3 Days" },
    variants: [
      { sku: "BR-TRI-A4-250-MAT", sizeLabel: "A4 Tri-Fold", paperLabel: "250 GSM Silk Art", finishLabel: "Matte Lamination", minQty: 100, pricePerUnit: 18, mrpPerUnit: 25, inStock: true },
      { sku: "BR-TRI-A4-300-GLS", sizeLabel: "A4 Tri-Fold", paperLabel: "300 GSM Art", finishLabel: "Gloss UV", minQty: 100, pricePerUnit: 21, mrpPerUnit: 28, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1586075010923-2dd4570fb338?auto=format&fit=crop&w=1000&q=80", altText: "Corporate Tri-Fold Matte Brochures", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["executive-600gsm-cotton-visiting-cards"],
  },
  {
    id: "sp-8",
    name: "Roll-Up Event Standee Banner (6x3 ft)",
    slug: "roll-up-event-standee-banner",
    description: "High-definition 1440 DPI eco-solvent printed star-flex banner with heavy-duty aluminum retractable stand and carry bag.",
    categorySlug: "banners",
    basePrice: 1450,
    mrpPrice: 1950,
    discountPercent: 26,
    minQuantity: 1,
    ratingAvg: 4.8,
    ratingCount: 77,
    popularityScore: 87,
    isTrending: true,
    isFeatured: false,
    isLaserCut: false,
    editorCategory: "BOOK_COVER",
    specs: { widthMm: 914, heightMm: 1828, bleedMm: 5, turnaround: "24 Hrs" },
    variants: [
      { sku: "BN-STD-6X3-FLX-MAT", sizeLabel: "6x3 ft", paperLabel: "Star-Flex Media", finishLabel: "Matte Anti-Glare", minQty: 1, pricePerUnit: 1450, mrpPerUnit: 1950, inStock: true },
      { sku: "BN-STD-6X3-FAB-MAT", sizeLabel: "6x3 ft", paperLabel: "Canvas Fabric", finishLabel: "Satin Finish", minQty: 1, pricePerUnit: 1850, mrpPerUnit: 2400, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1000&q=80", altText: "Roll-Up Event Standee Banner", sortOrder: 0 },
    ],
    quantitySlabs: [
      { minQty: 2, discountPercent: 8, label: "Buy 2+, save 8%" },
      { minQty: 5, discountPercent: 15, label: "Buy 5+, save 15%" },
    ],
    frequentlyBoughtWith: ["corporate-trifold-brochures"],
  },
  {
    id: "sp-9",
    name: "Die-Cut Waterproof Vinyl Brand Stickers",
    slug: "die-cut-vinyl-brand-stickers",
    description: "Weatherproof, scratch-resistant kiss-cut or die-cut vinyl stickers for packaging boxes, jars, and merch.",
    categorySlug: "stickers",
    basePrice: 6,
    mrpPrice: 10,
    discountPercent: 40,
    minQuantity: 100,
    ratingAvg: 4.9,
    ratingCount: 254,
    popularityScore: 96,
    isTrending: true,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "STICKER",
    specs: { widthMm: 60, heightMm: 60, bleedMm: 2, turnaround: "24 Hrs" },
    variants: [
      { sku: "ST-VNL-60-WHT-MAT", sizeLabel: "60x60 mm", paperLabel: "Waterproof Vinyl", finishLabel: "Matte", minQty: 100, pricePerUnit: 6, mrpPerUnit: 10, inStock: true },
      { sku: "ST-VNL-75-CLR-GLS", sizeLabel: "75x75 mm", paperLabel: "Clear Vinyl", finishLabel: "Gloss", minQty: 100, pricePerUnit: 8, mrpPerUnit: 12, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1611532736597-de2d4265fba3?auto=format&fit=crop&w=1000&q=80", altText: "Die-Cut Waterproof Vinyl Brand Stickers", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["rigid-magnetic-presentation-box", "kraft-corrugated-mailer-box"],
  },
  {
    id: "sp-10",
    name: "Metallic Gold Crest Envelope & Certificate Seals",
    slug: "metallic-gold-crest-sticker-seals",
    description: "Self-adhesive embossed gold & rose-gold foil seals for wedding envelopes, certificates, and luxury hampers.",
    categorySlug: "stickers",
    basePrice: 9,
    mrpPrice: 14,
    discountPercent: 36,
    minQuantity: 100,
    ratingAvg: 4.8,
    ratingCount: 132,
    popularityScore: 90,
    isTrending: false,
    isFeatured: false,
    isLaserCut: false,
    editorCategory: "STICKER",
    specs: { widthMm: 38, heightMm: 38, bleedMm: 2, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "ST-SEL-38-MET-GLD", sizeLabel: "38 mm Circle", paperLabel: "Metallic Foil Stock", finishLabel: "24K Gold Emboss", minQty: 100, pricePerUnit: 9, mrpPerUnit: 14, inStock: true },
      { sku: "ST-SEL-38-MET-ROS", sizeLabel: "38 mm Circle", paperLabel: "Metallic Foil Stock", finishLabel: "Rose Gold", minQty: 100, pricePerUnit: 10, mrpPerUnit: 15, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80", altText: "Metallic Gold Crest Sticker Seals", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["royal-mysore-gold-foil-wedding-suite", "a4-archival-parchment-certificates"],
  },
  {
    id: "sp-11",
    name: "Rigid Magnetic Luxury Presentation Box",
    slug: "rigid-magnetic-presentation-box",
    description: "1200 GSM Kappa greyboard rigid box with concealed magnetic flap, custom wrapper print, and velvet/EVA insert option.",
    categorySlug: "packaging-boxes",
    basePrice: 240,
    mrpPrice: 310,
    discountPercent: 23,
    minQuantity: 25,
    ratingAvg: 4.9,
    ratingCount: 108,
    popularityScore: 94,
    isTrending: true,
    isFeatured: true,
    isLaserCut: false,
    customizerPath: "/customizer/box",
    specs: { widthMm: 220, heightMm: 160, bleedMm: 5, turnaround: "5-6 Days" },
    variants: [
      { sku: "BX-MAG-220-KAP-MAT", sizeLabel: "220x160x80 mm", paperLabel: "1200 GSM Kappa Board", finishLabel: "Matte + Gold Foil", minQty: 25, pricePerUnit: 240, mrpPerUnit: 310, inStock: true },
      { sku: "BX-MAG-280-KAP-VEL", sizeLabel: "280x200x100 mm", paperLabel: "1400 GSM Kappa Board", finishLabel: "Velvet Soft-Touch", minQty: 25, pricePerUnit: 320, mrpPerUnit: 395, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=1000&q=80", altText: "Rigid Magnetic Luxury Presentation Box", sortOrder: 0 },
      { url: "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1000&q=80", altText: "Box ribbon and foil detail", sortOrder: 1 },
    ],
    quantitySlabs: [
      { minQty: 50, discountPercent: 10, label: "Buy 50+, save 10%" },
      { minQty: 100, discountPercent: 15, label: "Buy 100+, save 15%" },
      { minQty: 250, discountPercent: 22, label: "Buy 250+, save 22%" },
    ],
    frequentlyBoughtWith: ["die-cut-vinyl-brand-stickers", "executive-600gsm-cotton-visiting-cards"],
  },
  {
    id: "sp-12",
    name: "Kraft Corrugated E-Commerce Mailer Box",
    slug: "kraft-corrugated-mailer-box",
    description: "Eco-friendly 3-ply E-flute corrugated mailer boxes with custom CMYK branding for D2C unboxing.",
    categorySlug: "packaging-boxes",
    basePrice: 58,
    mrpPrice: 78,
    discountPercent: 26,
    minQuantity: 50,
    ratingAvg: 4.7,
    ratingCount: 83,
    popularityScore: 86,
    isTrending: false,
    isFeatured: false,
    isLaserCut: false,
    customizerPath: "/customizer/box",
    specs: { widthMm: 200, heightMm: 150, bleedMm: 5, turnaround: "3-4 Days" },
    variants: [
      { sku: "BX-KRF-200-EFL-NAT", sizeLabel: "200x150x70 mm", paperLabel: "3-Ply Kraft E-Flute", finishLabel: "Natural Kraft", minQty: 50, pricePerUnit: 58, mrpPerUnit: 78, inStock: true },
      { sku: "BX-KRF-250-WHT-MAT", sizeLabel: "250x200x90 mm", paperLabel: "3-Ply White Top", finishLabel: "Matte Print", minQty: 50, pricePerUnit: 74, mrpPerUnit: 98, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=1000&q=80", altText: "Kraft Corrugated E-Commerce Mailer Box", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["die-cut-vinyl-brand-stickers"],
  },
  {
    id: "sp-13",
    name: "Custom Metallic Acrylic & Brass Name Plate",
    slug: "custom-metallic-acrylic-brass-name-plate",
    description: "Signature Vajra Prints laser-engraved & cut name plates in Mirror Gold, Silver, Copper, and Rose Pink with SS studs.",
    categorySlug: "laser-cut-items",
    basePrice: 1250,
    mrpPrice: 1650,
    discountPercent: 24,
    minQuantity: 1,
    ratingAvg: 5.0,
    ratingCount: 215,
    popularityScore: 99,
    isTrending: true,
    isFeatured: true,
    isLaserCut: true,
    editorCategory: "NAME_PLATE",
    specs: { widthMm: 300, heightMm: 150, bleedMm: 3, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "NP-MET-12X6-ACR-GLD", sizeLabel: "12x6 in", paperLabel: "5mm Cast Acrylic", finishLabel: "Mirror Gold", minQty: 1, pricePerUnit: 1250, mrpPerUnit: 1650, inStock: true },
      { sku: "NP-MET-12X6-ACR-SLV", sizeLabel: "12x6 in", paperLabel: "5mm Cast Acrylic", finishLabel: "Mirror Silver", minQty: 1, pricePerUnit: 1250, mrpPerUnit: 1650, inStock: true },
      { sku: "NP-MET-15X8-BRS-COP", sizeLabel: "15x8 in", paperLabel: "Brushed Brass / Copper", finishLabel: "Copper Etched", minQty: 1, pricePerUnit: 2100, mrpPerUnit: 2650, inStock: true },
      { sku: "NP-MET-12X6-ACR-PNK", sizeLabel: "12x6 in", paperLabel: "5mm Cast Acrylic", finishLabel: "Rose Pink Mirror", minQty: 1, pricePerUnit: 1350, mrpPerUnit: 1750, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1000&q=80", altText: "Custom Metallic Acrylic and Brass Name Plate", sortOrder: 0 },
    ],
    quantitySlabs: [
      { minQty: 5, discountPercent: 10, label: "Buy 5+, save 10%" },
      { minQty: 20, discountPercent: 20, label: "Buy 20+, save 20%" },
    ],
    frequentlyBoughtWith: ["acrylic-wedding-welcome-sign"],
  },
  {
    id: "sp-14",
    name: "Laser-Cut Acrylic Wedding & Event Welcome Sign",
    slug: "acrylic-wedding-welcome-sign",
    description: "Frosted or clear 5mm cast acrylic event welcome board with raised 3D mirror gold lettering.",
    categorySlug: "laser-cut-items",
    basePrice: 1850,
    mrpPrice: 2400,
    discountPercent: 23,
    minQuantity: 1,
    ratingAvg: 4.9,
    ratingCount: 54,
    popularityScore: 84,
    isTrending: false,
    isFeatured: false,
    isLaserCut: true,
    specs: { widthMm: 450, heightMm: 600, bleedMm: 3, turnaround: "2-3 Days" },
    variants: [
      { sku: "LS-SGN-18X24-ACR-FRS", sizeLabel: "18x24 in", paperLabel: "5mm Frosted Acrylic", finishLabel: "3D Gold Mirror Text", minQty: 1, pricePerUnit: 1850, mrpPerUnit: 2400, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1520854221256-17451cc331bf?auto=format&fit=crop&w=1000&q=80", altText: "Laser-Cut Acrylic Wedding Welcome Sign", sortOrder: 0 },
    ],
    quantitySlabs: [
      { minQty: 3, discountPercent: 10, label: "Buy 3+, save 10%" },
    ],
    frequentlyBoughtWith: ["royal-mysore-gold-foil-wedding-suite"],
  },
  {
    id: "sp-15",
    name: "Deckle-Edge Cotton Wax-Seal Envelopes",
    slug: "deckle-edge-wax-seal-envelopes",
    description: "Hand-torn deckle-edge 300 GSM cotton envelopes with optional metallic inner liner and pre-made adhesive wax seal.",
    categorySlug: "envelopes",
    basePrice: 26,
    mrpPrice: 35,
    discountPercent: 26,
    minQuantity: 50,
    ratingAvg: 4.9,
    ratingCount: 121,
    popularityScore: 91,
    isTrending: true,
    isFeatured: true,
    isLaserCut: false,
    editorCategory: "ENVELOPE",
    specs: { widthMm: 185, heightMm: 135, bleedMm: 3, turnaround: "2-3 Days" },
    variants: [
      { sku: "EN-DCK-5X7-300-WAX", sizeLabel: "5x7 in", paperLabel: "300 GSM Cotton", finishLabel: "Gold Wax Seal", minQty: 50, pricePerUnit: 26, mrpPerUnit: 35, inStock: true },
      { sku: "EN-DCK-6X9-300-LNR", sizeLabel: "6x9 in", paperLabel: "300 GSM Cotton", finishLabel: "Foil Liner", minQty: 50, pricePerUnit: 32, mrpPerUnit: 42, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80", altText: "Deckle-Edge Cotton Wax-Seal Envelopes", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["royal-mysore-gold-foil-wedding-suite", "metallic-gold-crest-sticker-seals"],
  },
  {
    id: "sp-16",
    name: "Customized Shagun & Corporate Gift Envelopes",
    slug: "customized-shagun-corporate-envelopes",
    description: "Personalized money & greeting envelopes in velvet matte or shimmer stock with family monogram or company logo.",
    categorySlug: "envelopes",
    basePrice: 22,
    mrpPrice: 30,
    discountPercent: 27,
    minQuantity: 50,
    ratingAvg: 4.8,
    ratingCount: 73,
    popularityScore: 82,
    isTrending: false,
    isFeatured: false,
    isLaserCut: false,
    editorCategory: "ENVELOPE",
    specs: { widthMm: 190, heightMm: 95, bleedMm: 3, turnaround: "24-48 Hrs" },
    variants: [
      { sku: "EN-SHG-190-SHM-GLD", sizeLabel: "190x95 mm", paperLabel: "280 GSM Shimmer", finishLabel: "Gold Foil", minQty: 50, pricePerUnit: 22, mrpPerUnit: 30, inStock: true },
    ],
    images: [
      { url: "https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1000&q=80", altText: "Customized Shagun & Corporate Gift Envelopes", sortOrder: 0 },
    ],
    quantitySlabs: DEFAULT_SLABS,
    frequentlyBoughtWith: ["metallic-gold-crest-sticker-seals"],
  },
];

export const PINCODE_ZONES: PincodeZoneItem[] = [
  { pincodePrefix: "560", city: "Bengaluru", state: "Karnataka", serviceable: true, minDays: 1, maxDays: 2, shippingFee: 60, expressAvailable: true, codAvailable: true },
  { pincodePrefix: "561", city: "Bengaluru Rural", state: "Karnataka", serviceable: true, minDays: 2, maxDays: 3, shippingFee: 90, expressAvailable: true, codAvailable: true },
  { pincodePrefix: "570", city: "Mysuru", state: "Karnataka", serviceable: true, minDays: 2, maxDays: 3, shippingFee: 90, expressAvailable: true, codAvailable: false },
  { pincodePrefix: "400", city: "Mumbai", state: "Maharashtra", serviceable: true, minDays: 3, maxDays: 4, shippingFee: 120, expressAvailable: true, codAvailable: false },
  { pincodePrefix: "110", city: "New Delhi", state: "Delhi", serviceable: true, minDays: 3, maxDays: 5, shippingFee: 120, expressAvailable: false, codAvailable: false },
  { pincodePrefix: "600", city: "Chennai", state: "Tamil Nadu", serviceable: true, minDays: 2, maxDays: 4, shippingFee: 100, expressAvailable: true, codAvailable: false },
  { pincodePrefix: "500", city: "Hyderabad", state: "Telangana", serviceable: true, minDays: 2, maxDays: 4, shippingFee: 100, expressAvailable: true, codAvailable: false },
];

export const PROMO_COUPONS: PromoCouponItem[] = [
  { code: "VAJRA10", title: "10% Off Atelier Print Suite", description: "Save 10% up to ₹500 on orders above ₹500", discountType: "PERCENT", discountValue: 10, minOrderAmount: 500, maxDiscount: 500, isActive: true },
  { code: "WELCOME150", title: "₹150 Off First Order", description: "Flat ₹150 instant discount on orders above ₹1,000", discountType: "FLAT", discountValue: 150, minOrderAmount: 1000, isActive: true },
  { code: "BULK500", title: "₹500 Off Bulk Print Orders", description: "Flat ₹500 off on orders above ₹3,000", discountType: "FLAT", discountValue: 500, minOrderAmount: 3000, isActive: true },
  { code: "WEDDING20", title: "20% Off Wedding Season", description: "Special 20% off up to ₹1,200 on orders above ₹2,500", discountType: "PERCENT", discountValue: 20, minOrderAmount: 2500, maxDiscount: 1200, isActive: true },
];

export const INITIAL_DEAL_BANNERS: DealBannerItem[] = [
  {
    id: "deal-hero-1",
    title: "Royal Wedding Season 2026",
    subtitle: "24K Gold Foil Wedding Suites, Laser-Cut Gatefolds & Custom Wax-Seal Envelopes.",
    badge: "Wedding Season Edit",
    ctaText: "Shop Wedding Suites",
    ctaHref: "/shop?category=wedding-cards",
    imageUrl: "https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1200&q=80",
    discountTag: "UP TO 25% OFF",
    placement: "HERO",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "deal-hero-2",
    title: "600 GSM Cotton & Spot UV Visiting Cards",
    subtitle: "24-48 Hr Express Dispatch from Cottonpet, Bengaluru. Buy 500+ & Save 15%.",
    badge: "Bestseller",
    ctaText: "Explore Visiting Cards",
    ctaHref: "/shop?category=visiting-cards",
    imageUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1200&q=80",
    discountTag: "FROM ₹8/CARD",
    placement: "HERO",
    isActive: true,
    sortOrder: 2,
  },
  {
    id: "deal-dotd-1",
    title: "Deal of the Day: Metallic Name Plates",
    subtitle: "Mirror Gold, Silver, Copper & Rose Pink Acrylic/Brass Plates — 24% Off Today.",
    badge: "Deal of the Day",
    ctaText: "Grab Offer Now",
    ctaHref: "/shop/custom-metallic-acrylic-brass-name-plate",
    discountTag: "FLAT 24% OFF",
    endsAt: new Date(Date.now() + 18 * 60 * 60 * 1000).toISOString(),
    placement: "DEAL_OF_DAY",
    isActive: true,
    sortOrder: 1,
  },
  {
    id: "deal-fest-1",
    title: "Festival & Corporate Gifting Boxes",
    subtitle: "Use code WEDDING20 for 20% off custom rigid magnetic boxes & hampers.",
    badge: "Festival Special",
    ctaText: "Customize 3D Box",
    ctaHref: "/customizer/box",
    discountTag: "CODE: WEDDING20",
    placement: "FESTIVAL",
    isActive: true,
    sortOrder: 2,
  },
];

export const INITIAL_SHOP_REVIEWS: ShopReviewItem[] = [
  {
    id: "srev-1",
    productSlug: "royal-mysore-gold-foil-wedding-suite",
    authorName: "Ananya & Karthik",
    rating: 5,
    title: "Breathtaking 24K foil & cotton texture",
    comment: "Ordered 300 suites for our Bengaluru wedding. Gangadhara ji sent the digital proof within hours and the physical foil stamping exceeded expectations.",
    photoUrls: ["https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=400&q=80"],
    verifiedPurchase: true,
    helpfulCount: 19,
    status: "APPROVED",
    createdAt: "2026-11-18T10:00:00Z",
  },
  {
    id: "srev-2",
    productSlug: "executive-600gsm-cotton-visiting-cards",
    authorName: "Rohan Deshmukh",
    rating: 5,
    title: "Best 600 GSM visiting cards in Bengaluru",
    comment: "Super crisp typography and zero ink bleed. Arrived in 36 hours via express courier.",
    photoUrls: [],
    verifiedPurchase: true,
    helpfulCount: 14,
    status: "APPROVED",
    createdAt: "2026-11-24T14:30:00Z",
  },
  {
    id: "srev-3",
    productSlug: "custom-metallic-acrylic-brass-name-plate",
    authorName: "Meera Nair",
    rating: 5,
    title: "Rose Pink mirror finish looks stunning",
    comment: "Precision laser edges and includes stainless steel mounting studs. Everyone asks where we got it made!",
    photoUrls: ["https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=400&q=80"],
    verifiedPurchase: true,
    helpfulCount: 22,
    status: "APPROVED",
    createdAt: "2026-12-01T09:15:00Z",
  },
];
