import { createClientComponentClient } from '@supabase/auth-helpers-nextjs'
import { createClient } from '@supabase/supabase-js'

// Client-side Supabase client (for authenticated requests)
export const supabase = createClientComponentClient()

// Service role client (for admin operations)
export const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false
    }
  }
)

// Database types
export interface Member {
  id: string
  name: string
  username?: string
  email?: string
  role: 'farmer' | 'admin'
  status: 'active' | 'inactive' | 'suspended'
  created_at: string
  updated_at: string
}

export interface Wallet {
  id: string
  member_id: string
  kp_balance_decimal: number
  created_at: string
  updated_at: string
}

export interface Transaction {
  id: string
  member_id: string
  type: 'MINT' | 'ADJUST' | 'PURCHASE'
  kp_amount: number
  peso_equiv: number
  note?: string
  created_at: string
  created_by?: string
  purchase_items?: any
  receipt_number?: string
}

export interface StoreItem {
  id: string
  sku: string
  name: string
  description?: string
  price_peso: number
  active: boolean
  category?: string
  stock_quantity: number
  created_at: string
  updated_at: string
}

export interface SystemStats {
  total_members_count: number
  active_members_count: number
  total_kp_circulation: number
  total_peso_value: number
  total_transactions_count: number
  recent_transactions_count: number
}

// API helper functions
export const api = {
  // Get system statistics
  async getSystemStats(): Promise<SystemStats> {
    const { data, error } = await supabase.rpc('get_system_stats')
    if (error) throw error
    return data[0]
  },

  // Get member balance
  async getMemberBalance(memberId: string) {
    const { data, error } = await supabase.rpc('get_member_balance', {
      member_uuid: memberId
    })
    if (error) throw error
    return data[0]
  },

  // Get transaction history
  async getTransactionHistory(memberId?: string, limit = 50, offset = 0) {
    const { data, error } = await supabase.rpc('get_transaction_history', {
      member_uuid: memberId || null,
      limit_count: limit,
      offset_count: offset
    })
    if (error) throw error
    return data
  },

  // Admin mint KP
  async mintKP(memberId: string, amount: number, note: string, adminId: string, adminPin: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-mint`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({
        member_id: memberId,
        kp_amount: amount,
        note,
        admin_id: adminId,
        admin_pin: adminPin
      })
    })
    
    const result = await response.json()
    if (!result.success) throw new Error(result.error)
    return result
  },

  // Admin adjust balance
  async adjustBalance(memberId: string, amount: number, reason: string, adminId: string, adminPin: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/admin-adjust`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({
        member_id: memberId,
        kp_amount: amount,
        reason,
        admin_id: adminId,
        admin_pin: adminPin
      })
    })
    
    const result = await response.json()
    if (!result.success) throw new Error(result.error)
    return result
  },

  // Export CSV
  async exportCSV(dateFrom?: string, dateTo?: string, adminId?: string) {
    const response = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/nightly-csv-export`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`
      },
      body: JSON.stringify({
        date_from: dateFrom,
        date_to: dateTo,
        admin_id: adminId
      })
    })
    
    const result = await response.json()
    if (!result.success) throw new Error(result.error)
    return result
  }
}
