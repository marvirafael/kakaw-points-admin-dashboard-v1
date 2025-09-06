'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import DashboardLayout from '@/components/DashboardLayout'
import { 
  ShoppingBagIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  PencilIcon,
  TrashIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import { toast } from 'react-hot-toast'

interface StoreItem {
  id: string
  name: string
  description: string
  price_kp: number
  price_peso: number
  stock_quantity: number
  is_available: boolean
  created_at: string
  updated_at: string
}

export default function StorePage() {
  const [items, setItems] = useState<StoreItem[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [selectedItem, setSelectedItem] = useState<StoreItem | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price_kp: '',
    stock_quantity: ''
  })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchItems()
  }, [])

  const fetchItems = async () => {
    try {
      const { data, error } = await supabase
        .from('store_items')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setItems(data || [])
    } catch (error) {
      console.error('Error fetching store items:', error)
      toast.error('Failed to load store items')
    } finally {
      setLoading(false)
    }
  }

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.description.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price_kp: '',
      stock_quantity: ''
    })
    setSelectedItem(null)
  }

  const handleCreate = () => {
    resetForm()
    setShowCreateModal(true)
  }

  const handleEdit = (item: StoreItem) => {
    setSelectedItem(item)
    setFormData({
      name: item.name,
      description: item.description,
      price_kp: item.price_kp.toString(),
      stock_quantity: item.stock_quantity.toString()
    })
    setShowEditModal(true)
  }

  const handleView = (item: StoreItem) => {
    setSelectedItem(item)
    setShowViewModal(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      toast.error('Item name is required')
      return
    }

    const priceKP = parseFloat(formData.price_kp)
    if (isNaN(priceKP) || priceKP <= 0) {
      toast.error('Please enter a valid price')
      return
    }

    const stockQuantity = parseInt(formData.stock_quantity)
    if (isNaN(stockQuantity) || stockQuantity < 0) {
      toast.error('Please enter a valid stock quantity')
      return
    }

    setSaving(true)
    try {
      const itemData = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        price_kp: priceKP,
        price_peso: priceKP * 420, // Using default exchange rate
        stock_quantity: stockQuantity,
        is_available: stockQuantity > 0,
        updated_at: new Date().toISOString()
      }

      if (selectedItem) {
        // Update existing item
        const { error } = await supabase
          .from('store_items')
          .update(itemData)
          .eq('id', selectedItem.id)

        if (error) throw error
        toast.success('Item updated successfully')
        setShowEditModal(false)
      } else {
        // Create new item
        const { error } = await supabase
          .from('store_items')
          .insert([itemData])

        if (error) throw error
        toast.success('Item created successfully')
        setShowCreateModal(false)
      }

      resetForm()
      fetchItems()
    } catch (error) {
      console.error('Error saving item:', error)
      toast.error('Failed to save item')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (item: StoreItem) => {
    if (!confirm(`Are you sure you want to delete "${item.name}"?`)) {
      return
    }

    try {
      const { error } = await supabase
        .from('store_items')
        .delete()
        .eq('id', item.id)

      if (error) throw error
      toast.success('Item deleted successfully')
      fetchItems()
    } catch (error) {
      console.error('Error deleting item:', error)
      toast.error('Failed to delete item')
    }
  }

  const toggleAvailability = async (item: StoreItem) => {
    try {
      const { error } = await supabase
        .from('store_items')
        .update({ 
          is_available: !item.is_available,
          updated_at: new Date().toISOString()
        })
        .eq('id', item.id)

      if (error) throw error
      toast.success(`Item ${item.is_available ? 'disabled' : 'enabled'} successfully`)
      fetchItems()
    } catch (error) {
      console.error('Error updating item availability:', error)
      toast.error('Failed to update item availability')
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
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Store Management</h2>
            <p className="text-gray-600">Manage cooperative store items and inventory</p>
          </div>
          <button
            onClick={handleCreate}
            className="btn-primary flex items-center space-x-2"
          >
            <PlusIcon className="h-5 w-5" />
            <span>Add Item</span>
          </button>
        </div>

        {/* Search */}
        <div className="card">
          <div className="flex items-center space-x-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search store items..."
                className="input-field pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="text-sm text-gray-500">
              {filteredItems.length} of {items.length} items
            </div>
          </div>
        </div>

        {/* Items Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item.id} className="card">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 truncate">
                    {item.name}
                  </h3>
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {item.description || 'No description'}
                  </p>
                </div>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  item.is_available 
                    ? 'bg-forest-100 text-forest-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {item.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Price:</span>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">
                      {item.price_kp} KP
                    </div>
                    <div className="text-xs text-gray-500">
                      ₱{item.price_peso.toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Stock:</span>
                  <span className={`font-medium ${
                    item.stock_quantity > 10 ? 'text-forest-600' :
                    item.stock_quantity > 0 ? 'text-peso-600' : 'text-red-600'
                  }`}>
                    {item.stock_quantity} units
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <div className="flex space-x-2">
                  <button
                    onClick={() => handleView(item)}
                    className="text-gray-600 hover:text-gray-900"
                    title="View Details"
                  >
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(item)}
                    className="text-cacao-600 hover:text-cacao-900"
                    title="Edit Item"
                  >
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(item)}
                    className="text-red-600 hover:text-red-900"
                    title="Delete Item"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
                <button
                  onClick={() => toggleAvailability(item)}
                  className={`text-sm px-2 py-1 rounded ${
                    item.is_available
                      ? 'text-red-600 hover:bg-red-50'
                      : 'text-forest-600 hover:bg-forest-50'
                  }`}
                >
                  {item.is_available ? 'Disable' : 'Enable'}
                </button>
              </div>
            </div>
          ))}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBagIcon className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">No items found</h3>
            <p className="mt-1 text-sm text-gray-500">
              {searchTerm ? 'Try adjusting your search terms.' : 'Get started by adding a new store item.'}
            </p>
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      {(showCreateModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              {selectedItem ? 'Edit Item' : 'Create New Item'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Item Name</label>
                <input
                  type="text"
                  className="input-field"
                  placeholder="e.g., Cacao Powder"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="label">Description</label>
                <textarea
                  rows={3}
                  className="input-field"
                  placeholder="Item description..."
                  value={formData.description}
                  onChange={(e) => setFormData({...formData, description: e.target.value})}
                  disabled={saving}
                />
              </div>

              <div>
                <label className="label">Price (KP)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  className="input-field"
                  placeholder="0.00"
                  value={formData.price_kp}
                  onChange={(e) => setFormData({...formData, price_kp: e.target.value})}
                  disabled={saving}
                />
                {formData.price_kp && (
                  <p className="mt-1 text-sm text-gray-600">
                    Peso equivalent: ₱{(parseFloat(formData.price_kp) * 420).toLocaleString()}
                  </p>
                )}
              </div>

              <div>
                <label className="label">Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  className="input-field"
                  placeholder="0"
                  value={formData.stock_quantity}
                  onChange={(e) => setFormData({...formData, stock_quantity: e.target.value})}
                  disabled={saving}
                />
              </div>

              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowCreateModal(false)
                    setShowEditModal(false)
                    resetForm()
                  }}
                  className="flex-1 btn-secondary"
                  disabled={saving}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : (selectedItem ? 'Update' : 'Create')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Modal */}
      {showViewModal && selectedItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Item Details</h3>
            
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-600">Name:</span>
                <p className="text-gray-900">{selectedItem.name}</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-600">Description:</span>
                <p className="text-gray-900">{selectedItem.description || 'No description'}</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-600">Price:</span>
                <p className="text-gray-900">
                  {selectedItem.price_kp} KP (₱{selectedItem.price_peso.toLocaleString()})
                </p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-600">Stock:</span>
                <p className="text-gray-900">{selectedItem.stock_quantity} units</p>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-600">Status:</span>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  selectedItem.is_available 
                    ? 'bg-forest-100 text-forest-800' 
                    : 'bg-red-100 text-red-800'
                }`}>
                  {selectedItem.is_available ? 'Available' : 'Unavailable'}
                </span>
              </div>
              
              <div>
                <span className="text-sm font-medium text-gray-600">Created:</span>
                <p className="text-gray-900">{new Date(selectedItem.created_at).toLocaleString()}</p>
              </div>
            </div>

            <button
              onClick={() => setShowViewModal(false)}
              className="w-full btn-secondary mt-6"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}
