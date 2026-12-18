'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { sellersAPI, productsAPI, ordersAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { SellerProfile, Product, SellerOrder, ShopType } from '@/types'

const STATUS_COLORS: Record<string,string> = {
  pending:'bg-yellow-100 text-yellow-700',confirmed:'bg-blue-100 text-blue-700',
  preparing:'bg-purple-100 text-purple-700',ready:'bg-indigo-100 text-indigo-700',
  completed:'bg-green-100 text-green-700',rejected:'bg-red-100 text-red-700',
  cancelled:'bg-gray-100 text-gray-500',
}
const NEXT_STATUSES: Record<string,{status:string;label:string;color:string}[]> = {
  pending:[{status:'confirmed',label:'Confirm',color:'bg-blue-500 hover:bg-blue-600 text-white'},{status:'rejected',label:'Reject',color:'bg-red-100 hover:bg-red-200 text-red-600'}],
  confirmed:[{status:'preparing',label:'Mark Preparing',color:'bg-purple-500 hover:bg-purple-600 text-white'}],
  preparing:[{status:'ready',label:'Mark Ready',color:'bg-indigo-500 hover:bg-indigo-600 text-white'}],
  ready:[{status:'completed',label:'Mark Completed',color:'bg-green-500 hover:bg-green-600 text-white'}],
}

