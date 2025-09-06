'use client'

import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'
import {
  HomeIcon,
  UsersIcon,
  BanknotesIcon,
  AdjustmentsHorizontalIcon,
  DocumentTextIcon,
  Cog6ToothIcon,
  BuildingStorefrontIcon,
  ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline'

const navigation = [
  { name: 'Dashboard', href: '/dashboard', icon: HomeIcon },
  { name: 'Members', href: '/dashboard/members', icon: UsersIcon },
  { name: 'Mint KP', href: '/dashboard/mint', icon: BanknotesIcon },
  { name: 'Adjust Balances', href: '/dashboard/adjust', icon: AdjustmentsHorizontalIcon },
  { name: 'Transactions', href: '/dashboard/transactions', icon: DocumentTextIcon },
  { name: 'Store Items', href: '/dashboard/store', icon: BuildingStorefrontIcon },
  { name: 'Settings', href: '/dashboard/settings', icon: Cog6ToothIcon },
]

export default function Sidebar() {
  const pathname = usePathname()
  const router = useRouter()

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut()
      toast.success('Logged out successfully')
      router.push('/login')
    } catch (error) {
      toast.error('Error logging out')
    }
  }

  return (
    <div className="flex flex-col w-64 bg-white shadow-sm border-r border-gray-200">
      {/* Logo */}
      <div className="flex items-center justify-center h-16 px-4 border-b border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="h-8 w-8 bg-cacao-600 rounded-full flex items-center justify-center">
            <span className="text-sm font-bold text-white">KP</span>
          </div>
          <span className="text-lg font-semibold text-gray-900">Kakaw Points</span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 py-6 space-y-1">
        {navigation.map((item) => {
          const isActive = pathname === item.href
          return (
            <Link
              key={item.name}
              href={item.href}
              className={`nav-link ${
                isActive ? 'nav-link-active' : 'nav-link-inactive'
              }`}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </Link>
          )
        })}
      </nav>

      {/* User section */}
      <div className="px-4 py-4 border-t border-gray-200">
        <button
          onClick={handleLogout}
          className="nav-link nav-link-inactive w-full text-left"
        >
          <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
          Sign Out
        </button>
      </div>
    </div>
  )
}
