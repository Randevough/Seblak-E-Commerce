'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getLocalCart } from '@/lib/cart'
import { cn } from '@/lib/utils'
import { Loader } from 'lucide-react'
import { useSearchParams } from 'next/navigation'
import * as React from 'react'
import { toast } from 'react-hot-toast'

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
   const searchParams = useSearchParams()
   const nextUrl = searchParams.get('next') || '/'

   const [mode, setMode] = React.useState<'login' | 'register'>('login')
   const [isLoading, setIsLoading] = React.useState<boolean>(false)
   const [name, setName] = React.useState<string>('')
   const [email, setEmail] = React.useState<string>('')
   const [password, setPassword] = React.useState<string>('')
   const [errorMsg, setErrorMsg] = React.useState<string>('')

   async function handleSubmit(e: React.FormEvent) {
      e.preventDefault()
      setErrorMsg('')

      if (!email.trim() || !email.includes('@')) {
         setErrorMsg('Masukkan alamat email yang valid.')
         return
      }
      if (password.length < 6) {
         setErrorMsg('Password minimal 6 karakter.')
         return
      }
      if (mode === 'register' && !name.trim()) {
         setErrorMsg('Nama lengkap wajib diisi.')
         return
      }

      try {
         setIsLoading(true)
         const endpoint =
            mode === 'login' ? '/api/auth/login' : '/api/auth/register'
         const payload =
            mode === 'login'
               ? { email: email.trim(), password, cart: getLocalCart() }
               : {
                    name: name.trim(),
                    email: email.trim(),
                    password,
                    cart: getLocalCart(),
                 }

         const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
         })

         const data = await res.json().catch(() => ({}))

         if (!res.ok) {
            const msg =
               data?.error ||
               data?.message ||
               (mode === 'login'
                  ? 'Email atau password salah.'
                  : 'Gagal mendaftar. Coba email lain.')
            setErrorMsg(msg)
            toast.error(msg)
            return
         }

         toast.success(
            mode === 'login' ? 'Berhasil masuk!' : 'Akun berhasil dibuat!'
         )
         const safeNext =
            nextUrl.startsWith('/') && !nextUrl.startsWith('//') ? nextUrl : '/'
         window.location.assign(safeNext)
      } catch (err) {
         console.error(err)
         setErrorMsg('Terjadi kesalahan jaringan. Coba lagi.')
      } finally {
         setIsLoading(false)
      }
   }

   return (
      <div className={cn('grid gap-5', className)} {...props}>
         <div className="grid grid-cols-2 rounded-lg bg-muted p-1">
            <button
               type="button"
               onClick={() => {
                  setMode('login')
                  setErrorMsg('')
               }}
               className={cn(
                  'rounded-md py-2 text-sm font-medium transition-colors',
                  mode === 'login'
                     ? 'bg-background text-foreground shadow-sm'
                     : 'text-muted-foreground hover:text-foreground'
               )}
            >
               Masuk
            </button>
            <button
               type="button"
               onClick={() => {
                  setMode('register')
                  setErrorMsg('')
               }}
               className={cn(
                  'rounded-md py-2 text-sm font-medium transition-colors',
                  mode === 'register'
                     ? 'bg-background text-foreground shadow-sm'
                     : 'text-muted-foreground hover:text-foreground'
               )}
            >
               Daftar
            </button>
         </div>

         <form onSubmit={handleSubmit} className="grid gap-4">
            {mode === 'register' && (
               <div className="grid gap-1.5">
                  <Label htmlFor="name">Nama Lengkap</Label>
                  <Input
                     id="name"
                     type="text"
                     placeholder="Budi Santoso"
                     value={name}
                     onChange={(e) => setName(e.target.value)}
                     disabled={isLoading}
                     required
                  />
               </div>
            )}

            <div className="grid gap-1.5">
               <Label htmlFor="email">Email</Label>
               <Input
                  id="email"
                  type="email"
                  placeholder="nama@email.com"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={isLoading}
                  required
               />
            </div>

            <div className="grid gap-1.5">
               <Label htmlFor="password">Password</Label>
               <Input
                  id="password"
                  type="password"
                  placeholder="Minimal 6 karakter"
                  autoComplete={
                     mode === 'login' ? 'current-password' : 'new-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={isLoading}
                  required
               />
            </div>

            {errorMsg && (
               <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                  {errorMsg}
               </p>
            )}

            <Button type="submit" disabled={isLoading} className="w-full">
               {isLoading && <Loader className="mr-2 h-4 w-4 animate-spin" />}
               {mode === 'login' ? 'Masuk' : 'Daftar Akun'}
            </Button>
         </form>
      </div>
   )
}
