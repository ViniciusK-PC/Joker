'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { useCartStore } from '@/lib/store'
import { useAuthStore } from '@/lib/authStore'
import api from '@/lib/api'
import { Button } from '@/components/ui/button'
import { QrCode, CreditCard, FileText, CheckCircle2, Upload, Copy, ExternalLink } from 'lucide-react'

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore()
  const { user } = useAuthStore()
  const router = useRouter()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [billingType, setBillingType] = useState<'PIX' | 'BOLETO' | 'CREDIT_CARD'>('PIX')
  const [pixKey, setPixKey] = useState('')
  
  const [isFinished, setIsFinished] = useState(false)
  const [order, setOrder] = useState<any>(null)
  const [receiptFile, setReceiptFile] = useState<File | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  useEffect(() => {
    // Buscar chave PIX das configurações
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/settings`)
      .then(res => res.json())
      .then(data => {
        if (data.store_pix) setPixKey(data.store_pix)
      })
      .catch(() => setPixKey('Sua Chave Aqui'))

    if (!user) {
      router.push('/login')
    } else if (items.length === 0 && !order && !isFinished) {
      router.push('/')
    }
  }, [user, items, router, order, isFinished])

  if (!user || (items.length === 0 && !order && !isFinished)) return null

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      const res = await api.post('/api/orders', {
        products: items,
        billingType,
        total: getTotalPrice()
      })
      setOrder(res)
      clearCart()
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar pedido.')
    } finally {
      setLoading(false)
    }
  }

  const handleUploadReceipt = async () => {
    if (!receiptFile || !order) return
    setIsUploading(true)
    setError('')

    const formData = new FormData()
    formData.append('receipt', receiptFile)

    try {
      await api.put(`/api/orders/${order._id}/receipt`, formData, true)
      setIsFinished(true)
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao enviar comprovante.')
    } finally {
      setIsUploading(false)
    }
  }

  // Tela Final: Comprovante Enviado
  if (isFinished) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center min-h-[60vh]">
        <div className="mb-6 relative inline-block">
          <CheckCircle2 className="w-24 h-24 text-green-500 mx-auto" />
          <div className="absolute inset-0 animate-ping rounded-full bg-green-500/20" />
        </div>
        <h1 className="text-4xl font-bold mb-4">Comprovante Enviado! 🎉</h1>
        <p className="text-xl text-muted-foreground mb-12">
          Recebemos o seu comprovante com sucesso. Nossa equipe vai conferir o pagamento e aprovar seu pedido em breve.
        </p>
        <div className="space-y-4">
          <Button size="lg" className="px-12 py-6 text-lg font-bold" onClick={() => router.push('/perfil')}>
            Ver Meus Pedidos
          </Button>
          <br />
          <Button variant="ghost" onClick={() => router.push('/')}>
            Voltar para a Loja
          </Button>
        </div>
      </div>
    )
  }

  // Tela de Instruções de Pagamento (Pós-Pedido)
  if (order) {
    return (
      <div className="container mx-auto px-4 py-16 max-w-2xl text-center min-h-[60vh]">
        <CheckCircle2 className="w-20 h-20 text-green-500 mx-auto mb-6" />
        <h1 className="text-3xl font-bold mb-4">Pedido Realizado!</h1>
        <p className="text-muted-foreground mb-8">
          Para confirmar sua compra via <strong>{billingType}</strong>, realize a transferência PIX abaixo:
        </p>

        <div className="bg-card p-8 rounded-2xl shadow-sm border border-border text-left w-full max-w-md mx-auto mb-12">
          <div className="space-y-6">
            <div className="p-4 bg-primary/5 rounded-xl border border-primary/10 text-center">
              <p className="text-sm text-primary font-medium mb-1">Valor do Pedido</p>
              <p className="text-3xl font-bold">R$ {order.total.toFixed(2)}</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Chave PIX do Vendedor:</label>
              <div className="flex gap-2">
                <input 
                  type="text" 
                  readOnly 
                  value={pixKey} 
                  className="w-full text-sm p-3 rounded bg-secondary border border-border font-mono"
                />
                <Button variant="outline" onClick={() => {
                  navigator.clipboard.writeText(pixKey)
                  alert('Chave copiada!')
                }}>
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t border-border">
              <label className="text-sm font-medium block mb-3">Anexar Comprovante (Obrigatório):</label>
              <div className="space-y-4">
                <div className="relative border-2 border-dashed border-border rounded-xl p-8 text-center hover:border-primary transition-colors cursor-pointer">
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                  <Upload className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                  <p className="text-sm text-muted-foreground">
                    {receiptFile ? receiptFile.name : 'Clique para enviar a foto do comprovante'}
                  </p>
                </div>
                
                <Button 
                  onClick={handleUploadReceipt} 
                  disabled={!receiptFile || isUploading} 
                  className="w-full py-6 text-lg font-bold"
                >
                  {isUploading ? 'Enviando...' : 'Enviar Comprovante'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <h1 className="text-3xl font-serif font-bold mb-8">Finalizar Compra</h1>

      <div className="grid lg:grid-cols-3 gap-12 items-start">
        <div className="lg:col-span-2 space-y-8">
          <section className="bg-card p-6 md:p-8 rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-6">Dados do Cliente</h2>
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Nome</label>
                <input type="text" disabled value={user.name} className="w-full p-3 rounded-lg border bg-secondary/50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">E-mail</label>
                <input type="email" disabled value={user.email} className="w-full p-3 rounded-lg border bg-secondary/50" />
              </div>
            </div>
          </section>

          <section className="bg-card p-6 md:p-8 rounded-2xl border border-border">
            <h2 className="text-xl font-bold mb-6">Escolha como quer pagar</h2>
            <p className="text-sm text-muted-foreground mb-6">
              Todos os pagamentos são manuais via PIX para o vendedor. Escolha o rótulo apenas para controle:
            </p>
            <div className="grid md:grid-cols-3 gap-4">
              <button
                type="button"
                onClick={() => setBillingType('PIX')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  billingType === 'PIX' ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/50 text-muted-foreground'
                }`}
              >
                <QrCode className="w-8 h-8 mb-3" />
                <span className="font-bold">PIX</span>
              </button>
              
              <button
                type="button"
                onClick={() => setBillingType('BOLETO')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  billingType === 'BOLETO' ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/50 text-muted-foreground'
                }`}
              >
                <FileText className="w-8 h-8 mb-3" />
                <span className="font-bold">Boleto</span>
              </button>

              <button
                type="button"
                onClick={() => setBillingType('CREDIT_CARD')}
                className={`flex flex-col items-center justify-center p-6 rounded-xl border-2 transition-all ${
                  billingType === 'CREDIT_CARD' ? 'border-primary bg-primary/5 text-primary' : 'border-border hover:border-primary/50 text-muted-foreground'
                }`}
              >
                <CreditCard className="w-8 h-8 mb-3" />
                <span className="font-bold">Cartão</span>
              </button>
            </div>
          </section>

          {error && (
            <div className="bg-red-500/10 text-red-600 border border-red-500/20 p-4 rounded-lg">
              {error}
            </div>
          )}
        </div>

        <aside className="bg-card p-6 rounded-2xl border border-border sticky top-24">
          <h2 className="font-bold text-lg mb-6">Resumo do Pedido</h2>
          
          <div className="space-y-4 mb-6 max-h-64 overflow-y-auto pr-2">
            {items.map((item: any, idx: number) => (
              <div key={item.id || idx} className="flex gap-4">
                <div className="relative w-16 h-16 rounded-md overflow-hidden bg-secondary shrink-0">
                  <Image src={item.image.startsWith('http') ? item.image : (process.env.NEXT_PUBLIC_API_URL + item.image)} alt={item.name} fill className="object-cover" />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-medium line-clamp-2">{item.name}</h4>
                  <p className="text-sm text-muted-foreground">Qtd: {item.quantity}</p>
                </div>
                <p className="font-medium">R$ {(item.price * item.quantity).toFixed(2)}</p>
              </div>
            ))}
          </div>

          <div className="border-t border-border pt-4 mb-6">
            <div className="flex justify-between font-bold text-lg">
              <span>Total</span>
              <span>R$ {getTotalPrice().toFixed(2)}</span>
            </div>
          </div>

          <Button 
            onClick={handleCreateOrder} 
            disabled={loading} 
            className="w-full py-6 text-lg font-bold"
          >
            {loading ? 'Processando...' : 'Finalizar Pedido'}
          </Button>
          <p className="text-xs text-center text-muted-foreground mt-4 italic">
            Pagamento direto para o vendedor via PIX.
          </p>
        </aside>
      </div>
    </div>
  )
}
