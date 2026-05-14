'use client'

import React, { useEffect, useState, useRef, CSSProperties } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { getImageUrl } from '@/lib/products'

interface ApiProduct {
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
  isFeatured: boolean
  isNew: boolean
  rating: number
}

interface ProductForm {
  name: string
  brand: string
  description: string
  priceOriginal: string
  pricePix: string
  discount: string
  installment: string
  category: string
  stock: string
  freeShipping: boolean
  isFeatured: boolean
  isNew: boolean
  image: string
}

const EMPTY_FORM: ProductForm = {
  name: '', brand: '', description: '', priceOriginal: '', pricePix: '',
  discount: '0', installment: '', category: 'jaquetas', stock: '10',
  freeShipping: false, isFeatured: false, isNew: false, image: ''
}

const CATEGORIES = ['jaquetas', 'chuteiras', 'sapatos', 'bolsas', 'acessórios', 'outros']

const dashboardStyles = {
  page: { minHeight: '100vh', background: '#0f0f13', color: '#fff', fontFamily: "'Inter', sans-serif", display: 'flex' } as CSSProperties,
  sidebar: { width: 220, background: '#16161d', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '24px 14px', display: 'flex', flexDirection: 'column', gap: 8 } as CSSProperties,
  logo: { display: 'flex', alignItems: 'center', gap: 10, color: '#fff', fontWeight: 800, fontSize: 18, marginBottom: 28, padding: '0 8px' },
  navItem: (active: boolean) => ({
    display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
    borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 14, transition: 'all .15s',
    background: active ? 'linear-gradient(135deg,#667eea22,#764ba222)' : 'transparent',
    color: active ? '#a78bfa' : 'rgba(255,255,255,0.5)',
    border: active ? '1px solid rgba(167,139,250,0.2)' : '1px solid transparent'
  }),
  main: { flex: 1, padding: '32px 36px', overflowY: 'auto' } as CSSProperties,
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 },
  statCard: (color: string) => ({
    background: `linear-gradient(135deg, ${color}22, ${color}11)`,
    border: `1px solid ${color}33`,
    borderRadius: 16, padding: '20px 24px'
  }),
  btn: (color: string) => ({
    padding: '10px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
    fontWeight: 700, fontSize: 13, background: color, color: '#fff', transition: 'all .15s'
  }),
  input: {
    width: '100%', padding: '10px 14px', borderRadius: 10, fontSize: 14,
    background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
    color: '#fff', outline: 'none', boxSizing: 'border-box'
  } as CSSProperties,
  label: { display: 'block', color: 'rgba(255,255,255,0.6)', fontSize: 12, fontWeight: 600, marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.05em' } as CSSProperties,
  card: { background: '#16161d', borderRadius: 20, padding: 24, border: '1px solid rgba(255,255,255,0.06)', boxShadow: '0 10px 30px rgba(0,0,0,0.2)' },
  btnPrimary: {
    padding: '12px 24px', borderRadius: 12, border: 'none', cursor: 'pointer',
    fontWeight: 700, fontSize: 14, background: 'linear-gradient(135deg,#667eea,#764ba2)',
    color: '#fff', transition: 'all .15s', width: '100%'
  }
};
export default function AdminDashboard() {
  const router = useRouter()
  const [products, setProducts] = useState<ApiProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState<ApiProduct | null>(null)
  const [form, setForm] = useState<ProductForm>({ ...EMPTY_FORM })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [search, setSearch] = useState('')
  const [filterCat, setFilterCat] = useState('all')
  const [tab, setTab] = useState<'products' | 'collections' | 'stats' | 'hero' | 'new_arrivals' | 'featured' | 'promo' | 'categories' | 'orders'>('products')
  const [orders, setOrders] = useState<any[]>([])
  const [settings, setSettings] = useState<any>({})
  const [layoutLoading, setLayoutLoading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

  const fetchSettings = async () => {
    try {
      const res = await api.get('/api/settings')
      setSettings(res || {})
    } catch { showToast('Erro ao carregar configurações', 'error') }
  }

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const res = await api.get('/api/products')
      setProducts(Array.isArray(res) ? res : [])
    } catch { showToast('Erro ao carregar produtos', 'error') }
    finally { setLoading(false) }
  }

  const fetchOrders = async () => {
    try {
      const res = await api.get('/api/orders')
      setOrders(res)
    } catch { showToast('Erro ao carregar pedidos', 'error') }
  }

  useEffect(() => {
    const token = localStorage.getItem('adminToken')
    if (!token) { router.push('/admin'); return }
    fetchProducts()
    fetchSettings()
    fetchOrders()
  }, [])

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const openCreate = () => {
    setEditProduct(null)
    setForm({ ...EMPTY_FORM })
    setImageFile(null)
    setImagePreview('')
    setShowModal(true)
  }

  const openEdit = (p: ApiProduct) => {
    setEditProduct(p)
    setForm({
      name: p.name, brand: p.brand, description: p.description,
      priceOriginal: String(p.priceOriginal), pricePix: String(p.pricePix),
      discount: String(p.discount), installment: p.installment || '',
      category: p.category, stock: String(p.stock),
      freeShipping: p.freeShipping, isFeatured: p.isFeatured, image: p.image,
      isNew: p.isNew
    } as any)
    setImageFile(null)
    setImagePreview(p.image.startsWith('/uploads') ? `${API_BASE}${p.image}` : p.image)
    setShowModal(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setImageFile(file)
      setImagePreview(URL.createObjectURL(file))
    }
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const data = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        data.append(k, String(v))
      })
      if (imageFile) data.append('image', imageFile)

      if (editProduct) {
        await api.put(`/api/products/${editProduct._id}`, data, true)
        showToast('Produto atualizado!')
      } else {
        await api.post('/api/products', data, true)
        showToast('Produto criado!')
      }
      setShowModal(false)
      fetchProducts()
    } catch { showToast('Erro ao salvar', 'error') }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Remover "${name}"?`)) return
    try {
      await api.delete(`/api/products/${id}`)
      showToast('Removido!')
      fetchProducts()
    } catch { showToast('Erro ao remover', 'error') }
  }

  const saveSetting = async (key: string, value: any) => {
    setLayoutLoading(true)
    try {
      await api.post('/api/settings', { key, value })
      showToast('Salvo!')
      fetchSettings()
    } catch { showToast('Erro ao salvar', 'error') }
    finally { setLayoutLoading(false) }
  }

  const logout = () => {
    localStorage.removeItem('adminToken')
    router.push('/admin')
  }

  const filtered = products.filter(p => {
    const searchStr = search.toLowerCase()
    return p.name.toLowerCase().includes(searchStr) || p.brand.toLowerCase().includes(searchStr)
  }).filter(p => filterCat === 'all' || p.category === filterCat)

  const totalRevenue = products.reduce((acc, p) => acc + (p.pricePix * p.stock), 0);

  return (
    <div style={dashboardStyles.page}>
      {/* TOAST */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: toast.type === 'success' ? '#10b981' : '#ef4444',
          color: '#fff', padding: '14px 22px', borderRadius: 12, fontWeight: 700,
          fontSize: 14, boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
          animation: 'slideIn .3s ease'
        }}>
          {toast.type === 'success' ? '✅' : '❌'} {toast.msg}
        </div>
      )}

      {/* SIDEBAR */}
      <aside style={dashboardStyles.sidebar}>
        <div style={dashboardStyles.logo}>
          <span style={{ fontSize: 22 }}>🛍️</span> K10 Admin
        </div>
        {([
          { id: 'products', icon: '📦', label: 'Produtos' },
          { id: 'collections', icon: '✨', label: 'Coleções' },
          { id: 'hero', icon: '🖼️', label: 'Carrossel Principal' },
          { id: 'new_arrivals', icon: '🆕', label: 'Novidades' },
          { id: 'featured', icon: '⭐', label: 'Destaques' },
          { id: 'promo', icon: '🎁', label: 'Banner Promo' },
          { id: 'categories', icon: '🗂️', label: 'Categorias' },
          { id: 'orders', icon: '🛒', label: 'Pedidos/Pagamentos' },
          { id: 'stats', icon: '📊', label: 'Estatísticas' }
        ] as const).map(item => (
          <div key={item.id} style={dashboardStyles.navItem(tab === item.id)} onClick={() => setTab(item.id)}>
            {item.icon} {item.label}
          </div>
        ))}
        <div style={{ flex: 1 }} />
        <div style={{ ...dashboardStyles.navItem(false), color: '#f87171' }} onClick={logout}>🚪 Sair</div>
      </aside>

      {/* MAIN */}
      <main style={dashboardStyles.main}>
        <div style={dashboardStyles.header}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>
              {tab === 'products' ? '📦 Produtos' : '📊 Estatísticas'}
            </h1>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 4 }}>
              {tab === 'products' ? `${products.length} produtos cadastrados` : 
               tab === 'hero' ? 'Configuração do carrossel principal (Hero)' :
               tab === 'new_arrivals' ? 'Configuração da seção de Novidades' :
               tab === 'featured' ? 'Configuração da seção de Destaques' :
               tab === 'promo' ? 'Configuração do banner promocional' :
               tab === 'categories' ? 'Configuração visual das categorias' :
               'Visão geral do estoque'}
            </p>
          </div>
          {tab === 'products' && (
            <button style={dashboardStyles.btn('linear-gradient(135deg,#667eea,#764ba2)')} onClick={openCreate}>
              + Novo Produto
            </button>
          )}
        </div>

        {/* STAT CARDS MOVED TO STATS TAB */}

        {/* FILTERS */}
        {tab === 'products' && (
          <div style={{ display: 'flex', gap: 12, marginBottom: 20 }}>
            <input
              placeholder="🔍 Buscar produto..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ ...dashboardStyles.input, maxWidth: 280 }}
            />
            <select value={filterCat} onChange={e => setFilterCat(e.target.value)}
              style={{ ...dashboardStyles.input, maxWidth: 180 }}>
              <option value="all">Todas as categorias</option>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
        )}

        {/* PRODUCT TABLE */}
        {tab === 'products' && (
          <div style={{ background: '#16161d', borderRadius: 16, border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                  {['Produto', 'Categoria', 'Preço', 'Estoque', 'Ações'].map(h => (
                    <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={5} style={{ padding: 48, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>Carregando...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan={5} style={{ padding: 48, textAlign: 'center', color: 'rgba(255,255,255,0.3)' }}>
                    {search || filterCat !== 'all' ? 'Nenhum produto encontrado.' : 'Sem produtos. Crie o primeiro!'}
                  </td></tr>
                ) : filtered.map(p => (
                  <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 10, overflow: 'hidden',
                          background: 'rgba(255,255,255,0.05)', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}>
                          {p.image ? (
                            <img
                              src={p.image.startsWith('/uploads') ? `${API_BASE}${p.image}` : p.image}
                              alt={p.name}
                              style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                              onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                            />
                          ) : <span style={{ fontSize: 20 }}>📦</span>}
                        </div>
                        <div>
                          <div style={{ fontWeight: 700, fontSize: 14, color: '#fff' }}>{p.name}</div>
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{p.brand}</div>
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ background: 'rgba(167,139,250,0.15)', color: '#a78bfa', padding: '4px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                        {p.category}
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ fontWeight: 700, color: '#10b981' }}>R$ {p.pricePix?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                      {p.priceOriginal > p.pricePix && (
                        <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.35)', textDecoration: 'line-through' }}>R$ {p.priceOriginal?.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                      )}
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <span style={{ color: p.stock > 5 ? '#10b981' : p.stock > 0 ? '#f59e0b' : '#ef4444', fontWeight: 700 }}>
                        {p.stock} un.
                      </span>
                    </td>
                    <td style={{ padding: '14px 20px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button onClick={() => openEdit(p)}
                          style={{ padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: 'rgba(102,126,234,0.2)', color: '#a78bfa', fontWeight: 700, fontSize: 12 }}>
                          ✏️ Editar
                        </button>
                        <button onClick={() => handleDelete(p._id, p.name)}
                          style={{ padding: '7px 14px', borderRadius: 8, border: 'none', cursor: 'pointer', background: 'rgba(239,68,68,0.15)', color: '#f87171', fontWeight: 700, fontSize: 12 }}>
                          🗑️ Remover
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* TAB: HERO CAROUSEL */}
        {tab === 'hero' && (
          <div style={dashboardStyles.card}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Carrossel Principal (Hero)</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div>
                <label style={dashboardStyles.label}>Título Principal</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.hero_title || ''} 
                  onChange={e => setSettings({...settings, hero_title: e.target.value})}
                />
              </div>
              <div>
                <label style={dashboardStyles.label}>Subtítulo</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.hero_subtitle || ''} 
                  onChange={e => setSettings({...settings, hero_subtitle: e.target.value})}
                />
              </div>
              <div>
                <label style={dashboardStyles.label}>URL da Imagem</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.hero_image || ''} 
                  onChange={e => setSettings({...settings, hero_image: e.target.value})}
                />
              </div>
              <button 
                style={dashboardStyles.btnPrimary} 
                onClick={() => saveSetting('hero_carousel', { 
                  title: settings.hero_title, 
                  subtitle: settings.hero_subtitle, 
                  image: settings.hero_image 
                })}
              >
                Salvar Alterações
              </button>
            </div>
          </div>
        )}

        {/* TAB: NEW ARRIVALS */}
        {tab === 'new_arrivals' && (
          <div style={dashboardStyles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>✨ Layout: Novidades</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Mostrar Seção?</span>
                <input 
                  type="checkbox" 
                  checked={settings.new_arrivals_layout?.show !== false} 
                  onChange={e => setSettings({...settings, new_arrivals_layout: {...settings.new_arrivals_layout, show: e.target.checked}})}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gap: 16 }}>
              <div>
                <label style={dashboardStyles.label}>Título da Seção</label>
                <input style={dashboardStyles.input} value={settings.new_arrivals_layout?.title || ''} 
                  onChange={e => setSettings({...settings, new_arrivals_layout: {...settings.new_arrivals_layout, title: e.target.value}})} />
              </div>
              <div>
                <label style={dashboardStyles.label}>Subtítulo</label>
                <input style={dashboardStyles.input} value={settings.new_arrivals_layout?.subtitle || ''} 
                  onChange={e => setSettings({...settings, new_arrivals_layout: {...settings.new_arrivals_layout, subtitle: e.target.value}})} />
              </div>
              <button style={dashboardStyles.btnPrimary} onClick={() => saveSetting('new_arrivals_layout', settings.new_arrivals_layout)}>
                Salvar Layout Novidades
              </button>
            </div>
          </div>
        )}

        {/* TAB: PROMO BANNER */}
        {tab === 'promo' && (
          <div style={dashboardStyles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>Banner Promocional</h3>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Mostrar Seção?</span>
                <input 
                  type="checkbox" 
                  checked={settings.promo_banner?.show !== false} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, show: e.target.checked}})}
                />
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={dashboardStyles.label}>Badge (Texto Pequeno Superior)</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.promo_banner?.badge || ''} 
                  placeholder="EX: OFERTA ESPECIAL"
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, badge: e.target.value}})}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={dashboardStyles.label}>Título Principal</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.promo_banner?.title || ''} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, title: e.target.value}})}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={dashboardStyles.label}>Descrição / Subtítulo</label>
                <textarea 
                  style={{ ...dashboardStyles.input, height: 80 }} 
                  value={settings.promo_banner?.description || ''} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, description: e.target.value}})}
                />
              </div>
              <div>
                <label style={dashboardStyles.label}>Texto do Botão</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.promo_banner?.button_text || ''} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, button_text: e.target.value}})}
                />
              </div>
              <div>
                <label style={dashboardStyles.label}>Link de Destino</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.promo_banner?.link || ''} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, link: e.target.value}})}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={dashboardStyles.label}>URL da Imagem do Banner</label>
                <input 
                  style={dashboardStyles.input} 
                  value={settings.promo_banner?.image || ''} 
                  onChange={e => setSettings({...settings, promo_banner: {...settings.promo_banner, image: e.target.value}})}
                />
              </div>
              <button 
                style={{ ...dashboardStyles.btnPrimary, gridColumn: '1 / -1' }} 
                onClick={() => saveSetting('promo_banner', settings.promo_banner)}
              >
                Salvar Layout do Banner
              </button>
            </div>
          </div>
        )}

        {/* TAB: CATEGORIES */}
        {tab === 'categories' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={dashboardStyles.card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Categorias em Destaque (Filtros)</h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
                {CATEGORIES.map(cat => {
                  const isFeatured = (settings.featured_categories || []).includes(cat)
                  return (
                    <button
                      key={cat}
                      onClick={() => {
                        const current = settings.featured_categories || []
                        const next = isFeatured ? current.filter((c: string) => c !== cat) : [...current, cat]
                        setSettings({...settings, featured_categories: next})
                      }}
                      style={{
                        padding: '6px 12px', borderRadius: 20, fontSize: 12, border: '1px solid',
                        background: isFeatured ? 'rgba(102,126,234,0.2)' : 'transparent',
                        borderColor: isFeatured ? '#667eea' : 'rgba(255,255,255,0.2)',
                        color: isFeatured ? '#a5b4fc' : '#fff', cursor: 'pointer'
                      }}
                    >
                      {cat}
                    </button>
                  )
                })}
              </div>
              <button 
                style={dashboardStyles.btnPrimary} 
                onClick={() => saveSetting('featured_categories', settings.featured_categories)}
              >
                Salvar Categorias em Destaque
              </button>
            </div>

            <div style={dashboardStyles.card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>🎨 Customização das Categorias</h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 20 }}>
                {CATEGORIES.map(cat => (
                  <div key={cat} style={{ background: 'rgba(255,255,255,0.03)', padding: 16, borderRadius: 12, border: '1px solid rgba(255,255,255,0.06)' }}>
                    <h4 style={{ margin: '0 0 12px', textTransform: 'capitalize', color: '#a78bfa' }}>{cat}</h4>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <div>
                        <label style={dashboardStyles.label}>Nome de Exibição</label>
                        <input 
                          style={dashboardStyles.input} 
                          value={settings[`cat_name_${cat}`] || ''} 
                          placeholder={cat}
                          onChange={e => setSettings({...settings, [`cat_name_${cat}`]: e.target.value})}
                        />
                      </div>
                      <div>
                        <label style={dashboardStyles.label}>Descrição Curta</label>
                        <textarea 
                          style={{ ...dashboardStyles.input, height: 60 }} 
                          value={settings[`cat_desc_${cat}`] || ''} 
                          onChange={e => setSettings({...settings, [`cat_desc_${cat}`]: e.target.value})}
                        />
                      </div>
                      <div>
                        <label style={dashboardStyles.label}>URL da Imagem de Fundo</label>
                        <input 
                          style={dashboardStyles.input} 
                          value={settings[`cat_img_${cat}`] || ''} 
                          onChange={e => setSettings({...settings, [`cat_img_${cat}`]: e.target.value})}
                        />
                      </div>
                      <button 
                        style={{ ...dashboardStyles.btnPrimary, marginTop: 10, fontSize: 12, padding: '8px' }} 
                        onClick={() => saveSetting(`cat_config_${cat}`, { 
                          name: settings[`cat_name_${cat}`], 
                          description: settings[`cat_desc_${cat}`], 
                          image: settings[`cat_img_${cat}`] 
                        })}
                      >
                        Salvar {cat}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
        {/* TAB: FEATURED EDIT */}
        {tab === 'featured' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={dashboardStyles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: 18, fontWeight: 700, margin: 0 }}>⭐ Layout: Produtos em Destaque</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Mostrar Seção?</span>
                  <input 
                    type="checkbox" 
                    checked={settings.featured_layout?.show !== false} 
                    onChange={e => setSettings({...settings, featured_layout: {...settings.featured_layout, show: e.target.checked}})}
                  />
                </div>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={dashboardStyles.label}>Título da Seção</label>
                  <input 
                    style={dashboardStyles.input} 
                    value={settings.featured_layout?.title || settings.featured_title || ''} 
                    onChange={e => setSettings({...settings, featured_layout: {...settings.featured_layout, title: e.target.value}})}
                  />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Subtítulo</label>
                  <input 
                    style={dashboardStyles.input} 
                    value={settings.featured_layout?.subtitle || settings.featured_subtitle || ''} 
                    onChange={e => setSettings({...settings, featured_layout: {...settings.featured_layout, subtitle: e.target.value}})}
                  />
                </div>
                <button 
                  style={dashboardStyles.btnPrimary} 
                  onClick={() => saveSetting('featured_layout', settings.featured_layout)}
                >
                  Salvar Layout de Destaques
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: COLLECTIONS */}
        {tab === 'collections' && (
          <div style={dashboardStyles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div>
                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700 }}>✨ Gestão de Coleções (Home)</h2>
                <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 4 }}>Defina quais produtos aparecem na vitrine principal</div>
              </div>
              <button 
                onClick={async () => {
                  setSaving(true)
                  try {
                    showToast('Atualizando coleções...')
                    await fetchProducts()
                    showToast('Página inicial atualizada com sucesso!', 'success')
                  } finally {
                    setSaving(false)
                  }
                }}
                disabled={saving}
                style={{ ...dashboardStyles.btnPrimary, width: 'auto', padding: '10px 24px' }}
              >
                {saving ? 'Atualizando...' : '🔄 Atualizar Loja'}
              </button>
            </div>
            
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                    <th style={{ textAlign: 'left', padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: 12, textTransform: 'uppercase' }}>Produto</th>
                    <th style={{ textAlign: 'center', padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: 12, textTransform: 'uppercase' }}>Novidade ✨</th>
                    <th style={{ textAlign: 'center', padding: '12px 16px', color: 'rgba(255,255,255,0.4)', fontSize: 12, textTransform: 'uppercase' }}>Destaque ⭐</th>
                  </tr>
                </thead>
                <tbody>
                  {products.length === 0 ? (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', padding: '40px', color: 'rgba(255,255,255,0.2)' }}>
                        Nenhum produto cadastrado para gerenciar.
                      </td>
                    </tr>
                  ) : (
                    products.map(p => (
                      <tr key={p._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', transition: 'background .2s' }}>
                        <td style={{ padding: '16px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                            <img src={getImageUrl(p.image)} alt="" style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'cover', background: 'rgba(255,255,255,0.05)' }} />
                            <div>
                              <div style={{ fontWeight: 600, fontSize: 14 }}>{p.name}</div>
                              <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'capitalize' }}>{p.category}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <input 
                            type="checkbox" 
                            checked={!!p.isNew} 
                            onChange={async (e) => {
                              const val = e.target.checked;
                              console.log('Atualizando isNew:', p._id, val);
                              try {
                                await api.put(`/api/products/${p._id}`, { isNew: val })
                                console.log('Sucesso isNew');
                                fetchProducts()
                              } catch (err: any) {
                                console.error('Erro isNew:', err);
                                const msg = err.response?.data?.message || 'Erro ao atualizar';
                                showToast(msg, 'error')
                              }
                            }}
                            style={{ width: 20, height: 20, cursor: 'pointer', accentColor: '#10b981' }}
                          />
                        </td>
                        <td style={{ padding: '16px', textAlign: 'center' }}>
                          <input 
                            type="checkbox" 
                            checked={!!p.isFeatured} 
                            onChange={async (e) => {
                              const val = e.target.checked;
                              console.log('Atualizando isFeatured:', p._id, val);
                              try {
                                await api.put(`/api/products/${p._id}`, { isFeatured: val })
                                console.log('Sucesso isFeatured');
                                fetchProducts()
                              } catch (err: any) {
                                console.error('Erro isFeatured:', err);
                                const msg = err.response?.data?.message || 'Erro ao atualizar';
                                showToast(msg, 'error')
                              }
                            }}
                            style={{ width: 20, height: 20, cursor: 'pointer', accentColor: '#fbbf24' }}
                          />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* TAB: STATS & PIX KEY */}
        {tab === 'stats' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>
            <div style={dashboardStyles.card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 16 }}>🔑 Chave PIX da Loja (Para Recebimento Manual)</h3>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginBottom: 16 }}>
                Esta chave será exibida para o cliente no checkout quando ele escolher PIX, Boleto ou Cartão.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <input 
                  style={dashboardStyles.input} 
                  placeholder="E-mail, CPF, CNPJ ou Telefone"
                  value={settings.store_pix || ''}
                  onChange={e => setSettings({...settings, store_pix: e.target.value})}
                />
                <button 
                  onClick={() => saveSetting('store_pix', settings.store_pix)}
                  style={{ ...dashboardStyles.btn('#10b981'), width: 140 }}
                >
                  Salvar Chave
                </button>
              </div>
            </div>

            {/* STAT CARDS */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 16 }}>
              {[
                { label: 'Total Produtos', value: products.length, icon: '📦', color: '#667eea' },
                { label: 'Valor em Estoque', value: `R$ ${totalRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`, icon: '💰', color: '#10b981' },
                { label: 'Categorias', value: [...new Set(products.map(p => p.category))].length, icon: '🗂️', color: '#f59e0b' },
              ].map((c, i) => (
                <div key={i} style={dashboardStyles.statCard(c.color)}>
                  <div style={{ fontSize: 24, marginBottom: 8 }}>{c.icon}</div>
                  <div style={{ fontSize: 22, fontWeight: 800, color: '#fff' }}>{c.value}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.5)', marginTop: 4 }}>{c.label}</div>
                </div>
              ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 20 }}>
            {CATEGORIES.map(cat => {
              const catProducts = products.filter(p => p.category === cat)
              return (
                <div key={cat} style={{ background: '#16161d', borderRadius: 16, padding: 24, border: '1px solid rgba(255,255,255,0.06)', display: 'flex', flexDirection: 'column' }}>
                  <h3 style={{ margin: '0 0 16px', textTransform: 'capitalize', fontSize: 16, color: 'rgba(255,255,255,0.6)' }}>{cat}</h3>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 32, fontWeight: 800, color: '#a78bfa' }}>{catProducts.length}</div>
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, marginTop: 4 }}>produtos cadastrados</div>
                  </div>
                </div>
              )
            })}
            </div>
          </div>
        )}

        {/* TAB: ORDERS / PAYMENTS */}
        {tab === 'orders' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div style={dashboardStyles.card}>
              <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>🛍️ Pedidos e Comprovantes</h3>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
                      <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>CLIENTE</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>VALOR</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>FORMA</th>
                      <th style={{ textAlign: 'center', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>COMPROVANTE</th>
                      <th style={{ textAlign: 'left', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>STATUS</th>
                      <th style={{ textAlign: 'right', padding: '12px', color: 'rgba(255,255,255,0.4)', fontSize: 12 }}>AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.length === 0 ? (
                      <tr><td colSpan={6} style={{ padding: 40, textAlign: 'center', color: 'rgba(255,255,255,0.2)' }}>Nenhum pedido realizado.</td></tr>
                    ) : (
                      orders.map(order => (
                        <tr key={order._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.03)' }}>
                          <td style={{ padding: '16px 12px' }}>
                            <div style={{ fontWeight: 600 }}>{order.user?.name}</div>
                            <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>{order.user?.email}</div>
                          </td>
                          <td style={{ padding: '16px 12px', fontWeight: 700, color: '#10b981' }}>R$ {order.total.toFixed(2)}</td>
                          <td style={{ padding: '16px 12px' }}>
                             <span style={{ fontSize: 11, background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{order.billingType}</span>
                          </td>
                          <td style={{ padding: '16px 12px', textAlign: 'center' }}>
                            {order.receipt ? (
                              <a href={`${API_BASE}${order.receipt}`} target="_blank" rel="noreferrer" style={{ color: '#667eea', fontSize: 12, fontWeight: 700, textDecoration: 'underline' }}>
                                Ver Foto 📷
                              </a>
                            ) : <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: 11 }}>Aguardando...</span>}
                          </td>
                          <td style={{ padding: '16px 12px' }}>
                            <span style={{ 
                              padding: '4px 10px', borderRadius: 20, fontSize: 10, fontWeight: 800,
                              background: order.status === 'PAID' ? '#10b98122' : order.status === 'CANCELLED' ? '#ef444422' : '#f59e0b22',
                              color: order.status === 'PAID' ? '#10b981' : order.status === 'CANCELLED' ? '#ef4444' : '#f59e0b'
                            }}>
                              {order.status === 'PAID' ? 'APROVADO' : order.status === 'CANCELLED' ? 'CANCELADO' : 'PENDENTE'}
                            </span>
                          </td>
                          <td style={{ padding: '16px 12px', textAlign: 'right' }}>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                              {order.status === 'PENDING' && (
                                <>
                                  <button onClick={async () => {
                                    if(confirm('Aprovar pagamento?')) {
                                      await api.put(`/api/orders/${order._id}/status`, { status: 'PAID' })
                                      showToast('Pedido Aprovado!')
                                      fetchOrders()
                                    }
                                  }} style={{ background: '#10b981', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>✓</button>
                                  <button onClick={async () => {
                                    if(confirm('Cancelar pedido?')) {
                                      await api.put(`/api/orders/${order._id}/status`, { status: 'CANCELLED' })
                                      showToast('Pedido Cancelado')
                                      fetchOrders()
                                    }
                                  }} style={{ background: '#ef4444', border: 'none', color: '#fff', padding: '6px 12px', borderRadius: 6, fontSize: 11, fontWeight: 700, cursor: 'pointer' }}>✕</button>
                                </>
                              )}
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODAL */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: 20
        }}>
          <div style={{
            background: '#16161d', borderRadius: 20, padding: '36px 32px',
            width: '100%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto',
            border: '1px solid rgba(255,255,255,0.1)', boxShadow: '0 30px 80px rgba(0,0,0,0.6)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
              <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800 }}>
                {editProduct ? '✏️ Editar Produto' : '📦 Novo Produto'}
              </h2>
              <button onClick={() => setShowModal(false)}
                style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', width: 32, height: 32, borderRadius: 8, cursor: 'pointer', fontSize: 16 }}>✕</button>
            </div>

            <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Image Upload */}
              <div>
                <label style={dashboardStyles.label}>Foto do Produto</label>
                <div
                  onClick={() => fileRef.current?.click()}
                  style={{
                    width: '100%', height: 140, borderRadius: 12, border: '2px dashed rgba(167,139,250,0.4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer', overflow: 'hidden', position: 'relative',
                    background: imagePreview ? 'transparent' : 'rgba(167,139,250,0.05)'
                  }}>
                  {imagePreview ? (
                    <img src={imagePreview} alt="preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ textAlign: 'center', color: 'rgba(255,255,255,0.4)' }}>
                      <div style={{ fontSize: 28, marginBottom: 8 }}>📷</div>
                      <div style={{ fontSize: 13 }}>Clique para enviar foto</div>
                    </div>
                  )}
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
                {!imageFile && (
                  <div style={{ marginTop: 8 }}>
                    <label style={dashboardStyles.label}>ou URL da imagem</label>
                    <input style={dashboardStyles.input} placeholder="https://..." value={form.image}
                      onChange={e => { setForm({ ...form, image: e.target.value }); setImagePreview(e.target.value) }} />
                  </div>
                )}
              </div>

              {/* Grid 2 cols */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                <div>
                  <label style={dashboardStyles.label}>Nome *</label>
                  <input required style={dashboardStyles.input} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Nome do produto" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Marca *</label>
                  <input required style={dashboardStyles.input} value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} placeholder="Marca" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Preço Original (R$) *</label>
                  <input required type="number" step="0.01" style={dashboardStyles.input} value={form.priceOriginal}
                    onChange={e => setForm({ ...form, priceOriginal: e.target.value })} placeholder="0,00" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Preço PIX (R$) *</label>
                  <input required type="number" step="0.01" style={dashboardStyles.input} value={form.pricePix}
                    onChange={e => setForm({ ...form, pricePix: e.target.value })} placeholder="0,00" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Desconto (%)</label>
                  <input type="number" style={dashboardStyles.input} value={form.discount}
                    onChange={e => setForm({ ...form, discount: e.target.value })} placeholder="0" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Estoque</label>
                  <input type="number" style={dashboardStyles.input} value={form.stock}
                    onChange={e => setForm({ ...form, stock: e.target.value })} placeholder="10" />
                </div>
                <div>
                  <label style={dashboardStyles.label}>Categoria *</label>
                  <select required style={dashboardStyles.input} value={form.category}
                    onChange={e => setForm({ ...form, category: e.target.value })}>
                    {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={dashboardStyles.label}>Parcelamento</label>
                  <input style={dashboardStyles.input} value={form.installment}
                    onChange={e => setForm({ ...form, installment: e.target.value })} placeholder="12x sem juros" />
                </div>
              </div>

              <div>
                <label style={dashboardStyles.label}>Descrição</label>
                <textarea rows={3} style={{ ...dashboardStyles.input, resize: 'vertical' }} value={form.description}
                  onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Descrição detalhada do produto..." />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                  <input type="checkbox" checked={form.freeShipping}
                    onChange={e => setForm({ ...form, freeShipping: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#a78bfa' }} />
                  🚚 Frete Grátis
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                  <input type="checkbox" checked={form.isFeatured}
                    onChange={e => setForm({ ...form, isFeatured: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#fbbf24' }} />
                  ⭐ Produto em Destaque (Aparece na Home)
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', color: 'rgba(255,255,255,0.7)', fontSize: 14 }}>
                  <input type="checkbox" checked={form.isNew}
                    onChange={e => setForm({ ...form, isNew: e.target.checked })}
                    style={{ width: 16, height: 16, accentColor: '#10b981' }} />
                  ✨ Novidade (Marca o produto como NOVO)
                </label>
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 8 }}>
                <button type="button" onClick={() => setShowModal(false)}
                  style={{ flex: 1, padding: '12px', borderRadius: 12, border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(255,255,255,0.6)', fontWeight: 700, cursor: 'pointer', fontSize: 14 }}>
                  Cancelar
                </button>
                <button type="submit" disabled={saving}
                  style={{ flex: 1, padding: '12px', borderRadius: 12, border: 'none', background: saving ? 'rgba(102,126,234,0.5)' : 'linear-gradient(135deg,#667eea,#764ba2)', color: '#fff', fontWeight: 700, cursor: saving ? 'not-allowed' : 'pointer', fontSize: 14 }}>
                  {saving ? 'Salvando...' : editProduct ? 'Salvar Alterações' : 'Criar Produto'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes slideIn { from { transform: translateX(100px); opacity:0 } to { transform: translateX(0); opacity:1 } }
        ::-webkit-scrollbar { width: 6px } 
        ::-webkit-scrollbar-track { background: transparent }
        ::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 3px }
        select option { background: #16161d; color: #fff; }
      `}</style>
    </div>
  )
}
