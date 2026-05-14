import Link from 'next/link'
import { notFound } from 'next/navigation'
import { ChevronRight } from 'lucide-react'
import { Header } from '@/components/header'
import { Footer } from '@/components/footer'
import { ProductCard } from '@/components/product-card'
import { products as staticProducts } from '@/lib/store'
import { fetchProductById, getImageUrl, ApiProduct } from '@/lib/products'
import { ProductPageContent } from '@/components/product-page-content'

interface ProductPageProps {
  params: Promise<{ id: string }>
}

// Helper para converter ApiProduct para o formato do store
function toProductFormat(p: ApiProduct) {
  return {
    id: p._id,
    name: p.name,
    price: p.pricePix,
    originalPrice: p.priceOriginal > p.pricePix ? p.priceOriginal : undefined,
    category: p.category,
    brand: p.brand,
    installment: p.installment,
    image: getImageUrl(p.image),
    description: p.description,
    isNew: (Date.now() - new Date(p.createdAt).getTime()) < 7 * 24 * 60 * 60 * 1000,
    isFeatured: p.isFeatured,
    sizes: ['P', 'M', 'G', 'GG'], // Fallback para tamanhos se não houver no BD
    colors: ['Padrão'], // Fallback para cores
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  
  // Tenta buscar na API
  let productData = null
  const apiProduct = await fetchProductById(id)
  
  if (apiProduct) {
    productData = toProductFormat(apiProduct)
  } else {
    // Fallback para estático se não achar na API (para IDs legados)
    const staticProd = staticProducts.find((p) => p.id === id)
    if (staticProd) {
      productData = staticProd
    }
  }

  if (!productData) {
    notFound()
  }

  // Related products (mesma lógica)
  const relatedProducts: Product[] = staticProducts
    .filter((p) => p.category === productData.category && p.id !== productData.id)
    .slice(0, 4)

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="container mx-auto px-4 py-4">
          <nav className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-foreground transition-colors">
              Início
            </Link>
            <ChevronRight className="h-4 w-4" />
            <Link
              href={`/categoria/${productData.category}`}
              className="hover:text-foreground transition-colors capitalize"
            >
              {productData.category}
            </Link>
            <ChevronRight className="h-4 w-4" />
            <span className="text-foreground">{productData.name}</span>
          </nav>
        </div>

        {/* Dynamic Content Component */}
        <ProductPageContent product={productData} relatedProducts={relatedProducts} />

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="container mx-auto px-4 py-12">
            <h2 className="font-serif text-2xl md:text-3xl font-bold mb-8">
              Produtos Relacionados
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
              {relatedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  )
}
