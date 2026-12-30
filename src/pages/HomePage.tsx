import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Flame } from 'lucide-react';
import { HERO_IMAGE, PRODUCTS, formatPkr } from '../data/products';
import { useStore } from '../context/StoreContext';
import { GarmentViewer3D } from '../components/GarmentViewer3D';
import { PaperBurnDivider } from '../components/PaperBurnDivider';
import { ProductCard } from '../components/ProductCard';

const SHOWCASE_IDS = [
  'zrk-ivory-sherwani',
  'zrk-emerald-peshwas',
  'zrk-charcoal-prince-coat',
  'zrk-burgundy-velvet',
];

const TESTIMONIALS = [
  {
    quote:
      'The ivory raw silk sherwani arrived in Lahore inside a breathable cotton garment bag with zero creasing. The antique zardozi work looks subtle in daylight and rich under evening lights.',
    name: 'Hamza Siddiqui',
    meta: 'Architect, Gulberg · Lahore',
    piece: 'Badshahi Ivory Raw Silk Sherwani',
  },
  {
    quote:
      'Inspecting the emerald peshwas in 3D helped me understand the flare and neckline cut before ordering. Delivery to Clifton took two working days on Cash on Delivery.',
    name: 'Ayesha Farooq',
    meta: 'Creative Producer · Karachi',
    piece: 'Shalimar Emerald Silk Ensemble',
  },
  {
    quote:
      'Finally a Pakistani label where the prince coat fits cleanly at the shoulders without excess padding. I wore mine over a black kurta for a wedding and with trousers the following week.',
    name: 'Bilal Qureshi',
    meta: 'Financial Analyst · Islamabad',
    piece: 'Clifton Charcoal Prince Coat',
  },
];

