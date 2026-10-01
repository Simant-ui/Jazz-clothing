import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ProductCard, ProductData } from "@/components/ProductCard";
import { Sparkles, ArrowRight, ShieldCheck, Heart, Star, Truck } from "lucide-react";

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
      {/* Hero Banner Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-pink-100/60 via-pink-50/40 to-transparent pt-10 pb-16 lg:pt-16 lg:pb-24">
        {/* Subtle decorative background blur shapes */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-pink-200/40 rounded-full blur-3xl pointer-events-none -z-10" />
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-pink-100 border border-pink-200 text-pink-700 text-xs font-semibold uppercase tracking-wider shadow-2xs">
                <Sparkles className="w-3.5 h-3.5 text-pink-600" />
                <span>New Season Luxury • Exclusive Collection</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-stone-900 tracking-tight leading-[1.15]">
                Grace in Every Thread,{" "}
                <span className="bg-gradient-to-r from-pink-600 via-rose-500 to-pink-500 bg-clip-text text-transparent">
                  Confidence in Every Look.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-stone-600 max-w-xl mx-auto lg:mx-0 leading-relaxed">
                Elevate your everyday wardrobe with Daisy Hub's curated designer dresses, co-ord sets, and timeless silhouettes crafted specifically for ladies in Nepal.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                <a
                  href="#featured"
                  className="px-8 py-3.5 rounded-full bg-pink-600 hover:bg-pink-700 text-white font-medium text-sm flex items-center gap-2 shadow-lg shadow-pink-200 transition-all hover:scale-105 active:scale-95"
                >
                  <span>Explore Collection</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <Link
                  href="/category/dresses"
                  className="px-8 py-3.5 rounded-full bg-white hover:bg-pink-50 text-stone-800 font-medium text-sm border border-pink-200 transition shadow-2xs hover:border-pink-300"
                >
                  Shop Dresses
                </Link>
              </div>

              {/* Delivery highlight pills */}
              <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-6 text-xs text-stone-600">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-pink-500" />
                  <span>Kathmandu Valley (Rs. 100)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-rose-500" />
                  <span>Outside Valley (Rs. 200)</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-emerald-500" />
                  <span>Fonepay Dynamic QR & COD</span>
                </div>
              </div>
            </div>

            {/* Right Hero Visual Cards */}
            <div className="lg:col-span-5 relative">
              <div className="relative mx-auto max-w-md">
                <div className="aspect-[3/4] rounded-3xl overflow-hidden shadow-2xl border-4 border-white shadow-pink-200/50 transform -rotate-1 hover:rotate-0 transition-transform duration-500">
                  <img
                    src="https://images.unsplash.com/photo-1496747611176-843222e1e57c?q=80&w=1000&auto=format&fit=crop"
                    alt="Daisy Hub Hero Look"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent flex flex-col justify-end p-6 text-white">
                    <span className="text-xs uppercase tracking-widest text-pink-200 font-semibold">
                      Featured Trend
                    </span>
                    <h3 className="font-serif text-xl font-bold">Pastel Chiffon & Silk Edit</h3>
                    <p className="text-xs text-stone-200 mt-1">Starting from Rs. 2,199</p>
                  </div>
                </div>

                {/* Floating badge */}
                <div className="absolute -bottom-6 -left-6 bg-white/95 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-pink-100 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-pink-100 text-pink-600 flex items-center justify-center font-bold text-sm">
                    4.9★
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">Loved by 2,500+ Women</p>
                    <p className="text-[11px] text-stone-500">Across Nepal with 100% satisfaction</p>
                  </div>
                </div>
              </div>
            </div>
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
                href="/category/dresses"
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
