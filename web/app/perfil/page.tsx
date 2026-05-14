'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/authStore'
import { Button } from '@/components/ui/button'
import { Camera, User, CreditCard, Lock, Plus, Trash2 } from 'lucide-react'

export default function ProfilePage() {
  const { user, token, login, logout } = useAuthStore()
  const router = useRouter()
  const fileRef = useRef<HTMLInputElement>(null)

  const [tab, setTab] = useState<'profile' | 'payment'>('profile')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ text: '', type: '' })

  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    password: ''
  })

  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || '')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)

  const [paymentMethods, setPaymentMethods] = useState<any[]>(user?.paymentMethods || [])
  const [newMethodType, setNewMethodType] = useState<'credit' | 'pix'>('credit')
  const [newCard, setNewCard] = useState({ cardNumber: '', cardName: '', expiry: '', cvv: '' })
  const [newPix, setNewPix] = useState('')
  const [showAddMethod, setShowAddMethod] = useState(false)

  useEffect(() => {
    if (!user) {
      router.push('/login')
    }
  }, [user, router])

  if (!user) return null

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setAvatarFile(file)
      setAvatarPreview(URL.createObjectURL(file))
    }
  }

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage({ text: '', type: '' })

    try {
      const data = new FormData()
      if (form.name !== user.name) data.append('name', form.name)
      if (form.email !== user.email) data.append('email', form.email)
      if (form.password) data.append('password', form.password)
      if (avatarFile) data.append('avatar', avatarFile)

      const res = await api.put('/api/auth/me', data, true) // true para enviar token
      
      // Atualiza o store com o novo usuário
      login(res, token as string)
      setForm({ ...form, password: '' })
      setMessage({ text: 'Perfil atualizado com sucesso!', type: 'success' })
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Erro ao atualizar perfil.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const newMethod = newMethodType === 'credit' 
        ? { ...newCard, type: 'credit' }
        : { pixKey: newPix, type: 'pix' }

      const updatedMethods = [...paymentMethods, newMethod]
      
      const res = await api.put('/api/auth/me', {
        paymentMethods: updatedMethods
      })
      
      setPaymentMethods(res.paymentMethods || updatedMethods)
      login(res, token as string)
      setShowAddMethod(false)
      setNewCard({ cardNumber: '', cardName: '', expiry: '', cvv: '' })
      setNewPix('')
      setMessage({ text: 'Método adicionado com sucesso!', type: 'success' })
    } catch (err: any) {
      setMessage({ text: err.response?.data?.message || 'Erro ao adicionar método.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const handleRemoveCard = async (index: number) => {
    setLoading(true)
    try {
      const updatedMethods = paymentMethods.filter((_, i) => i !== index)
      
      const res = await api.put('/api/auth/me', {
        paymentMethods: updatedMethods
      })
      
      setPaymentMethods(res.paymentMethods || updatedMethods)
      login(res, token as string)
      setMessage({ text: 'Cartão removido.', type: 'success' })
    } catch (err) {
      setMessage({ text: 'Erro ao remover cartão.', type: 'error' })
    } finally {
      setLoading(false)
    }
  }

  const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000'

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl min-h-screen">
      <h1 className="text-3xl font-serif font-bold mb-8">Minha Conta</h1>

      <div className="flex flex-col md:flex-row gap-8 items-start">
        {/* Sidebar */}
        <aside className="space-y-2 w-full" style={{ maxWidth: '280px', flexShrink: 0 }}>
          <button
            onClick={() => setTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              tab === 'profile' ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-secondary text-muted-foreground'
            }`}
          >
            <User className="w-5 h-5" /> Dados Pessoais
          </button>
          <button
            onClick={() => setTab('payment')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
              tab === 'payment' ? 'bg-primary text-primary-foreground font-medium' : 'hover:bg-secondary text-muted-foreground'
            }`}
          >
            <CreditCard className="w-5 h-5" /> Formas de Pagamento
          </button>
          <div className="pt-6 mt-6 border-t border-border">
            <button
              onClick={() => { logout(); router.push('/') }}
              className="w-full text-left px-4 py-3 text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
            >
              Sair da Conta
            </button>
          </div>
        </aside>

        {/* Content */}
        <main className="w-full" style={{ flex: 1, minWidth: 0 }}>
          {message.text && (
            <div className={`p-4 rounded-lg mb-6 ${message.type === 'success' ? 'bg-green-500/10 text-green-600 border border-green-500/20' : 'bg-red-500/10 text-red-600 border border-red-500/20'}`}>
              {message.text}
            </div>
          )}

          {tab === 'profile' && (
            <div className="bg-card p-6 md:p-8 rounded-2xl shadow-sm border border-border">
              <h2 className="text-xl font-bold mb-6">Dados Pessoais</h2>
              
              <form onSubmit={handleUpdateProfile} className="space-y-6">
                {/* Avatar */}
                <div className="flex items-center gap-6">
                  <div 
                    className="relative w-24 h-24 rounded-full bg-secondary overflow-hidden flex items-center justify-center cursor-pointer group border-2 border-transparent hover:border-primary transition-all"
                    onClick={() => fileRef.current?.click()}
                  >
                    {avatarPreview ? (
                      <img src={avatarPreview.startsWith('blob:') ? avatarPreview : `${API_BASE}${avatarPreview}`} alt="Avatar" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-10 h-10 text-muted-foreground" />
                    )}
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-medium">Foto de Perfil</h3>
                    <p className="text-sm text-muted-foreground mb-2">Clique na imagem para alterar</p>
                    <input type="file" ref={fileRef} accept="image/*" className="hidden" onChange={handleFileChange} />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Nome Completo</label>
                    <input 
                      type="text" 
                      className="w-full p-3 rounded-lg border border-border bg-background focus:border-primary outline-none"
                      value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">E-mail</label>
                    <input 
                      type="email" 
                      className="w-full p-3 rounded-lg border border-border bg-background focus:border-primary outline-none"
                      value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                    />
                  </div>
                </div>

                <div className="pt-6 border-t border-border">
                  <h3 className="font-bold flex items-center gap-2 mb-4"><Lock className="w-4 h-4"/> Alterar Senha</h3>
                  <div className="space-y-2 max-w-md">
                    <label className="text-sm text-muted-foreground">Nova senha (deixe em branco para manter)</label>
                    <input 
                      type="password" 
                      placeholder="••••••••"
                      className="w-full p-3 rounded-lg border border-border bg-background focus:border-primary outline-none"
                      value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                    />
                  </div>
                </div>

                <Button type="submit" disabled={loading} size="lg">
                  {loading ? 'Salvando...' : 'Salvar Alterações'}
                </Button>
              </form>
            </div>
          )}

          {tab === 'payment' && (
            <div className="bg-card p-6 md:p-8 rounded-2xl shadow-sm border border-border">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold">Métodos de Pagamento</h2>
                {!showAddMethod && (
                  <Button onClick={() => setShowAddMethod(true)} variant="outline" size="sm" className="gap-2">
                    <Plus className="w-4 h-4"/> Adicionar Método
                  </Button>
                )}
              </div>

              {showAddMethod ? (
                <form onSubmit={handleAddCard} className="bg-secondary/30 p-6 rounded-xl border border-border mb-8">
                  <div className="flex gap-4 mb-6">
                    <Button 
                      type="button" 
                      variant={newMethodType === 'credit' ? 'default' : 'outline'} 
                      onClick={() => setNewMethodType('credit')}
                    >
                      Cartão de Crédito
                    </Button>
                    <Button 
                      type="button" 
                      variant={newMethodType === 'pix' ? 'default' : 'outline'} 
                      onClick={() => setNewMethodType('pix')}
                    >
                      Chave PIX
                    </Button>
                  </div>

                  {newMethodType === 'credit' ? (
                    <div className="grid gap-4">
                      <div className="space-y-1">
                        <label className="text-sm">Número do Cartão</label>
                        <input required type="text" placeholder="0000 0000 0000 0000" className="w-full p-3 rounded-lg border border-border bg-background outline-none"
                          value={newCard.cardNumber} onChange={e => setNewCard({...newCard, cardNumber: e.target.value})} />
                      </div>
                      <div className="space-y-1">
                        <label className="text-sm">Nome Impresso no Cartão</label>
                        <input required type="text" placeholder="JOAO M SILVA" className="w-full p-3 rounded-lg border border-border bg-background outline-none uppercase"
                          value={newCard.cardName} onChange={e => setNewCard({...newCard, cardName: e.target.value.toUpperCase()})} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <label className="text-sm">Validade (MM/AA)</label>
                          <input required type="text" placeholder="12/29" className="w-full p-3 rounded-lg border border-border bg-background outline-none"
                            value={newCard.expiry} onChange={e => setNewCard({...newCard, expiry: e.target.value})} />
                        </div>
                        <div className="space-y-1">
                          <label className="text-sm">CVV</label>
                          <input required type="text" placeholder="123" className="w-full p-3 rounded-lg border border-border bg-background outline-none"
                            value={newCard.cvv} onChange={e => setNewCard({...newCard, cvv: e.target.value})} />
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      <div className="space-y-1">
                        <label className="text-sm">Sua Chave PIX</label>
                        <input required type="text" placeholder="CPF, E-mail, Celular ou Chave Aleatória" className="w-full p-3 rounded-lg border border-border bg-background outline-none"
                          value={newPix} onChange={e => setNewPix(e.target.value)} />
                      </div>
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
                    <Button type="button" variant="ghost" onClick={() => setShowAddMethod(false)}>Cancelar</Button>
                    <Button type="submit" disabled={loading}>{loading ? 'Salvando...' : 'Salvar Método'}</Button>
                  </div>
                </form>
              ) : null}

              <div className="space-y-4">
                {paymentMethods.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">Nenhum método cadastrado.</p>
                ) : (
                  paymentMethods.map((method, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border border-border rounded-xl bg-background">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-8 bg-primary/10 rounded flex items-center justify-center">
                          {method.type === 'pix' ? (
                            <span className="text-primary font-bold text-xs">PIX</span>
                          ) : (
                            <CreditCard className="w-5 h-5 text-primary" />
                          )}
                        </div>
                        <div>
                          {method.type === 'pix' ? (
                            <>
                              <p className="font-bold">Chave PIX</p>
                              <p className="text-sm text-muted-foreground">{method.pixKey}</p>
                            </>
                          ) : (
                            <>
                              <p className="font-bold tracking-widest">•••• •••• •••• {method.cardNumber?.slice(-4)}</p>
                              <p className="text-sm text-muted-foreground">{method.cardName}</p>
                            </>
                          )}
                        </div>
                      </div>
                      <button onClick={() => handleRemoveCard(index)} className="p-2 text-destructive hover:bg-destructive/10 rounded-full transition-colors">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  ))
                )}
              </div>

            </div>
          )}
        </main>
      </div>
    </div>
  )
}
