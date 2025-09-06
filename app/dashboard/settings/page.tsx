'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import AdminPinModal from '@/components/AdminPinModal'
import { 
  CogIcon,
  CurrencyDollarIcon,
  ShieldCheckIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface Settings {
  kp_to_peso_rate: number
  admin_pin_hash: string
  updated_at: string
}

export default function SettingsPage() {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  
  // Exchange Rate Form
  const [newExchangeRate, setNewExchangeRate] = useState('')
  const [showRateModal, setShowRateModal] = useState(false)
  const [updatingRate, setUpdatingRate] = useState(false)
  
  // Admin PIN Form
  const [currentPin, setCurrentPin] = useState('')
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [showCurrentPin, setShowCurrentPin] = useState(false)
  const [showNewPin, setShowNewPin] = useState(false)
  const [showConfirmPin, setShowConfirmPin] = useState(false)
  const [showPinModal, setShowPinModal] = useState(false)
  const [updatingPin, setUpdatingPin] = useState(false)

  useEffect(() => {
    fetchSettings()
  }, [])

  const fetchSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .single()

      if (error) throw error
      setSettings(data)
      setNewExchangeRate(data.kp_to_peso_rate.toString())
    } catch (error) {
      console.error('Error fetching settings:', error)
      toast.error('Failed to load settings')
    } finally {
      setLoading(false)
    }
  }

  const handleExchangeRateSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    const rate = parseFloat(newExchangeRate)
    if (isNaN(rate) || rate <= 0) {
      toast.error('Please enter a valid exchange rate')
      return
    }

    if (rate === settings?.kp_to_peso_rate) {
      toast.error('New rate is the same as current rate')
      return
    }

    setShowRateModal(true)
  }

  const handleRateUpdate = async (adminPin: string) => {
    setUpdatingRate(true)
    try {
      const { error } = await supabase
        .from('settings')
        .update({ 
          kp_to_peso_rate: parseFloat(newExchangeRate),
          updated_at: new Date().toISOString()
        })
        .eq('id', 1)

      if (error) throw error

      toast.success('Exchange rate updated successfully')
      setShowRateModal(false)
      fetchSettings()
    } catch (error) {
      console.error('Error updating exchange rate:', error)
      toast.error('Failed to update exchange rate')
    } finally {
      setUpdatingRate(false)
    }
  }

  const handlePinChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (currentPin.length !== 6 || !/^\d{6}$/.test(currentPin)) {
      toast.error('Current PIN must be exactly 6 digits')
      return
    }

    if (newPin.length !== 6 || !/^\d{6}$/.test(newPin)) {
      toast.error('New PIN must be exactly 6 digits')
      return
    }

    if (newPin !== confirmPin) {
      toast.error('New PIN and confirmation do not match')
      return
    }

    if (currentPin === newPin) {
      toast.error('New PIN must be different from current PIN')
      return
    }

    setShowPinModal(true)
  }

  const handlePinUpdate = async (adminPin: string) => {
    if (adminPin !== currentPin) {
      toast.error('Current PIN is incorrect')
      return
    }

    setUpdatingPin(true)
    try {
      // Hash the new PIN using the database function
      const { data: hashedPin, error: hashError } = await supabase
        .rpc('hash_pin', { pin_text: newPin })

      if (hashError) throw hashError

      const { error } = await supabase
        .from('settings')
        .update({ 
          admin_pin_hash: hashedPin,
          updated_at: new Date().toISOString()
        })
        .eq('id', 1)

      if (error) throw error

      toast.success('Admin PIN updated successfully')
      setShowPinModal(false)
      setCurrentPin('')
      setNewPin('')
      setConfirmPin('')
      fetchSettings()
    } catch (error) {
      console.error('Error updating admin PIN:', error)
      toast.error('Failed to update admin PIN')
    } finally {
      setUpdatingPin(false)
    }
  }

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
          <h2 className="text-3xl font-bold text-gray-900">System Settings</h2>
          <p className="text-gray-600">Manage exchange rates and security settings</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Exchange Rate Settings */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-peso-100 rounded-lg">
                <CurrencyDollarIcon className="h-6 w-6 text-peso-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Exchange Rate</h3>
                <p className="text-sm text-gray-600">KP to Peso conversion rate</p>
              </div>
            </div>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Current Rate</div>
              <div className="text-2xl font-bold text-gray-900">
                1 KP = ₱{settings?.kp_to_peso_rate?.toLocaleString() || '420'}
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Last updated: {settings?.updated_at ? new Date(settings.updated_at).toLocaleString() : 'Never'}
              </div>
            </div>

            <form onSubmit={handleExchangeRateSubmit} className="space-y-4">
              <div>
                <label htmlFor="exchange-rate" className="label">
                  New Exchange Rate (Pesos per KP)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center">
                    <span className="text-gray-500">₱</span>
                  </div>
                  <input
                    id="exchange-rate"
                    type="number"
                    step="0.01"
                    min="0.01"
                    className="input-field pl-8"
                    placeholder="420.00"
                    value={newExchangeRate}
                    onChange={(e) => setNewExchangeRate(e.target.value)}
                  />
                </div>
                <p className="mt-1 text-sm text-gray-600">
                  This rate affects all new transactions and balance calculations
                </p>
              </div>

              <button
                type="submit"
                className="w-full btn-primary"
                disabled={!newExchangeRate || parseFloat(newExchangeRate) === settings?.kp_to_peso_rate}
              >
                Update Exchange Rate
              </button>
            </form>
          </div>

          {/* Admin PIN Settings */}
          <div className="card">
            <div className="flex items-center space-x-3 mb-6">
              <div className="p-2 bg-cacao-100 rounded-lg">
                <ShieldCheckIcon className="h-6 w-6 text-cacao-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Admin PIN</h3>
                <p className="text-sm text-gray-600">Change your admin PIN</p>
              </div>
            </div>

            <div className="mb-4 p-4 bg-gray-50 rounded-lg">
              <div className="text-sm text-gray-600">Security Status</div>
              <div className="flex items-center space-x-2 mt-1">
                <div className="h-2 w-2 bg-forest-500 rounded-full"></div>
                <span className="text-sm font-medium text-forest-600">PIN Protected</span>
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Last updated: {settings?.updated_at ? new Date(settings.updated_at).toLocaleString() : 'Never'}
              </div>
            </div>

            <form onSubmit={handlePinChangeSubmit} className="space-y-4">
              <div>
                <label htmlFor="current-pin" className="label">
                  Current PIN
                </label>
                <div className="relative">
                  <input
                    id="current-pin"
                    type={showCurrentPin ? 'text' : 'password'}
                    maxLength={6}
                    className="input-field pr-10 text-center tracking-widest"
                    placeholder="••••••"
                    value={currentPin}
                    onChange={(e) => setCurrentPin(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPin(!showCurrentPin)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showCurrentPin ? (
                      <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="new-pin" className="label">
                  New PIN (6 digits)
                </label>
                <div className="relative">
                  <input
                    id="new-pin"
                    type={showNewPin ? 'text' : 'password'}
                    maxLength={6}
                    className="input-field pr-10 text-center tracking-widest"
                    placeholder="••••••"
                    value={newPin}
                    onChange={(e) => setNewPin(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPin(!showNewPin)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showNewPin ? (
                      <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label htmlFor="confirm-pin" className="label">
                  Confirm New PIN
                </label>
                <div className="relative">
                  <input
                    id="confirm-pin"
                    type={showConfirmPin ? 'text' : 'password'}
                    maxLength={6}
                    className="input-field pr-10 text-center tracking-widest"
                    placeholder="••••••"
                    value={confirmPin}
                    onChange={(e) => setConfirmPin(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPin(!showConfirmPin)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPin ? (
                      <EyeSlashIcon className="h-4 w-4 text-gray-400" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full btn-primary"
                disabled={!currentPin || !newPin || !confirmPin || newPin !== confirmPin}
              >
                Change Admin PIN
              </button>
            </form>
          </div>
        </div>

        {/* System Information */}
        <div className="card">
          <div className="flex items-center space-x-3 mb-4">
            <div className="p-2 bg-gray-100 rounded-lg">
              <CogIcon className="h-6 w-6 text-gray-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
              <p className="text-sm text-gray-600">Current system configuration</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-900">Exchange Rate</div>
              <div className="text-lg font-bold text-peso-600">
                ₱{settings?.kp_to_peso_rate?.toLocaleString() || '420'} per KP
              </div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-900">Security</div>
              <div className="text-lg font-bold text-forest-600">PIN Protected</div>
            </div>
            <div className="p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-medium text-gray-900">Last Updated</div>
              <div className="text-lg font-bold text-gray-600">
                {settings?.updated_at ? new Date(settings.updated_at).toLocaleDateString() : 'Never'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Exchange Rate Confirmation Modal */}
      <AdminPinModal
        isOpen={showRateModal}
        onClose={() => setShowRateModal(false)}
        onConfirm={handleRateUpdate}
        title="Update Exchange Rate"
        description={`You are about to change the KP to Peso exchange rate from ₱${settings?.kp_to_peso_rate} to ₱${newExchangeRate}. This will affect all future transactions. Please enter your admin PIN to confirm.`}
        loading={updatingRate}
      />

      {/* PIN Change Confirmation Modal */}
      <AdminPinModal
        isOpen={showPinModal}
        onClose={() => setShowPinModal(false)}
        onConfirm={handlePinUpdate}
        title="Change Admin PIN"
        description="You are about to change your admin PIN. Please enter your current PIN to confirm this change."
        loading={updatingPin}
      />
    </DashboardLayout>
  )
}
