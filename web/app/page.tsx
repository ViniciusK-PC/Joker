import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProductCard } from '@/components/product-card'
import {
  HeroSection,
  CategoriesSection,
  FeaturesSection,
  TestimonialsSection
} from '@/components/sections'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { fetchProducts, getImageUrl } from '@/lib/products'

export default async function Home() {
  const ts = Date.now();
  const apiProducts = await fetchProducts();
  const settings: any = await fetch(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'}/api/settings?t=${ts}`, { cache: 'no-store' }).then(res => res.ok ? res.json() : {}).catch(() => ({}))

  // Usa APENAS produtos da API. 
  const allProducts = apiProducts.map(p => ({
    id: p._id,
    name: p.name,
    price: p.pricePix,
    originalPrice: p.priceOriginal > p.pricePix ? p.priceOriginal : undefined,
    category: p.category,
    image: getImageUrl(p.image),
    description: p.description,
    isNew: p.isNew === true || String(p.isNew) === 'true',
    isFeatured: p.isFeatured === true || String(p.isFeatured) === 'true',
  }))

  const featuredProducts = allProducts.filter(p => p.isFeatured)
  const newProducts = allProducts.filter(p => p.isNew)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Hero */}
        <HeroSection settings={settings.hero_carousel} />

        {/* Features */}
        <FeaturesSection />

        {/* Categories */}
        <CategoriesSection settings={settings} products={allProducts} />

        {/* Featured Products */}
        {featuredProducts.length > 0 && settings.featured_layout?.show !== false && (
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="flex items-end justify-between mb-12">
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                    {settings.featured_layout?.title || 'Destaques da Semana'}
                  </h2>
                  <p className="text-muted-foreground max-w-2xl">
                    {settings.featured_layout?.subtitle || 'Confira nossa seleção exclusiva de produtos que acabaram de chegar e estão fazendo sucesso.'}
                  </p>
                </div>
                <Button variant="ghost" asChild className="hidden md:flex">
                  <Link href="/categoria/todos">
                    Ver todos
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {featuredProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Banner */}
        {settings.promo_banner?.show !== false && (
          <section className="py-20 bg-primary text-primary-foreground">
            <div className="container mx-auto px-4">
              <div className="grid lg:grid-cols-2 gap-12 items-center">
                <div className="space-y-6">
                  <p className="font-medium uppercase text-sm tracking-wider text-primary-foreground/70">
                    {settings.promo_banner?.badge || 'Oferta Especial'}
                  </p>
                  <h2 className="font-serif text-3xl md:text-5xl font-bold leading-tight">
                    {settings.promo_banner?.title || settings.promo_banner?.text || 'Até 40% de desconto na nova coleção'}
                  </h2>
                  <p className="text-primary-foreground/80 text-lg">
                    {settings.promo_banner?.description || 'Aproveite nossas ofertas exclusivas por tempo limitado. Produtos selecionados com preços imperdíveis.'}
                  </p>
                  <Button variant="secondary" size="lg" asChild>
                    <Link href={settings.promo_banner?.link || '/categoria/todos'}>
                      {settings.promo_banner?.button_text || 'Aproveitar Agora'}
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
                <div className="aspect-square bg-primary-foreground/10 rounded-2xl flex items-center justify-center overflow-hidden">
                  {settings.promo_banner?.image ? (
                    <img src={settings.promo_banner.image} alt="Banner Promocional" className="w-full h-full object-cover" />
                  ) : (
                    <p className="text-primary-foreground/50">Banner Promocional</p>
                  )}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* New Arrivals */}
        {newProducts.length > 0 && settings.new_arrivals_layout?.show !== false && (
          <section className="py-20">
            <div className="container mx-auto px-4">
              <div className="flex items-end justify-between mb-12">
                <div>
                  <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
                    {settings.new_arrivals_layout?.title || 'Novidades'}
                  </h2>
                  <p className="text-muted-foreground max-w-2xl">
                    {settings.new_arrivals_layout?.subtitle || 'Descubra as últimas tendências que acabaram de chegar em nossa loja.'}
                  </p>
                </div>
                <Button variant="ghost" asChild className="hidden md:flex">
                  <Link href="/novidades">
                    Ver todos
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
                {newProducts.slice(0, 8).map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Testimonials */}
        <TestimonialsSection />
      </main>

      <Footer />
    </div>
  )
}