export const HomePage: React.FC = () => {
  const { navigate, replayBurnReveal } = useStore();
  const [selectedShowcaseId, setSelectedShowcaseId] = useState(SHOWCASE_IDS[0]);
  const showcaseProduct =
    PRODUCTS.find((p) => p.id === selectedShowcaseId) ?? PRODUCTS[0];
  const [showcaseColor, setShowcaseColor] = useState(
    showcaseProduct.colors[0].hex
  );

  const featuredProducts = PRODUCTS.filter((p) => p.featured).slice(0, 6);

  const handleSelectShowcase = (id: string) => {
    setSelectedShowcaseId(id);
    const prod = PRODUCTS.find((p) => p.id === id);
    if (prod) setShowcaseColor(prod.colors[0].hex);
  };

  return (
    <main>
      {/* ── 1. Campaign Hero Section ───────────────────────────────────────── */}
      <section className="relative min-h-[78vh] w-full overflow-hidden bg-[#111110]">
        <img
          src={HERO_IMAGE}
          alt="Zarka Atelier Lahore Nocturne campaign featuring sculpted black raw-silk sherwani and ivory draped eastern ensemble"
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        {/* Measured contrast scrim for crisp WCAG AA legibility over architectural arches */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#111110]/88 via-[#111110]/58 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#111110] to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 mx-auto flex min-h-[78vh] max-w-[1380px] flex-col justify-end px-5 pb-16 pt-24 md:justify-center md:px-10 md:pb-20">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-xl"
          >
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-[#C89B5B]">
              Winter Edit · Lahore &amp; Karachi
            </p>
            <h1 className="mt-4 font-display text-[clamp(2.5rem,5.2vw,4.35rem)] font-medium leading-[1.06] tracking-tight text-[#F6F5F1]">
              Modern Heritage, Tailored in Light
            </h1>
            <p className="mt-5 max-w-md text-[15px] leading-relaxed text-[#DCD7CE]">
              Contemporary Pakistani menswear and womenswear shaped in pure raw silk, micro-velvet, and handloom cotton — previewed interactively in 3D before it arrives at your door.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => navigate({ page: 'new-arrivals' })}
                className="inline-flex items-center gap-2 bg-[#F6F5F1] px-6 py-3 text-xs font-semibold tracking-wider uppercase text-[#111110] transition-colors hover:bg-[#C89B5B] hover:text-[#111110] whitespace-nowrap cursor-pointer"
              >
                <span>Shop New Arrivals</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={replayBurnReveal}
                className="inline-flex items-center gap-2 border border-white/30 px-5 py-3 text-xs font-medium tracking-wide text-[#F6F5F1] transition-colors hover:border-[#C89B5B] hover:text-[#F0C987] whitespace-nowrap cursor-pointer"
              >
                <Flame className="h-3.5 w-3.5 text-[#F07A1C]" />
                <span>Replay Paper Burn</span>
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ── 2. Interactive 3D Atelier Showcase ─────────────────────────────── */}
      <section className="bg-[#111110] pt-8 pb-6 text-[#F6F5F1]">
        <div className="mx-auto max-w-[1380px] px-5 md:px-10">
          <div className="mb-8 flex flex-col items-start justify-between gap-6 border-b border-white/12 pb-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-xs tracking-[0.18em] uppercase text-[#C89B5B]">
                Interactive 3D Studio
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium md:text-4xl">
                Rotate the Silhouette
              </h2>
            </div>

            {/* Clean garment selector tabs */}
            <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Select 3D garment">
              {SHOWCASE_IDS.map((id) => {
                const prod = PRODUCTS.find((p) => p.id === id);
                if (!prod) return null;
                const active = id === selectedShowcaseId;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => handleSelectShowcase(id)}
                    className={`border px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'border-[#C89B5B] bg-[#C89B5B] text-[#111110]'
                        : 'border-white/18 text-[#C8C3B8] hover:border-white/45 hover:text-white'
                    }`}
                  >
                    {prod.subType}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-0 border border-white/12 lg:grid-cols-12">
            {/* 3D Canvas stage */}
            <div className="lg:col-span-8">
              <GarmentViewer3D
                silhouette={showcaseProduct.silhouette}
                colorHex={showcaseColor}
                weave={showcaseProduct.weave}
                swatches={showcaseProduct.colors}
                onColorChange={setShowcaseColor}
                title={showcaseProduct.name}
                subtitle={`${showcaseProduct.collection} · ${formatPkr(showcaseProduct.pricePkr)}`}
                heightClass="h-[460px] md:h-[560px]"
              />
            </div>

            {/* Quiet adjacent editorial specification column */}
            <div className="flex flex-col justify-between bg-[#161513] p-7 lg:col-span-4 lg:p-9">
              <div>
                <p className="text-xs text-[#A8A399]">
                  {showcaseProduct.gender === 'men' ? 'Menswear' : 'Womenswear'}
                  <span aria-hidden="true"> · </span>
                  {showcaseProduct.sku}
                </p>
                <h3 className="mt-2 font-display text-3xl leading-snug text-[#F6F5F1]">
                  {showcaseProduct.name}
                </h3>
                <p className="mt-2 text-base font-semibold tabular-nums text-[#C89B5B]">
                  {formatPkr(showcaseProduct.pricePkr)}
                </p>
                <p className="mt-5 text-sm leading-relaxed text-[#C2BDB3]">
                  {showcaseProduct.description}
                </p>

                <dl className="mt-6 space-y-3 border-t border-white/12 pt-5 text-xs">
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8E8980]">Fabric</dt>
                    <dd className="text-right text-[#E6E2DA]">
                      {showcaseProduct.fabric.split(' with ')[0]}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8E8980]">Craft Detail</dt>
                    <dd className="max-w-[200px] text-right text-[#E6E2DA]">
                      {showcaseProduct.craftNotes}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[#8E8980]">Available Sizes</dt>
                    <dd className="text-right tabular-nums text-[#E6E2DA]">
                      {showcaseProduct.sizes.join(' / ')}
                    </dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() =>
                  navigate({ page: 'product', productId: showcaseProduct.id })
                }
                className="mt-8 inline-flex w-full items-center justify-center gap-2 bg-[#F6F5F1] py-3 text-xs font-semibold tracking-wider uppercase text-[#111110] transition-colors hover:bg-[#C89B5B] cursor-pointer"
              >
                <span>Open Product &amp; Select Size</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── 3. Signature Paper Burn Scroll Transition ──────────────────────── */}
      <PaperBurnDivider
        topColor="#111110"
        bottomColor="#F6F5F1"
        label="Ignite Full Burn Reveal"
        onIgnite={replayBurnReveal}
      />

      {/* ── 4. Featured Collection Grid (3-column uniform photography) ─────── */}
      <section className="mx-auto max-w-[1380px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-10 flex flex-col items-start justify-between gap-4 border-b border-[#DCD8CE] pb-6 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">
              Curated Wardrobe
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-medium text-[#1A1918] md:text-4xl">
              Featured Seasonal Pieces
            </h2>
          </div>

          <div className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => navigate({ page: 'men' })}
              className="text-[#5F5C55] transition-colors hover:text-[#1A1918] hover:underline whitespace-nowrap cursor-pointer"
            >
              Shop Men
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'women' })}
              className="text-[#5F5C55] transition-colors hover:text-[#1A1918] hover:underline whitespace-nowrap cursor-pointer"
            >
              Shop Women
            </button>
            <button
              type="button"
              onClick={() => navigate({ page: 'collections' })}
              className="inline-flex items-center gap-1 text-[#1A1918] transition-colors hover:text-[#A67332] whitespace-nowrap cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ── 5. Brand Story & Customer Testimonials ─────────────────────────── */}
      <section className="border-t border-[#DCD8CE] bg-[#ECEAE3]/65 py-16 md:py-24">
        <div className="mx-auto max-w-[1380px] px-5 md:px-10">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.18em] uppercase text-[#A67332]">
                The House of Zarka
              </p>
              <h2 className="mt-2 font-display text-3xl font-medium leading-tight text-[#1A1918] md:text-4xl">
                Cut in Lahore. Finished by Hand. Built to Outlast Trends.
              </h2>
              <p className="mt-5 text-[15px] leading-relaxed text-[#4F4C46]">
                Every Zarka garment begins with natural fibers milled in Punjab — pure mulberry raw silk, breathable Faisalabad cotton-lawn, and plush 9000-grade micro-velvet — paired with disciplined architectural tailoring suited to modern Pakistani living.
              </p>
              <button
                type="button"
                onClick={() => navigate({ page: 'about' })}
                className="mt-7 inline-flex items-center gap-2 border-b border-[#1A1918] pb-1 text-sm font-medium text-[#1A1918] transition-colors hover:border-[#A67332] hover:text-[#A67332] cursor-pointer"
              >
                <span>Read Our Atelier Story</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-3 lg:col-span-7">
              {TESTIMONIALS.map((t) => (
                <figure
                  key={t.name}
                  className="flex flex-col justify-between border border-[#DCD8CE] bg-[#FFFFFF] p-6"
                >
                  <blockquote className="text-sm leading-relaxed text-[#3D3B36]">
                    “{t.quote}”
                  </blockquote>
                  <figcaption className="mt-5 border-t border-[#ECEAE3] pt-4">
                    <p className="text-sm font-semibold text-[#1A1918]">{t.name}</p>
                    <p className="mt-0.5 text-xs text-[#5F5C55]">{t.meta}</p>
                    <p className="mt-1 text-xs text-[#A67332]">{t.piece}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
