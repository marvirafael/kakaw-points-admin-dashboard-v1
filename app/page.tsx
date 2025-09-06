'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession()
      
      if (session) {
        // Check if user is admin
        const { data: memberData } = await supabase
          .from('members')
          .select('role, status')
          .eq('email', session.user.email)
          .single()

        if (memberData?.role === 'admin' && memberData?.status === 'active') {
          router.push('/dashboard')
        } else {
          await supabase.auth.signOut()
          router.push('/login')
        }
      } else {
        router.push('/login')
      }
    }

    checkAuth()
  }, [router])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cacao-600"></div>
    </div>
  )
}
