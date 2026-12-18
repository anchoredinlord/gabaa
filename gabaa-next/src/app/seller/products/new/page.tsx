'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { productsAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { Category } from '@/types'

export default function AddProductPage() {
  const router = useRouter()
  const { isLoggedIn, isSeller, isAdmin, loading: authLoading } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)

  const [form, setForm] = useState({
    name:'', description:'', price:'', stock_quantity:'',
    category_id:'', available_sizes:'', available_colors:'', status:'draft',
  })

  useEffect(() => {
    if (!authLoading && (!isLoggedIn || (!isSeller && !isAdmin))) { router.replace('/'); return }
    if (!authLoading) productsAPI.categories().then(r => setCategories(r.data))
  }, [isLoggedIn, isSeller, isAdmin, authLoading]) // eslint-disable-line

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!form.name || form.price === '' || form.stock_quantity === '') {
      setError('Name, Price, and Stock are required'); return
    }
    setLoading(true); setError('')
    try {
      const payload = {
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock_quantity: parseInt(form.stock_quantity),
        category_id: form.category_id ? parseInt(form.category_id) : null,
        available_sizes: form.available_sizes,
        available_colors: form.available_colors,
        status: form.status,
      }
      const res = await productsAPI.create(payload)
      const productId = res.data.id
      if (imageFile && productId) await productsAPI.uploadImage(productId, imageFile)
      router.push('/seller/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save product')
    } finally { setLoading(false) }
  }

  if (authLoading) return <LoadingSpinner />

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Add New Product</h1>
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name *</label>
          <input name="name" value={form.name} onChange={update} required className="input-field" placeholder="e.g. Classic Brown Leather Shoes" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea name="description" value={form.description} onChange={update} className="input-field" rows={3} placeholder="Describe your product..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (ETB) *</label>
            <input name="price" type="number" step="0.01" min="1" value={form.price} onChange={update} required className="input-field" placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
            <input name="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={update} required className="input-field" placeholder="0" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
          <select name="category_id" value={form.category_id} onChange={update} className="input-field">
            <option value="">— Select category —</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Available Sizes</label>
          <input name="available_sizes" value={form.available_sizes} onChange={update} className="input-field" placeholder="e.g. 40, 41, 42, 43" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Available Colors</label>
          <input name="available_colors" value={form.available_colors} onChange={update} className="input-field" placeholder="e.g. Black, Brown, White" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select name="status" value={form.status} onChange={update} className="input-field">
            <option value="draft">Draft (not visible)</option>
            <option value="active">Active (visible to customers)</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Photo</label>
          <input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => setImageFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100" />
          <p className="text-xs text-gray-400 mt-1">JPG, PNG or WebP. Max 5MB.</p>
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">{error}</div>}
        <div className="flex gap-3">
          <button type="button" onClick={() => router.push('/seller/dashboard')} className="flex-1 btn-secondary py-2.5">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 btn-primary py-2.5">
            {loading ? 'Saving...' : 'Add Product'}
          </button>
        </div>
      </form>
    </div>
  )
}
