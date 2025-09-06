'use client'

import { useState } from 'react'
import { Dialog } from '@headlessui/react'
import { XMarkIcon, ShieldCheckIcon } from '@heroicons/react/24/outline'

interface AdminPinModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: (pin: string) => void
  title: string
  description: string
  loading?: boolean
}

export default function AdminPinModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  loading = false
}: AdminPinModalProps) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (pin.length !== 6) {
      setError('Admin PIN must be exactly 6 digits')
      return
    }

    if (!/^\d{6}$/.test(pin)) {
      setError('Admin PIN must contain only numbers')
      return
    }

    setError('')
    onConfirm(pin)
  }

  const handleClose = () => {
    setPin('')
    setError('')
    onClose()
  }

  return (
    <Dialog open={isOpen} onClose={handleClose} className="relative z-50">
      <div className="fixed inset-0 bg-black/30" aria-hidden="true" />
      
      <div className="fixed inset-0 flex items-center justify-center p-4">
        <Dialog.Panel className="mx-auto max-w-sm w-full bg-white rounded-lg shadow-lg">
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-cacao-100 rounded-lg">
                <ShieldCheckIcon className="h-6 w-6 text-cacao-600" />
              </div>
              <Dialog.Title className="text-lg font-semibold text-gray-900">
                {title}
              </Dialog.Title>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <XMarkIcon className="h-6 w-6" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <p className="text-sm text-gray-600 mb-4">
              {description}
            </p>

            <div className="space-y-4">
              <div>
                <label htmlFor="admin-pin" className="label">
                  Admin PIN (6 digits)
                </label>
                <input
                  id="admin-pin"
                  type="password"
                  maxLength={6}
                  className="input-field text-center text-lg tracking-widest"
                  placeholder="••••••"
                  value={pin}
                  onChange={(e) => setPin(e.target.value)}
                  disabled={loading}
                  autoFocus
                />
                {error && (
                  <p className="mt-1 text-sm text-red-600">{error}</p>
                )}
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 btn-secondary"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 btn-primary disabled:opacity-50"
                disabled={loading || pin.length !== 6}
              >
                {loading ? 'Confirming...' : 'Confirm'}
              </button>
            </div>
          </form>
        </Dialog.Panel>
      </div>
    </Dialog>
  )
}
