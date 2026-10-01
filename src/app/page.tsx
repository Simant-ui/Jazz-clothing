import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Sparkles, ArrowRight, Heart, Star } from "lucide-react";

export const revalidate = 0; // Fresh content

interface HomepageSectionConfig {
  sectionName: string;
  productIds: string[];
}

export default async function HomePage() {
  // Fetch settings & categories
  const [settings, categories, allProducts] = await Promise.all([
    prisma.settings.findFirst(),
    prisma.productCategory.findMany({
      where: { showOnHomepage: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.product.findMany({
      include: {
        category: {
          select: { name: true, slug: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Convert products into a lookup map
  const productMap = new Map<string, ProductData>();
  allProducts.forEach((p) => {
    productMap.set(p.id, {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price),
      offerPrice: p.offerPrice ? Number(p.offerPrice) : null,
      sku: p.sku,
      quantity: p.quantity,
      description: p.description,
      colors: (p.colors as any) || [],
      category: p.category,
    });
  });

  // Extract sections from settings or use fallback
  const rawSections = (settings?.homepageSections as any) as HomepageSectionConfig[] | undefined;
  const sections: { sectionName: string; products: ProductData[] }[] = [];

  if (Array.isArray(rawSections) && rawSections.length > 0) {
    for (const sec of rawSections) {
      const sectionProducts: ProductData[] = [];
      for (const pid of sec.productIds || []) {
        const prod = productMap.get(pid);
        if (prod) sectionProducts.push(prod);
      }
      if (sectionProducts.length > 0) {
        sections.push({
          sectionName: sec.sectionName,
          products: sectionProducts,
        });
      }
    }
  }

  // If no dynamic sections are populated, fallback to category groups
  if (sections.length === 0 && allProducts.length > 0) {
    sections.push({
      sectionName: "Featured Collection",
      products: Array.from(productMap.values()).slice(0, 8),
    });
  }

  return (
    <div className="space-y-16 pb-20">
      {/* Brand Banner */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-pink-100/70 via-pink-50/50 to-transparent pt-16 pb-14 lg:pt-24 lg:pb-20">
        {/* Aurora blobs + dotted texture (pure CSS) */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          <div className="hero-blob absolute -top-24 left-[8%] w-[420px] h-[420px] rounded-full bg-pink-300/40 blur-3xl" />
          <div className="hero-blob hero-blob-b absolute -top-16 right-[6%] w-[460px] h-[460px] rounded-full bg-rose-200/50 blur-3xl" />
          <div className="hero-blob hero-blob-c absolute bottom-[-120px] left-[calc(50%-260px)] w-[520px] h-[260px] rounded-full bg-fuchsia-200/40 blur-3xl" />
          <div
            className="absolute inset-0 opacity-[0.35]"
            style={{
              backgroundImage: "radial-gradient(rgba(219,39,119,0.18) 1px, transparent 1px)",
              backgroundSize: "22px 22px",
              maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
              WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
            }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="hero-rise text-5xl sm:text-6xl lg:text-7xl font-serif font-bold text-black tracking-tight">
            Daisy Hub
          </h1>

          {/* Ornamental divider */}
          <div className="hero-rise mt-5 flex items-center justify-center gap-3" style={{ animationDelay: "0.12s" }}>
            <span className="h-px w-16 sm:w-24 bg-gradient-to-r from-transparent to-pink-400" />
            <Sparkles className="w-4 h-4 text-pink-500" />
            <span className="h-px w-16 sm:w-24 bg-gradient-to-l from-transparent to-pink-400" />
          </div>

          <p
            className="hero-rise mt-5 text-base sm:text-xl text-black tracking-wide"
            style={{ animationDelay: "0.24s" }}
          >
            Elegant ladies wear, delivered across Nepal
          </p>

          <div
            className="hero-rise mt-9 flex flex-wrap items-center justify-center gap-4"
            style={{ animationDelay: "0.36s" }}
          >
            <Link
              href="/products"
              className="group px-9 py-3.5 rounded-full bg-gradient-to-r from-pink-600 to-rose-500 hover:from-pink-700 hover:to-rose-600 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-pink-300/60 transition-all hover:scale-105 hover:shadow-xl hover:shadow-pink-300/70 active:scale-95"
            >
              <span>Explore</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <Link
              href="/contact"
              className="px-9 py-3.5 rounded-full bg-white/70 backdrop-blur hover:bg-white text-stone-900 font-medium text-sm border border-pink-200 transition-all shadow-2xs hover:border-pink-400 hover:scale-105 active:scale-95"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Category Navigation Showcase */}
      {categories.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-2 mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-pink-600">
              Browse by Style
            </span>
            <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              Explore Our Curated Categories
            </h2>
            <div className="w-16 h-1 bg-pink-500 mx-auto rounded-full mt-2" />
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="group relative rounded-2xl overflow-hidden aspect-[4/5] bg-pink-50 shadow-sm hover:shadow-xl transition-all duration-300 border border-pink-100"
              >
                {cat.image ? (
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
                  />
                ) : (
                  <div className="w-full h-full bg-pink-100 flex items-center justify-center text-pink-400">
                    <Sparkles className="w-8 h-8" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-stone-950/20 to-transparent flex flex-col justify-end p-5 text-white">
                  <h3 className="font-serif text-lg font-bold group-hover:text-pink-200 transition-colors">
                    {cat.name}
                  </h3>
                  <span className="text-xs text-pink-200/90 font-medium inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    Shop Now <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-8 sm:mt-10 text-center">
            <Link
              href="/categories"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-white hover:bg-pink-50 text-pink-700 hover:text-pink-800 font-semibold text-sm border-2 border-pink-200 hover:border-pink-300 transition-all shadow-sm hover:shadow-md hover:scale-105 active:scale-95"
            >
              <span>View All Categories</span>
              <ArrowRight className="w-4 h-4 text-pink-600" />
            </Link>
          </div>
        </section>
      )}

      {/* Dynamic Homepage Sections from Settings */}
      <div id="featured" className="space-y-16">
        {sections.map((section, idx) => (
          <section key={idx} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 pb-4 border-b border-pink-100 gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-pink-500">
                  Daisy Hub Edit
                </span>
                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 mt-1">
                  {section.sectionName}
                </h2>
              </div>
              <Link
                href="/products"
                className="text-sm font-semibold text-pink-600 hover:text-pink-700 flex items-center gap-1 hover:translate-x-0.5 transition-transform"
              >
                View All Items <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {section.products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Brand Aesthetic Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-pink-600 via-rose-500 to-pink-500 text-white p-8 sm:p-12 lg:p-16 shadow-xl shadow-pink-200">
          <div className="max-w-2xl space-y-4">
            <span className="text-xs uppercase tracking-widest font-bold text-pink-100">
              The Daisy Hub Experience
            </span>
            <h2 className="text-3xl sm:text-4xl font-serif font-bold leading-tight">
              Designed with Delicate Details & Flattering Cuts
            </h2>
            <p className="text-pink-100 text-sm sm:text-base leading-relaxed">
              Every outfit is hand-curated to ensure supreme fabric softness, timeless wearability, and a silhouette that makes you shine on every occasion.
            </p>
            <div className="pt-4 flex flex-wrap gap-4">
              <Link
                href="/track"
                className="px-6 py-3 rounded-full bg-white text-pink-600 font-semibold text-sm hover:bg-pink-50 transition shadow-sm"
              >
                Track An Order
              </Link>
              <a
                href="#featured"
                className="px-6 py-3 rounded-full bg-pink-700/50 border border-white/30 text-white font-semibold text-sm hover:bg-pink-700 transition"
              >
                Browse Catalog
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
