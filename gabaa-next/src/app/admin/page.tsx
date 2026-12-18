'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { adminAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'

const SELLER_STATUS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  approved: 'bg-green-100 text-green-700 border-green-200',
  rejected: 'bg-red-100 text-red-600 border-red-200',
  suspended: 'bg-gray-100 text-gray-500 border-gray-200',
}
const ORDER_STATUS: Record<string, string> = {
  pending: 'bg-yellow-100 text-yellow-700', confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700', cancelled: 'bg-gray-100 text-gray-500',
  partial: 'bg-orange-100 text-orange-700',
}
const ROLE_COLOR: Record<string, string> = {
  admin: 'bg-purple-100 text-purple-700', seller: 'bg-primary-100 text-primary-700',
  customer: 'bg-blue-100 text-blue-700',
}

function StatCard({ icon, label, value, color, bg }: { icon: string; label: string; value: number; color: string; bg: string }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center text-xl mb-3`}>{icon}</div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
    </div>
  )
}

export default function AdminDashboardPage() {
  const { isLoggedIn, isAdmin, loading: authLoading } = useAuth()
  const router = useRouter()
  const [tab, setTab]               = useState('overview')
  const [sellers, setSellers]       = useState<any[]>([])
  const [users, setUsers]           = useState<any[]>([])
  const [orders, setOrders]         = useState<any[]>([])
  const [categories, setCategories] = useState<any[]>([])
  const [products, setProducts]     = useState<any[]>([])
  const [loading, setLoading]       = useState(true)
  const [newCat, setNewCat]         = useState('')
  const [catLoading, setCatLoading] = useState(false)
  const [reviewNote, setReviewNote] = useState<Record<number, string>>({})
  const [sellerFilter, setSellerFilter] = useState('all')

  useEffect(() => {
    if (!authLoading && (!isLoggedIn || !isAdmin)) { router.replace('/'); return }
    if (!authLoading) loadAll()
  }, [isLoggedIn, isAdmin, authLoading]) // eslint-disable-line

  const loadAll = async () => {
    setLoading(true)
    try {
      const [selRes, usrRes, ordRes, catRes, prodRes] = await Promise.all([
        adminAPI.sellers(), adminAPI.users(), adminAPI.orders(),
        adminAPI.categories(), adminAPI.products({ page_size: 100 }),
      ])
      setSellers(selRes.data || []); setUsers(usrRes.data || [])
      setOrders(ordRes.data || []); setCategories(catRes.data || [])
      setProducts(prodRes.data?.products || [])
    } catch (e) { console.error('Admin load error:', e) }
    finally { setLoading(false) }
  }

  const reviewSeller = async (sellerId: number, status: string) => {
    try {
      await adminAPI.reviewSeller(sellerId, { status, admin_note: reviewNote[sellerId] || '' })
      await loadAll()
    } catch (e: any) { alert(e.response?.data?.detail || 'Failed to update seller') }
  }

  const addCategory = async (e: React.FormEvent) => {
    e.preventDefault(); if (!newCat.trim()) return
    setCatLoading(true)
    try { await adminAPI.addCategory({ name: newCat.trim() }); setNewCat(''); await loadAll() }
    catch (e: any) { alert(e.response?.data?.detail || 'Failed to create category') }
    finally { setCatLoading(false) }
  }

  const deleteCategory = async (cat: any) => {
    if (!confirm(`Delete "${cat.name}"? Products will become uncategorized.`)) return
    try { await adminAPI.deleteCategory(cat.id); await loadAll() }
    catch (e: any) { alert(e.response?.data?.detail || 'Failed to delete category') }
  }

  if (loading || authLoading) return <LoadingSpinner />

  const pending       = sellers.filter(s => s.status === 'pending')
  const approved      = sellers.filter(s => s.status === 'approved')
  const customers     = users.filter((u: any) => u.role === 'customer')
  const totalRevenue  = orders.filter(o => o.status === 'completed').reduce((sum: number, o: any) => sum + (o.total || 0), 0)
  const filteredSellers = sellerFilter === 'all' ? sellers : sellers.filter(s => s.status === sellerFilter)

  const TABS = [
    { key:'overview', label:'Overview', icon:'📊' },
    { key:'sellers',  label:'Sellers',  icon:'🏪', badge: pending.length },
    { key:'users',    label:'Users',    icon:'👥' },
    { key:'orders',   label:'Orders',   icon:'📦' },
    { key:'products', label:'Products', icon:'🛍️' },
    { key:'categories', label:'Categories', icon:'📂' },
  ]

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">⚙️ Admin Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">Manage the Gabaa platform — sellers, users, orders and categories</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 mb-6 bg-white rounded-2xl border border-gray-100 p-1.5">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-colors flex-shrink-0
                ${tab === t.key ? 'bg-primary-500 text-white shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}>
              {t.icon} {t.label}
              {t.badge && t.badge > 0 && (
                <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold ${tab === t.key ? 'bg-white text-primary-600' : 'bg-yellow-500 text-white'}`}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard icon="👥" label="Total Users"     value={users.length}      color="text-blue-500"    bg="bg-blue-50" />
              <StatCard icon="🛍️" label="Customers"       value={customers.length}  color="text-indigo-500"  bg="bg-indigo-50" />
              <StatCard icon="🏪" label="Active Shops"    value={approved.length}   color="text-green-500"   bg="bg-green-50" />
              <StatCard icon="⏳" label="Pending Sellers" value={pending.length}    color="text-yellow-500"  bg="bg-yellow-50" />
              <StatCard icon="📦" label="Total Orders"    value={orders.length}     color="text-primary-500" bg="bg-primary-50" />
              <StatCard icon="📂" label="Categories"      value={categories.length} color="text-purple-500"  bg="bg-purple-50" />
            </div>
            <div className="bg-gradient-to-r from-primary-500 to-primary-700 rounded-2xl p-6 text-white">
              <p className="text-primary-200 text-sm mb-1">Completed Orders Revenue</p>
              <p className="text-3xl font-bold">{totalRevenue.toLocaleString()} ETB</p>
              <p className="text-primary-200 text-xs mt-1">From {orders.filter(o => o.status === 'completed').length} completed orders</p>
            </div>
            {pending.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-yellow-800">⏳ {pending.length} seller{pending.length > 1 ? 's' : ''} waiting for approval</h3>
                  <button onClick={() => setTab('sellers')} className="text-xs text-yellow-700 font-semibold hover:underline">Review all →</button>
                </div>
                <div className="space-y-2">
                  {pending.slice(0, 3).map((s: any) => (
                    <div key={s.id} className="flex items-center justify-between bg-white rounded-xl px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">{s.shop?.name || 'Unnamed Shop'}</p>
                        <p className="text-xs text-gray-400">{s.shop?.location} · {s.shop?.shop_type?.replace(/_/g, ' ')}</p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => reviewSeller(s.id, 'approved')}
                          className="text-xs bg-green-500 hover:bg-green-600 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">✓ Approve</button>
                        <button onClick={() => reviewSeller(s.id, 'rejected')}
                          className="text-xs bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg font-medium border border-red-200 transition-colors">✗ Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* SELLERS */}
        {tab === 'sellers' && (
          <div>
            <div className="flex gap-2 mb-4 flex-wrap">
              {['all','pending','approved','rejected','suspended'].map(f => (
                <button key={f} onClick={() => setSellerFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors capitalize
                    ${sellerFilter === f ? 'bg-primary-500 text-white border-primary-500' : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'}`}>
                  {f}
                </button>
              ))}
            </div>
            <div className="space-y-3">
              {filteredSellers.map((s: any) => (
                <div key={s.id} className="card p-5">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-gray-800">{s.shop?.name || 'Unnamed Shop'}</h3>
                        <span className={`text-xs px-2.5 py-0.5 rounded-full border font-semibold capitalize ${SELLER_STATUS[s.status] || ''}`}>
                          {s.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{s.shop?.location} · {s.shop?.shop_type?.replace(/_/g, ' ')}</p>
                      {s.admin_note && <p className="text-xs text-gray-400 mt-1 italic">Note: {s.admin_note}</p>}
                    </div>
                    <div className="flex flex-col gap-2 w-48">
                      <input
                        value={reviewNote[s.id] || ''}
                        onChange={e => setReviewNote(n => ({ ...n, [s.id]: e.target.value }))}
                        placeholder="Admin note (optional)"
                        className="input-field text-xs py-1.5" />
                      <div className="flex gap-2">
                        {s.status !== 'approved' && (
                          <button onClick={() => reviewSeller(s.id, 'approved')}
                            className="flex-1 text-xs bg-green-500 hover:bg-green-600 text-white py-1.5 rounded-lg font-medium">Approve</button>
                        )}
                        {s.status !== 'rejected' && (
                          <button onClick={() => reviewSeller(s.id, 'rejected')}
                            className="flex-1 text-xs bg-red-50 hover:bg-red-100 text-red-600 py-1.5 rounded-lg font-medium border border-red-200">Reject</button>
                        )}
                        {s.status === 'approved' && (
                          <button onClick={() => reviewSeller(s.id, 'suspended')}
                            className="flex-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 py-1.5 rounded-lg font-medium">Suspend</button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* USERS */}
        {tab === 'users' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {['Name','Email','Username','Role','Joined'].map(h => (
                    <th key={h} className="text-left px-4 py-3 text-xs font-bold text-gray-500 uppercase tracking-wide">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {users.map((u: any) => (
                  <tr key={u.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{u.full_name}</td>
                    <td className="px-4 py-3 text-sm text-gray-500 truncate max-w-xs">{u.email}</td>
                    <td className="px-4 py-3 text-sm text-gray-400">{u.username || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${ROLE_COLOR[u.role] || 'bg-gray-100 text-gray-600'}`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-gray-400">
                      {u.created_at ? new Date(u.created_at).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* ORDERS */}
        {tab === 'orders' && (
          <div className="space-y-3">
            {orders.map((o: any) => (
              <div key={o.id} className="card p-4 flex items-center justify-between">
                <div>
                  <p className="font-mono font-bold text-gray-800 text-sm tracking-wider">{o.reference}</p>
                  <p className="text-xs text-gray-400 mt-0.5">{o.created_at ? new Date(o.created_at).toLocaleDateString() : ''}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs px-2.5 py-0.5 rounded-full font-semibold capitalize ${ORDER_STATUS[o.status] || 'bg-gray-100 text-gray-500'}`}>
                    {o.status}
                  </span>
                  <span className="font-bold text-gray-800 text-sm">{o.total?.toLocaleString()} ETB</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div className="space-y-3">
            {products.map((p: any) => (
              <div key={p.id} className="card p-4 flex items-center gap-4">
                <div className="w-14 h-14 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                  {p.images?.[0] ? (
                    <img src={p.images[0].image_url} alt={p.name} className="w-full h-full object-cover" />
                  ) : <div className="w-full h-full flex items-center justify-center text-gray-300">📷</div>}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-800 truncate">{p.name}</p>
                  <p className="text-sm text-primary-500">{p.price?.toLocaleString()} ETB</p>
                </div>
                <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium capitalize ${p.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                  {p.status}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* CATEGORIES */}
        {tab === 'categories' && (
          <div>
            <form onSubmit={addCategory} className="card p-5 mb-5 flex gap-3">
              <input value={newCat} onChange={e => setNewCat(e.target.value)}
                className="input-field flex-1" placeholder="New category name..." />
              <button type="submit" disabled={catLoading} className="btn-primary py-2 px-5 text-sm">
                {catLoading ? 'Adding...' : 'Add Category'}
              </button>
            </form>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {categories.map((cat: any) => (
                <div key={cat.id} className="card p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-gray-800 text-sm">{cat.name}</p>
                    {cat.description && <p className="text-xs text-gray-400 mt-0.5">{cat.description}</p>}
                  </div>
                  <button onClick={() => deleteCategory(cat)}
                    className="w-7 h-7 rounded-full bg-red-50 hover:bg-red-100 text-red-400 hover:text-red-600 flex items-center justify-center transition-colors text-xs font-bold flex-shrink-0">
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
