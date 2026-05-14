// Tipos alinhados com o banco de dados (API)
export interface ApiProduct {
  _id: string
  name: string
  brand: string
  description: string
  priceOriginal: number
  pricePix: number
  discount: number
  installment: string
  category: string
  stock: number
  image: string
  freeShipping: boolean
  rating: number
  reviews: number
  isFeatured?: boolean
  isNew?: boolean
  createdAt: string
}

const API_BASE = (process.env.NEXT_PUBLIC_API_URL as string) || 'http://localhost:5000'

export async function fetchProducts(): Promise<ApiProduct[]> {
  try {
    const res = await fetch(`${API_BASE}/api/products`, { 
      cache: 'no-store'
    })
    if (!res.ok) return []
    return res.json()
  } catch {
    return []
  }
}

export async function fetchProductById(id: string): Promise<ApiProduct | null> {
  try {
    const res = await fetch(`${API_BASE}/api/products/${id}`, { 
      next: { revalidate: 60 } 
    } as any)
    if (!res.ok) return null
    return res.json()
  } catch {
    return null
  }
}

export function getImageUrl(image: string): string {
  if (!image || typeof image !== 'string') return '/placeholder-product.jpg'
  const trimmed = image.trim()
  if (!trimmed) return '/placeholder-product.jpg'
  if (trimmed.startsWith('http')) return trimmed
  
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  return `${API_BASE}${path}`
}
