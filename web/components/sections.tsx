'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { categories } from '@/lib/store'

import Image from 'next/image'

export function HeroSection({ settings }: { settings?: any }) {
  const title = settings?.title || 'Estilo que define quem você é'
  const subtitle = settings?.subtitle || 'Descubra nossa coleção exclusiva de jaquetas, chuteiras, sapatos e bolsas. Qualidade premium com design único.'
  const rawImage = settings?.image
  const image = typeof rawImage === 'string' && rawImage.trim() ? rawImage.trim() : null

  return (
    <section className="relative min-h-[80vh] flex items-center bg-secondary overflow-hidden">
      {image && (
        <div className="absolute inset-0 z-0">
          <Image 
            src={image.startsWith('http') ? image : `http://localhost:5000${image}`} 
            alt="Hero Background" 
            fill 
            priority
            className="object-cover opacity-30"
          />
        </div>
      )}
      <div className="container mx-auto px-4 py-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <div className="space-y-8">
            <div>
              <p className="text-accent font-medium mb-4 tracking-wider uppercase text-sm">
                Coleção Exclusiva
              </p>
              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-balance">
                {title.split(' ').map((word: string, i: number) => i === 2 ? <span key={i} className="text-accent">{word} </span> : word + ' ')}
              </h1>
            </div>
            <p className="text-muted-foreground text-lg leading-relaxed max-w-lg">
              {subtitle}
            </p>
            <div className="flex flex-wrap gap-4">
              <Button size="lg" asChild>
                <Link href="/categoria/jaquetas">
                  Explorar Agora
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </div>
          </div>

          {!image && (
            <div className="relative">
              <div className="aspect-[4/5] bg-muted rounded-2xl flex items-center justify-center">
                <div className="text-center text-muted-foreground">
                  <p className="text-lg font-medium mb-2">Imagem do Banner</p>
                  <p className="text-sm">Configure no Painel Admin</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export function CategoriesSection({ settings, products }: { settings: any, products: any[] }) {
  const featured = settings?.featured_categories || []
  
  // Mesclar categorias estáticas com as configurações dinâmicas
  const displayCategories = categories.map(cat => {
    const config = settings[`cat_config_${cat.id}`] || {}
    return {
      ...cat,
      name: config.name || cat.name,
      description: config.description || cat.description,
      image: config.image || cat.image
    }
  }).filter(c => featured.length === 0 || featured.includes(c.id))

  return (
    <section className="py-20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">Nossas Categorias</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Explore nossa seleção premium de produtos cuidadosamente escolhidos para você.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {displayCategories.map((category) => {
            const productCount = products.filter(p => p.category === category.id).length
            const rawImage = category.image
            const catImage = typeof rawImage === 'string' && rawImage.trim() ? rawImage.trim() : null
            
            return (
              <Link
                key={category.id}
                href={`/categoria/${category.id}`}
                className="group relative aspect-[3/4] bg-secondary rounded-2xl overflow-hidden"
              >
                {/* Image */}
                {catImage && (
                  <div className="absolute inset-0">
                    <Image 
                      src={catImage.startsWith('http') ? catImage : `http://localhost:5000${catImage}`} 
                      alt={category.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                
                {!catImage && (
                  <div className="absolute inset-0 flex items-center justify-center text-muted-foreground">
                    <p className="text-sm">Imagem {category.name}</p>
                  </div>
                )}

                {/* Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 via-foreground/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-end p-6 text-primary-foreground">
                  <h3 className="font-serif text-xl md:text-2xl font-bold mb-1">{category.name}</h3>
                  <p className="text-sm text-primary-foreground/80 mb-3 hidden md:block">
                    {category.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <span>{productCount} {productCount === 1 ? 'produto' : 'produtos'}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>
    </section>
  )
}

export function FeaturesSection() {
  const features = [
    {
      icon: '🚚',
      title: 'Frete Grátis',
      description: 'Em compras acima de R$ 299',
    },
    {
      icon: '🔒',
      title: 'Pagamento Seguro',
      description: 'Seus dados sempre protegidos',
    },
    {
      icon: '↩️',
      title: 'Troca Fácil',
      description: 'Até 30 dias para trocar',
    },
    {
      icon: '💬',
      title: 'Suporte 24h',
      description: 'Estamos aqui para ajudar',
    },
  ]

  return (
    <section className="py-12 border-y border-border bg-card">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {features.map((feature) => (
            <div key={feature.title} className="text-center">
              <div className="text-3xl mb-3">{feature.icon}</div>
              <h3 className="font-semibold mb-1">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function TestimonialsSection() {
  const testimonials = [
    {
      name: 'Maria Silva',
      location: 'São Paulo, SP',
      text: 'Qualidade excepcional! A jaqueta que comprei superou todas as expectativas. Entrega rápida e embalagem impecável.',
      rating: 5,
    },
    {
      name: 'João Santos',
      location: 'Rio de Janeiro, RJ',
      text: 'As chuteiras são incríveis! Confortáveis e com ótimo acabamento. Já é minha terceira compra na LUXE.',
      rating: 5,
    },
    {
      name: 'Ana Oliveira',
      location: 'Belo Horizonte, MG',
      text: 'Amei a bolsa! Elegante e prática. O atendimento ao cliente também é excelente. Recomendo!',
      rating: 5,
    },
  ]

  return (
    <section className="py-20 bg-secondary">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <p className="text-accent font-medium mb-2 uppercase text-sm tracking-wider">Depoimentos</p>
          <h2 className="font-serif text-3xl md:text-4xl font-bold">O que nossos clientes dizem</h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial) => (
            <div key={testimonial.name} className="bg-card p-6 rounded-2xl">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: testimonial.rating }).map((_, i) => (
                  <span key={i} className="text-accent">★</span>
                ))}
              </div>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                &quot;{testimonial.text}&quot;
              </p>
              <div>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-muted-foreground">{testimonial.location}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
