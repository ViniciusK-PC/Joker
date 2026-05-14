'use client'

import { useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/authStore'
import { Button } from '@/components/ui/button'

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const redirect = searchParams.get('redirect')
  
  const login = useAuthStore((state) => state.login)
  
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await api.post('/api/auth/register', form)
      login(res.user, res.token)
      if (redirect === 'carrinho') {
        router.push('/') // ou para checkout
      } else {
        router.push('/')
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Erro ao criar conta. Tente outro e-mail.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/30 px-4">
      <div className="w-full max-w-md bg-card p-8 rounded-2xl shadow-xl border border-border">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold font-serif mb-2">Criar Conta</h1>
          <p className="text-muted-foreground text-sm">
            Cadastre-se para aproveitar ofertas e finalizar suas compras.
          </p>
        </div>

        {error && (
          <div className="bg-destructive/15 text-destructive text-sm p-3 rounded-lg mb-6 text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Nome Completo</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 rounded-lg border border-border bg-background outline-none focus:border-primary transition-colors"
              placeholder="Seu nome"
              value={form.name}
              onChange={e => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">E-mail</label>
            <input
              type="email"
              required
              className="w-full px-4 py-2 rounded-lg border border-border bg-background outline-none focus:border-primary transition-colors"
              placeholder="seu@email.com"
              value={form.email}
              onChange={e => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Senha</label>
            <input
              type="password"
              required
              className="w-full px-4 py-2 rounded-lg border border-border bg-background outline-none focus:border-primary transition-colors"
              placeholder="••••••••"
              value={form.password}
              onChange={e => setForm({ ...form, password: e.target.value })}
            />
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? 'Criando conta...' : 'Cadastrar'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground mt-6">
          Já tem uma conta?{' '}
          <Link href={`/login${redirect ? `?redirect=${redirect}` : ''}`} className="text-primary font-semibold hover:underline">
            Entre aqui
          </Link>
        </p>
      </div>
    </div>
  )
}