export default function SellerDashboardPage() {
  const { isLoggedIn, isSeller, isAdmin, loading: authLoading } = useAuth()
  const router = useRouter()
  const [profile, setProfile]   = useState<SellerProfile | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [orders, setOrders]     = useState<SellerOrder[]>([])
  const [loading, setLoading]   = useState(true)
  const [tab, setTab]           = useState<'orders'|'products'|'shop'>('orders')
  const [orderNotes, setOrderNotes] = useState<Record<number,string>>({})
  const [editingShop, setEditingShop] = useState(false)
  const [shopForm, setShopForm] = useState({ name:'',description:'',phone:'',location:'',shop_type:'other' })
  const [shopSaving, setShopSaving] = useState(false)
  const [shopSaved, setShopSaved]   = useState(false)
  const [shopTypes, setShopTypes]   = useState<ShopType[]>([])
  const [uploadingFor, setUploadingFor] = useState<number|null>(null)

  useEffect(() => {
    if (!authLoading && (!isLoggedIn || (!isSeller && !isAdmin))) { router.replace('/'); return }
    if (!authLoading) loadAll()
    sellersAPI.shopTypes().then(r => setShopTypes(r.data)).catch(()=>{})
  }, [isLoggedIn, isSeller, isAdmin, authLoading]) // eslint-disable-line

  const loadAll = async () => {
    try {
      const [profRes, prodRes, ordRes] = await Promise.all([
        sellersAPI.myProfile(), productsAPI.myProducts(), ordersAPI.sellerOrders(),
      ])
      setProfile(profRes.data)
      setShopForm({ name:profRes.data.shop?.name||'', description:profRes.data.shop?.description||'', phone:profRes.data.shop?.phone||'', location:profRes.data.shop?.location||'', shop_type:profRes.data.shop?.shop_type||'other' })
      setProducts(prodRes.data)
      setOrders(ordRes.data)
    } finally { setLoading(false) }
  }

  const updateOrderStatus = async (orderId: number, newStatus: string) => {
    try {
      await ordersAPI.updateOrderStatus(orderId, { status: newStatus, seller_note: orderNotes[orderId] || null })
      setOrderNotes(n => ({ ...n, [orderId]: '' }))
      const res = await ordersAPI.sellerOrders(); setOrders(res.data)
    } catch (e: any) { alert(e.response?.data?.detail || 'Failed to update status') }
  }

  const toggleProductStatus = async (product: Product) => {
    const newStatus = product.status === 'active' ? 'archived' : 'active'
    await productsAPI.update(product.id, { status: newStatus })
    const res = await productsAPI.myProducts(); setProducts(res.data)
  }

  const deleteProduct = async (product: Product) => {
    if (!confirm(`Permanently delete "${product.name}"?`)) return
    try {
      await productsAPI.delete(product.id)
      setProducts(prev => prev.filter(p => p.id !== product.id))
    } catch (e: any) { alert(e.response?.data?.detail || 'Could not delete product') }
  }

  const uploadImage = async (productId: number, file: File) => {
    setUploadingFor(productId)
    try {
      await productsAPI.uploadImage(productId, file)
      const res = await productsAPI.myProducts(); setProducts(res.data)
    } catch (e: any) { alert(e.response?.data?.detail || 'Upload failed')
    } finally { setUploadingFor(null) }
  }

  const deleteImage = async (productId: number, imageId: number) => {
    if (!confirm('Delete this image?')) return
    try { await productsAPI.deleteImage(productId, imageId); const res = await productsAPI.myProducts(); setProducts(res.data) }
    catch (e: any) { alert(e.response?.data?.detail || 'Could not delete image') }
  }

  const saveShop = async (e: React.FormEvent) => {
    e.preventDefault(); setShopSaving(true)
    try {
      await sellersAPI.updateShop(shopForm); setShopSaved(true); setEditingShop(false)
      setTimeout(() => setShopSaved(false), 3000); await loadAll()
    } catch (err: any) { alert(err.response?.data?.detail || 'Failed to update shop')
    } finally { setShopSaving(false) }
  }

  if (loading || authLoading) return <LoadingSpinner />

  const isApproved = profile?.status === 'approved'
  const pendingCnt = orders.filter(o => o.status === 'pending').length
  const doneCnt    = orders.filter(o => o.status === 'completed').length

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      {/* Shop header */}
      <div className="card p-5 mb-6">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div className="flex-1">
            {!editingShop ? (
              <>
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-xl font-bold text-gray-800">{profile?.shop?.name || 'Your Shop'}</h1>
                  <span className={`px-3 py-0.5 rounded-full text-sm font-semibold capitalize
                    ${profile?.status === 'approved' ? 'bg-green-100 text-green-700' : profile?.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'}`}>
                    {profile?.status}
                  </span>
                  {shopSaved && <span className="text-xs text-green-600 font-medium">✓ Saved</span>}
                </div>
                {profile?.shop?.location && <p className="text-sm text-gray-400 mt-1">📍 {profile.shop.location}</p>}
                {profile?.shop?.description && <p className="text-sm text-gray-500 mt-1 max-w-lg">{profile.shop.description}</p>}
                <button onClick={() => setEditingShop(true)} className="text-xs text-primary-500 hover:text-primary-600 mt-2 font-medium">✏️ Edit shop details</button>
              </>
            ) : (
              <form onSubmit={saveShop} className="space-y-3 w-full max-w-lg">
                <h2 className="font-semibold text-gray-700 text-sm">Edit Shop Details</h2>
                <input value={shopForm.name} onChange={e => setShopForm(f=>({...f,name:e.target.value}))} className="input-field" placeholder="Shop name" required />
                <select value={shopForm.shop_type} onChange={e => setShopForm(f=>({...f,shop_type:e.target.value}))} className="input-field">
                  {shopTypes.map(t => <option key={t.value} value={t.value}>{t.icon} {t.label}</option>)}
                </select>
                <textarea value={shopForm.description} onChange={e => setShopForm(f=>({...f,description:e.target.value}))} className="input-field" rows={2} placeholder="Shop description" />
                <input value={shopForm.phone} onChange={e => setShopForm(f=>({...f,phone:e.target.value}))} className="input-field" placeholder="Shop phone" />
                <input value={shopForm.location} onChange={e => setShopForm(f=>({...f,location:e.target.value}))} className="input-field" placeholder="Location" />
                <div className="flex gap-2">
                  <button type="submit" disabled={shopSaving} className="btn-primary text-sm px-4 py-1.5">{shopSaving ? 'Saving...' : 'Save'}</button>
                  <button type="button" onClick={() => setEditingShop(false)} className="btn-secondary text-sm px-4 py-1.5">Cancel</button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>

      {!isApproved && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mb-6 text-yellow-800 text-sm">
          ⏳ Your shop is pending admin approval. Products won't be visible to customers until approved.
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4 text-center"><p className="text-2xl font-bold text-primary-500">{products.length}</p><p className="text-xs text-gray-400 mt-1">Products</p></div>
        <div className="card p-4 text-center"><p className="text-2xl font-bold text-yellow-500">{pendingCnt}</p><p className="text-xs text-gray-400 mt-1">Pending Orders</p></div>
        <div className="card p-4 text-center"><p className="text-2xl font-bold text-green-500">{doneCnt}</p><p className="text-xs text-gray-400 mt-1">Completed</p></div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-2xl border border-gray-100 p-1.5 mb-6">
        {(['orders','products','shop'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`flex-1 py-2 rounded-xl text-sm font-medium transition-colors capitalize
              ${tab === t ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}>
            {t === 'orders' ? `📦 Orders${pendingCnt > 0 ? ` (${pendingCnt})` : ''}` : t === 'products' ? '🛍️ Products' : '🏪 Shop'}
          </button>
        ))}
      </div>

      {/* Orders tab */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <p className="text-4xl mb-3">📭</p>
              <p className="font-medium">No orders yet</p>
              <p className="text-sm mt-1">Orders will appear here when customers purchase your products</p>
            </div>
          ) : orders.map(order => (
            <div key={order.id} className="card p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${STATUS_COLORS[order.status] || 'bg-gray-100 text-gray-500'}`}>
                    {order.status}
                  </span>
                </div>
                <span className="font-bold text-primary-500">{order.subtotal?.toLocaleString()} ETB</span>
              </div>

              <div className="space-y-1 mb-3">
                {order.items?.map(item => (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span>{item.product_name} × {item.quantity}</span>
                    <span>{item.subtotal?.toLocaleString()} ETB</span>
                  </div>
                ))}
              </div>

              {NEXT_STATUSES[order.status] && (
                <div className="border-t border-gray-100 pt-3">
                  <textarea
                    value={orderNotes[order.id] || ''}
                    onChange={e => setOrderNotes(n => ({ ...n, [order.id]: e.target.value }))}
                    className="input-field mb-2 text-xs" rows={1}
                    placeholder="Optional note to customer..." />
                  <div className="flex gap-2">
                    {NEXT_STATUSES[order.status].map(next => (
                      <button key={next.status}
                        onClick={() => updateOrderStatus(order.id, next.status)}
                        className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors ${next.color}`}>
                        {next.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Products tab */}
      {tab === 'products' && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-800">Your Products</h2>
            <Link href="/seller/products/new" className="btn-primary text-sm py-2 px-4">+ Add Product</Link>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-4xl mb-3">📦</p>
              <p className="font-medium text-gray-700 mb-4">No products yet</p>
              <Link href="/seller/products/new" className="btn-primary px-6">Add Your First Product</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {products.map(product => (
                <div key={product.id} className="card p-4">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                      {product.images?.[0] ? (
                        <img src={product.images[0].image_url} alt={product.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-300 text-2xl">📷</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 truncate">{product.name}</p>
                      <p className="text-sm text-primary-500 font-bold">{product.price?.toLocaleString()} ETB</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium
                          ${product.status === 'active' ? 'bg-green-100 text-green-700' : product.status === 'draft' ? 'bg-gray-100 text-gray-500' : 'bg-orange-100 text-orange-600'}`}>
                          {product.status}
                        </span>
                        <span className="text-xs text-gray-400">Stock: {product.stock_quantity}</span>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 flex-shrink-0">
                      <Link href={`/seller/products/${product.id}/edit`}
                        className="text-xs btn-secondary py-1.5 px-3">Edit</Link>
                      <button onClick={() => toggleProductStatus(product)}
                        className="text-xs py-1.5 px-3 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors">
                        {product.status === 'active' ? 'Deactivate' : 'Activate'}
                      </button>
                      <button onClick={() => deleteProduct(product)}
                        className="text-xs py-1.5 px-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-500 transition-colors">
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Image management */}
                  {product.images && product.images.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-2">Images ({product.images.length}/5)</p>
                      <div className="flex gap-2 flex-wrap">
                        {product.images.map(img => (
                          <div key={img.id} className="relative group">
                            <img src={img.image_url} alt="" className="w-12 h-12 rounded-lg object-cover border border-gray-200" />
                            <button onClick={() => deleteImage(product.id, img.id)}
                              className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                              ×
                            </button>
                          </div>
                        ))}
                        {product.images.length < 5 && (
                          <label className="w-12 h-12 rounded-lg border-2 border-dashed border-gray-300 hover:border-primary-400 flex items-center justify-center cursor-pointer transition-colors">
                            <span className="text-gray-400 text-lg">{uploadingFor === product.id ? '⏳' : '+'}</span>
                            <input type="file" accept="image/*" className="hidden"
                              onChange={e => { const f = e.target.files?.[0]; if (f) uploadImage(product.id, f) }} />
                          </label>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
