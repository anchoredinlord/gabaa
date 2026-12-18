'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { productsAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { Category } from '@/types'

export default function EditProductPage() {
  const router = useRouter()
  const { id } = useParams<{ id: string }>()
  const { isLoggedIn, isSeller, isAdmin, loading: authLoading } = useAuth()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]   = useState(false)
  const [error, setError]       = useState('')
  const [imageFile, setImageFile] = useState<File | null>(null)
  const originalRef = useRef<Record<string, string>>({})

  const [form, setForm] = useState({
    name:'', description:'', price:'', stock_quantity:'',
    category_id:'', available_sizes:'', available_colors:'', status:'draft',
  })

  useEffect(() => {
    if (!authLoading && (!isLoggedIn || (!isSeller && !isAdmin))) { router.replace('/'); return }
    if (!authLoading) {
      productsAPI.categories().then(r => setCategories(r.data))
      productsAPI.myProducts().then(r => {
        const p = r.data.find((prod: any) => String(prod.id) === String(id))
        if (p) {
          const values = {
            name: p.name, description: p.description || '', price: String(p.price),
            stock_quantity: String(p.stock_quantity),
            category_id: p.category_id ? String(p.category_id) : '',
            available_sizes: p.available_sizes || '', available_colors: p.available_colors || '',
            status: p.status,
          }
          setForm(values); originalRef.current = values
        }
      }).catch(() => {
        productsAPI.get(id).then(r => {
          const p = r.data
          const values = {
            name: p.name, description: p.description || '', price: String(p.price),
            stock_quantity: String(p.stock_quantity),
            category_id: p.category_id ? String(p.category_id) : '',
            available_sizes: p.available_sizes || '', available_colors: p.available_colors || '',
            status: p.status,
          }
          setForm(values); originalRef.current = values
        })
      })
    }
  }, [id, isLoggedIn, isSeller, isAdmin, authLoading]) // eslint-disable-line

  const update = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault(); setLoading(true); setError('')
    try {
      const original = originalRef.current
      const changed: Record<string, any> = {}
      if (form.name !== original.name)                               changed.name = form.name
      if (form.description !== original.description)                 changed.description = form.description
      if (form.price !== original.price && form.price !== '')        changed.price = parseFloat(form.price)
      if (form.stock_quantity !== original.stock_quantity)           changed.stock_quantity = parseInt(form.stock_quantity)
      if (form.category_id !== original.category_id)                 changed.category_id = form.category_id ? parseInt(form.category_id) : null
      if (form.available_sizes !== original.available_sizes)         changed.available_sizes = form.available_sizes
      if (form.available_colors !== original.available_colors)       changed.available_colors = form.available_colors
      if (form.status !== original.status)                           changed.status = form.status
      if (Object.keys(changed).length > 0) await productsAPI.update(id, changed)
      if (imageFile) await productsAPI.uploadImage(id, imageFile)
      router.push('/seller/dashboard')
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save product')
    } finally { setLoading(false) }
  }

  if (authLoading) return <LoadingSpinner />

  return (
    <div className="max-w-xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Product</h1>
      <form onSubmit={handleSubmit} className="card p-6 space-y-4">
        <p className="text-xs text-gray-400 bg-gray-50 rounded-lg p-3">
          ✏️ Only fill in the fields you want to change. Leave others as-is.
        </p>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
          <input name="name" value={form.name} onChange={update} className="input-field" placeholder="e.g. Classic Brown Leather Shoes" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          <textarea name="description" value={form.description} onChange={update} className="input-field" rows={3} placeholder="Describe your product..." />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Price (ETB)</label>
            <input name="price" type="number" step="0.01" min="1" value={form.price} onChange={update} className="input-field" placeholder="0.00" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Stock</label>
            <input name="stock_quantity" type="number" min="0" value={form.stock_quantity} onChange={update} className="input-field" placeholder="0" />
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
          <input name="available_sizes" value={form.available_sizes} onChange={update} className="input-field" placeholder="e.g. 40, 41, 42" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Available Colors</label>
          <input name="available_colors" value={form.available_colors} onChange={update} className="input-field" placeholder="e.g. Black, Brown" />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
          <select name="status" value={form.status} onChange={update} className="input-field">
            <option value="draft">Draft (not visible)</option>
            <option value="active">Active (visible to customers)</option>
            <option value="archived">Archived</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Add Photo</label>
          <input type="file" accept="image/jpeg,image/png,image/webp"
            onChange={e => setImageFile(e.target.files?.[0] || null)}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary-50 file:text-primary-600 hover:file:bg-primary-100" />
        </div>
        {error && <div className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg p-3">{error}</div>}
        <div className="flex gap-3">
          <button type="button" onClick={() => router.push('/seller/dashboard')} className="flex-1 btn-secondary py-2.5">Cancel</button>
          <button type="submit" disabled={loading} className="flex-1 btn-primary py-2.5">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  )
}
