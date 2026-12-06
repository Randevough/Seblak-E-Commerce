'use client'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import { Loader } from 'lucide-react'
import * as React from 'react'
import { toast } from 'react-hot-toast'

interface UserAuthFormProps extends React.HTMLAttributes<HTMLDivElement> {}

export function UserAuthForm({ className, ...props }: UserAuthFormProps) {
   const [isLoading, setIsLoading] = React.useState<boolean>(false)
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
      if (!password) {
         setErrorMsg('Password wajib diisi.')
         return
      }

      try {
         setIsLoading(true)
         const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: email.trim(), password }),
         })

         const data = await res.json().catch(() => ({}))

         if (!res.ok) {
            const msg =
               data?.error || data?.message || 'Email atau password salah.'
            setErrorMsg(msg)
            toast.error(msg)
            return
         }

         toast.success('Berhasil masuk!')
         window.location.assign('/')
      } catch (err) {
         console.error(err)
         setErrorMsg('Terjadi kesalahan jaringan. Coba lagi.')
      } finally {
         setIsLoading(false)
      }
   }

   return (
      <div className={cn('grid gap-6', className)} {...props}>
         <form onSubmit={handleSubmit} className="grid gap-4">
            <div className="grid gap-1.5">
               <Label htmlFor="email">Email Admin</Label>
               <Input
                  id="email"
                  type="email"
                  placeholder="admin@seblaknampol.id"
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
                  placeholder="••••••••"
                  autoComplete="current-password"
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
               Masuk ke Dashboard
            </Button>
         </form>
      </div>
   )
}
