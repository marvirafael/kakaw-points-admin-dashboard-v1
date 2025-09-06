'use client'

import { useEffect, useState } from 'react'
import { supabase, api } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import AdminPinModal from '@/components/AdminPinModal'
import { 
  ScaleIcon,
  MagnifyingGlassIcon,
  UserCircleIcon,
  CheckCircleIcon,
  PlusIcon,
  MinusIcon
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

export default function AdjustPage() {
  const [members, setMembers] = useState<Member[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedMember, setSelectedMember] = useState<Member | null>(null)
  const [adjustmentAmount, setAdjustmentAmount] = useState('')
  const [adjustmentType, setAdjustmentType] = useState<'positive' | 'negative'>('positive')
  const [reason, setReason] = useState('')
  const [showPinModal, setShowPinModal] = useState(false)
  const [adjusting, setAdjusting] = useState(false)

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

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!selectedMember) {
      toast.error('Please select a member')
      return
    }

    const amount = parseFloat(adjustmentAmount)
    if (isNaN(amount) || amount <= 0) {
      toast.error('Please enter a valid adjustment amount')
      return
    }

    if (!reason.trim()) {
      toast.error('Please provide a reason for the adjustment')
      return
    }

    // Check if negative adjustment would result in negative balance
    if (adjustmentType === 'negative') {
      const currentBalance = selectedMember.wallet?.[0]?.balance_kp || 0
      if (amount > currentBalance) {
        toast.error('Adjustment would result in negative balance')
        return
      }
    }

    setShowPinModal(true)
  }

  const handlePinConfirm = async (adminPin: string) => {
    if (!selectedMember) return

    setAdjusting(true)
    try {
      const finalAmount = adjustmentType === 'negative' ? -parseFloat(adjustmentAmount) : parseFloat(adjustmentAmount)
      
      await api.adjustBalance(selectedMember.id, finalAmount, reason, adminPin)
      
      const actionText = adjustmentType === 'positive' ? 'added to' : 'deducted from'
      toast.success(`Successfully ${actionText} ${selectedMember.full_name}'s balance`)
      
      // Reset form
      setSelectedMember(null)
      setAdjustmentAmount('')
      setReason('')
      setShowPinModal(false)
      
      // Refresh member data
      fetchMembers()
    } catch (error: any) {
      console.error('Error adjusting balance:', error)
      toast.error(error.message || 'Failed to adjust balance')
    } finally {
      setAdjusting(false)
    }
  }

  const finalAmount = adjustmentAmount ? parseFloat(adjustmentAmount) : 0
  const pesoEquivalent = (finalAmount * 420).toLocaleString()
  const newBalance = selectedMember?.wallet?.[0]?.balance_kp || 0
  const projectedBalance = adjustmentType === 'positive' 
    ? newBalance + finalAmount 
    : newBalance - finalAmount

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
          <h2 className="text-3xl font-bold text-gray-900">Balance Adjustment</h2>
          <p className="text-gray-600">Adjust member wallet balances with audit trail</p>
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
                            @{member.username} • Balance: {member.wallet?.[0]?.balance_kp?.toFixed(2) || '0.00'} KP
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

          {/* Adjustment Form */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Adjustment Details</h3>
            
            <form onSubmit={handleAdjustSubmit} className="space-y-4">
              {/* Adjustment Type */}
              <div>
                <label className="label">Adjustment Type</label>
                <div className="flex space-x-3">
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('positive')}
                    className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 ${
                      adjustmentType === 'positive'
                        ? 'border-forest-500 bg-forest-50 text-forest-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    disabled={!selectedMember}
                  >
                    <PlusIcon className="h-4 w-4" />
                    <span>Add KP</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdjustmentType('negative')}
                    className={`flex-1 p-3 border rounded-lg flex items-center justify-center space-x-2 ${
                      adjustmentType === 'negative'
                        ? 'border-red-500 bg-red-50 text-red-700'
                        : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                    }`}
                    disabled={!selectedMember}
                  >
                    <MinusIcon className="h-4 w-4" />
                    <span>Deduct KP</span>
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="adjustment-amount" className="label">
                  KP Amount
                </label>
                <div className="relative">
                  <input
                    id="adjustment-amount"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field pr-12"
                    placeholder="0.00"
                    value={adjustmentAmount}
                    onChange={(e) => setAdjustmentAmount(e.target.value)}
                    disabled={!selectedMember}
                  />
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center">
                    <span className="text-gray-500 text-sm">KP</span>
                  </div>
                </div>
                {adjustmentAmount && (
                  <div className="mt-1 text-sm space-y-1">
                    <p className="text-gray-600">
                      Peso Equivalent: ₱{pesoEquivalent}
                    </p>
                    {selectedMember && (
                      <p className={`${projectedBalance >= 0 ? 'text-forest-600' : 'text-red-600'}`}>
                        New Balance: {projectedBalance.toFixed(2)} KP
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <label htmlFor="reason" className="label">
                  Reason for Adjustment
                </label>
                <textarea
                  id="reason"
                  rows={3}
                  className="input-field"
                  placeholder="e.g., Correction for overpayment, Penalty deduction, Bonus adjustment..."
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  disabled={!selectedMember}
                />
              </div>

              <button
                type="submit"
                className={`w-full flex items-center justify-center space-x-2 ${
                  adjustmentType === 'positive' ? 'btn-primary' : 'bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg font-medium'
                }`}
                disabled={!selectedMember || !adjustmentAmount || !reason.trim() || (adjustmentType === 'negative' && projectedBalance < 0)}
              >
                <ScaleIcon className="h-5 w-5" />
                <span>
                  {adjustmentType === 'positive' ? 'Add to Balance' : 'Deduct from Balance'}
                </span>
              </button>
            </form>
          </div>
        </div>

        {/* Recent Adjustments */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Balance Adjustments</h3>
          <div className="text-center py-8 text-gray-500">
            Recent adjustment history will be displayed here
          </div>
        </div>
      </div>

      <AdminPinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onConfirm={handlePinConfirm}
        title="Confirm Balance Adjustment"
        description={`You are about to ${adjustmentType === 'positive' ? 'add' : 'deduct'} ${adjustmentAmount} KP (₱${pesoEquivalent}) ${adjustmentType === 'positive' ? 'to' : 'from'} ${selectedMember?.full_name}'s balance. Please enter your admin PIN to confirm.`}
        loading={adjusting}
      />
    </DashboardLayout>
  )
}
