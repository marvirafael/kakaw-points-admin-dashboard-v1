'use client'

import { useEffect, useState } from 'react'
import { supabase, api } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import AdminPinModal from '@/components/AdminPinModal'
import { 
  BanknotesIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface Member {
  id: string
  username: string
  full_name: string
  phone: string
  is_active: boolean
  wallet?: {
    balance_kp: number
    balance_peso: number
  }
}

export default function MintPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [kpAmount, setKpAmount] = useState('')
  const [reason, setReason] = useState('')
  const [showPinModal, setShowPinModal] = useState(false)
  const [minting, setMinting] = useState(false)

  useEffect(() => {
    fetchMembers()
  }, [])

  const fetchMembers = async () => {
    try {
      const { data, error } = await supabase
        .from('members')
        .select(`
          *,
          wallet:wallets(balance_kp, balance_peso)
        `)
        .eq('is_active', true)
        .order('full_name')

      if (error) throw error
      setMembers(data || [])
    } catch (error) {
      console.error('Error fetching members:', error)
      toast.error('Failed to load members')
    } finally {
      setLoading(false)
    }
  }

  const filteredMembers = members.filter(member =>
    member.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    member.username.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const handleMemberSelect = (member: Member) => {
    setSelectedMember(member)
    setSearchTerm('')
  }

  const handleMintSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedMember) {
      toast.error('Please select a member')
      return
    }

    const amount = parseFloat(kpAmount)
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid KP amount')
      return
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason for minting')
      return
    }

    setShowPinModal(true)
  }

  const handlePinConfirm = async (adminPin: string) => {
    if (!selectedMember) return

    setMinting(true)
    try {
      await api.mintKP(selectedMember.id, parseFloat(kpAmount), reason, adminPin)
      
      toast.success(`Successfully minted ${kpAmount} KP to ${selectedMember.full_name}`)
      
      // Reset form
      setSelectedMember(null)
      setKpAmount('')
      setReason('')
      setShowPinModal(false)
      
      // Refresh member data
      fetchMembers()
    } catch (error: any) {
      console.error('Error minting KP:', error)
      toast.error(error.message || 'Failed to mint KP')
    } finally {
      setMinting(false)
    }
  }

  const pesoEquivalent = kpAmount ? (parseFloat(kpAmount) * 420).toLocaleString() : '0'

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cacao-600"></div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h2 className="text-3xl font-bold text-gray-900">Mint Kakaw Points</h2>
          <p className="text-gray-600">Issue new KP to farmer wallets</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Member Selection */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Select Member</h3>
            
            {!selectedMember ? (
              <>
                <div className="relative mb-4">
                  <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search members..."
                    className="input-field pl-10"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="max-h-64 overflow-y-auto space-y-2">
                  {filteredMembers.map((member) => (
                    <div
                      key={member.id}
                      onClick={() => handleMemberSelect(member)}
                      className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                    >
                      <div className="flex items-center">
                        <UserCircleIcon className="h-8 w-8 text-gray-400 mr-3" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-gray-900">
                            {member.full_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            @{member.username} • Current: {member.wallet?.[0]?.balance_kp?.toFixed(2) || '0.00'} KP
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {filteredMembers.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      No active members found
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="p-4 bg-forest-50 border border-forest-200 rounded-lg">
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <CheckCircleIcon className="h-8 w-8 text-forest-600 mr-3" />
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {selectedMember.full_name}
                      </div>
                      <div className="text-sm text-gray-500">
                        @{selectedMember.username}
                      </div>
                      <div className="text-sm text-forest-600">
                        Current Balance: {selectedMember.wallet?.[0]?.balance_kp?.toFixed(2) || '0.00'} KP
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setSelectedMember(null)}
                    className="text-sm text-gray-500 hover:text-gray-700"
                  >
                    Change
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Mint Form */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Mint Details</h3>
            
            <form onSubmit={handleMintSubmit} className="space-y-4">
              <div>
                <label htmlFor="kp-amount" className="label">
                  KP Amount to Mint
                </label>
                <div className="relative">
                  <input
                    id="kp-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field pr-12"
                    placeholder="0.00"
                    value={kpAmount}
                    onChange={(e) => setKpAmount(e.target.value)}
                    disabled={!selectedMember}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <span className="text-gray-500 text-sm">KP</span>
                  </div>
                </div>
                {kpAmount && (
                  <p className="mt-1 text-sm text-gray-600">
                    Peso Equivalent: ₱{pesoEquivalent}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="reason" className="label">
                  Reason for Minting
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  className="input-field"
                  placeholder="e.g., Cacao harvest payment, Bonus distribution..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={!selectedMember}
                />
              </div>

              <button
                type="submit"
                className="w-full btn-primary flex items-center justify-center space-x-2"
                disabled={!selectedMember || !kpAmount || !reason.trim()}
              >
                <BanknotesIcon className="h-5 w-5" />
                <span>Mint Kakaw Points</span>
              </button>
            </form>
          </div>
        </div>

        {/* Recent Mints */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Mint Transactions</h3>
          <div className="text-center py-8 text-gray-500">
            Recent mint history will be displayed here
          </div>
        </div>
      </div>

      <AdminPinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onConfirm={handlePinConfirm}
        title="Confirm KP Mint"
        description={`You are about to mint ${kpAmount} KP (₱${pesoEquivalent}) to ${selectedMember?.full_name}. Please enter your admin PIN to confirm.`}
        loading={minting}
      />
    </DashboardLayout>
  )
}
