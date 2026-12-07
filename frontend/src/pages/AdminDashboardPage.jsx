import { useState, useEffect } from 'react'
import { adminAPI } from '../utils/api'
import LoadingSpinner from '../components/LoadingSpinner'

// ── Status style maps ─────────────────────────────────────────────────────────
const SELLER_STATUS = {
  pending:   'bg-yellow-100 text-yellow-700 border-yellow-200',
  approved:  'bg-green-100 text-green-700 border-green-200',
  rejected:  'bg-red-100 text-red-600 border-red-200',
  suspended: 'bg-gray-100 text-gray-500 border-gray-200',
}
const ORDER_STATUS = {
  pending:   'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  completed: 'bg-green-100 text-green-700',
  cancelled: 'bg-gray-100 text-gray-500',
  partial:   'bg-orange-100 text-orange-700',
}
const ROLE_COLOR = {
  admin:    'bg-purple-100 text-purple-700',
  seller:   'bg-primary-100 text-primary-700',
  customer: 'bg-blue-100 text-blue-700',
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, bg }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center text-xl mb-3`}>
        {icon}
      </div>
      <p className={`text-2xl font-bold ${color}`}>{value}</p>
      <p className="text-xs text-gray-400 mt-0.5">{label}</p>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function AdminDashboardPage() {
  const [tab, setTab]               = useState('overview')
  const [sellers, setSellers]       = useState([])
  const [users, setUsers]           = useState([])
  const [orders, setOrders]         = useState([])
  const [categories, setCategories] = useState([])
  const [products, setProducts]     = useState([])
  const [loading, setLoading]       = useState(true)
  const [newCat, setNewCat]         = useState('')
  const [catLoading, setCatLoading] = useState(false)
  const [reviewNote, setReviewNote] = useState({})
  const [sellerFilter, setSellerFilter] = useState('all')

  const loadAll = async () => {
    setLoading(true)
    try {
      const [selRes, usrRes, ordRes, catRes, prodRes] = await Promise.all([
        adminAPI.sellers(),
        adminAPI.users(),
        adminAPI.orders(),
        adminAPI.categories(),
        adminAPI.products({ page_size: 100 }),
      ])
      setSellers(selRes.data || [])
      setUsers(usrRes.data || [])
      setOrders(ordRes.data || [])
      setCategories(catRes.data || [])
      setProducts(prodRes.data?.products || [])
    } catch (e) {
      console.error('Admin load error:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  const reviewSeller = async (sellerId, status) => {
    try {
      await adminAPI.reviewSeller(sellerId, {
        status,
        admin_note: reviewNote[sellerId] || '',
      })
      await loadAll()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to update seller')
    }
  }

  const addCategory = async (e) => {
    e.preventDefault()
    if (!newCat.trim()) return
    setCatLoading(true)
    try {
      await adminAPI.addCategory({ name: newCat.trim() })
      setNewCat('')
      await loadAll()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to create category')
    } finally { setCatLoading(false) }
  }

  const deleteCategory = async (cat) => {
    if (!window.confirm(`Delete "${cat.name}"? Products will become uncategorized.`)) return
    try {
      await adminAPI.deleteCategory(cat.id)
      await loadAll()
    } catch (e) {
      alert(e.response?.data?.detail || 'Failed to delete category')
    }
  }

  if (loading) return <LoadingSpinner />

  // Derived stats
  const pending   = sellers.filter(s => s.status === 'pending')
  const approved  = sellers.filter(s => s.status === 'approved')
  const customers = users.filter(u => u.role === 'customer')
  const totalRevenue = orders
    .filter(o => o.status === 'completed')
    .reduce((sum, o) => sum + (o.total || 0), 0)

  const filteredSellers = sellerFilter === 'all'
    ? sellers
    : sellers.filter(s => s.status === sellerFilter)

  const TABS = [
    { key: 'overview',    label: 'Overview',    icon: '📊' },
    { key: 'sellers',     label: 'Sellers',     icon: '🏪', badge: pending.length },
    { key: 'users',       label: 'Users',       icon: '👥' },
    { key: 'orders',      label: 'Orders',      icon: '📦' },
    { key: 'products',    label: 'Products',    icon: '🛍️' },
    { key: 'categories',  label: 'Categories',  icon: '📂' },
  ]

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto px-4 py-8">

        {/* ── Header ── */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800">⚙️ Admin Dashboard</h1>
          <p className="text-sm text-gray-400 mt-1">
            Manage the Gabaa platform — sellers, users, orders and categories
          </p>
        </div>

        {/* ── Tabs ── */}
        <div className="flex gap-1 overflow-x-auto pb-1 mb-6 bg-white rounded-2xl
                        border border-gray-100 p-1.5">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm
                          font-medium whitespace-nowrap transition-colors flex-shrink-0
                          ${tab === t.key
                            ? 'bg-primary-500 text-white shadow-sm'
                            : 'text-gray-500 hover:bg-gray-50'}`}>
              {t.icon} {t.label}
              {t.badge > 0 && (
                <span className={`text-xs rounded-full px-1.5 py-0.5 font-bold
                                  ${tab === t.key
                                    ? 'bg-white text-primary-600'
                                    : 'bg-yellow-500 text-white'}`}>
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ══════════════════════════════════════════════════════
            OVERVIEW TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'overview' && (
          <div className="space-y-6">
            {/* Stats grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              <StatCard icon="👥" label="Total Users"      value={users.length}     color="text-blue-500"     bg="bg-blue-50" />
              <StatCard icon="🛍️" label="Customers"        value={customers.length} color="text-indigo-500"   bg="bg-indigo-50" />
              <StatCard icon="🏪" label="Active Shops"     value={approved.length}  color="text-green-500"    bg="bg-green-50" />
              <StatCard icon="⏳" label="Pending Sellers"  value={pending.length}   color="text-yellow-500"   bg="bg-yellow-50" />
              <StatCard icon="📦" label="Total Orders"     value={orders.length}    color="text-primary-500"  bg="bg-primary-50" />
              <StatCard icon="📂" label="Categories"       value={categories.length} color="text-purple-500"  bg="bg-purple-50" />
            </div>

            {/* Revenue */}
            <div className="bg-gradient-to-r from-primary-500 to-primary-700
                            rounded-2xl p-6 text-white">
              <p className="text-primary-200 text-sm mb-1">Completed Orders Revenue</p>
              <p className="text-3xl font-bold">
                {totalRevenue.toLocaleString()} ETB
              </p>
              <p className="text-primary-200 text-xs mt-1">
                From {orders.filter(o => o.status === 'completed').length} completed orders
              </p>
            </div>

            {/* Pending sellers quick action */}
            {pending.length > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-bold text-yellow-800">
                    ⏳ {pending.length} seller{pending.length > 1 ? 's' : ''} waiting for approval
                  </h3>
                  <button onClick={() => setTab('sellers')}
                    className="text-xs text-yellow-700 font-semibold hover:underline">
                    Review all →
                  </button>
                </div>
                <div className="space-y-2">
                  {pending.slice(0, 3).map(s => (
                    <div key={s.id}
                      className="flex items-center justify-between bg-white rounded-xl px-4 py-3">
                      <div>
                        <p className="font-semibold text-gray-800 text-sm">
                          {s.shop?.name || 'Unnamed Shop'}
                        </p>
                        <p className="text-xs text-gray-400">
                          {s.shop?.location} · {s.shop?.shop_type?.replace(/_/g, ' ')}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => reviewSeller(s.id, 'approved')}
                          className="text-xs bg-green-500 hover:bg-green-600 text-white
                                     px-3 py-1.5 rounded-lg font-medium transition-colors">
                          ✓ Approve
                        </button>
                        <button onClick={() => reviewSeller(s.id, 'rejected')}
                          className="text-xs bg-red-50 hover:bg-red-100 text-red-600
                                     px-3 py-1.5 rounded-lg font-medium border border-red-200 transition-colors">
                          ✗ Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent orders */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-800">Recent Orders</h3>
                <button onClick={() => setTab('orders')}
                  className="text-xs text-primary-500 font-semibold hover:underline">
                  View all →
                </button>
              </div>
              {orders.slice(0, 5).map(o => (
                <div key={o.id}
                  className="flex items-center justify-between py-2.5 border-b
                             border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-semibold text-gray-700">
                      Order #{o.id}
                    </p>
                    <p className="text-xs text-gray-400">
                      {new Date(o.created_at).toLocaleDateString()} ·{' '}
                      {o.item_count} item{o.item_count !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-bold text-primary-500">
                      {o.total?.toLocaleString()} ETB
                    </span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize
                                      ${ORDER_STATUS[o.status] || 'bg-gray-100 text-gray-500'}`}>
                      {o.status}
                    </span>
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-6">No orders yet</p>
              )}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            SELLERS TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'sellers' && (
          <div>
            {/* Filter pills */}
            <div className="flex gap-2 mb-5 flex-wrap">
              {['all', 'pending', 'approved', 'rejected', 'suspended'].map(f => (
                <button key={f} onClick={() => setSellerFilter(f)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize
                               transition-colors border
                               ${sellerFilter === f
                                 ? 'bg-primary-500 text-white border-primary-500'
                                 : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'}`}>
                  {f} {f === 'pending' && pending.length > 0 && `(${pending.length})`}
                </button>
              ))}
            </div>

            <div className="space-y-4">
              {filteredSellers.length === 0 ? (
                <div className="text-center py-16 text-gray-400">
                  <p className="text-4xl mb-3">🏪</p>
                  <p>No {sellerFilter !== 'all' ? sellerFilter : ''} sellers</p>
                </div>
              ) : filteredSellers.map(seller => (
                <div key={seller.id}
                  className="bg-white rounded-2xl border border-gray-100 p-5">
                  <div className="flex items-start justify-between flex-wrap gap-3 mb-4">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-primary-50 rounded-xl flex items-center
                                      justify-center text-2xl flex-shrink-0">
                        🏪
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="font-bold text-gray-800">
                            {seller.shop?.name || 'Unnamed Shop'}
                          </h3>
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold
                                            border capitalize ${SELLER_STATUS[seller.status]}`}>
                            {seller.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-400 mt-0.5">
                          {seller.shop?.location && `📍 ${seller.shop.location} · `}
                          {seller.shop?.shop_type?.replace(/_/g,' ')} ·{' '}
                          Applied {new Date(seller.created_at).toLocaleDateString()}
                        </p>
                        {seller.shop?.description && (
                          <p className="text-sm text-gray-500 mt-1 max-w-lg">
                            {seller.shop.description}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <input
                    value={reviewNote[seller.id] || ''}
                    onChange={e => setReviewNote(n => ({ ...n, [seller.id]: e.target.value }))}
                    className="input-field text-sm mb-3"
                    placeholder="Add a note for the seller (optional)..."
                  />

                  <div className="flex gap-2 flex-wrap">
                    {seller.status !== 'approved' && (
                      <button onClick={() => reviewSeller(seller.id, 'approved')}
                        className="text-sm bg-green-500 hover:bg-green-600 text-white
                                   px-4 py-2 rounded-xl font-medium transition-colors">
                        ✓ Approve
                      </button>
                    )}
                    {seller.status !== 'rejected' && (
                      <button onClick={() => reviewSeller(seller.id, 'rejected')}
                        className="text-sm bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2
                                   rounded-xl font-medium border border-red-200 transition-colors">
                        ✗ Reject
                      </button>
                    )}
                    {seller.status === 'approved' && (
                      <button onClick={() => reviewSeller(seller.id, 'suspended')}
                        className="text-sm bg-gray-100 hover:bg-gray-200 text-gray-600
                                   px-4 py-2 rounded-xl font-medium transition-colors">
                        ⏸ Suspend
                      </button>
                    )}
                    {seller.status === 'suspended' && (
                      <button onClick={() => reviewSeller(seller.id, 'approved')}
                        className="text-sm bg-green-50 hover:bg-green-100 text-green-600
                                   px-4 py-2 rounded-xl font-medium border border-green-200 transition-colors">
                        ↺ Reinstate
                      </button>
                    )}
                  </div>

                  {seller.admin_note && (
                    <p className="text-xs text-gray-400 mt-3 italic bg-gray-50 px-3 py-2 rounded-xl">
                      💬 Note: {seller.admin_note}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            USERS TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'users' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="font-bold text-gray-800">All Users ({users.length})</h3>
            </div>
            {users.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl mb-3">👥</p><p>No users yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {users.map(u => (
                  <div key={u.id} className="px-5 py-3.5 flex items-center gap-4">
                    {/* Avatar initial */}
                    <div className="w-9 h-9 rounded-full bg-primary-100 flex items-center
                                    justify-center text-primary-600 font-bold text-sm flex-shrink-0">
                      {u.full_name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{u.full_name}</p>
                      <p className="text-xs text-gray-400 truncate">{u.email}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold capitalize
                                        ${ROLE_COLOR[u.role] || 'bg-gray-100 text-gray-600'}`}>
                        {u.role}
                      </span>
                      <span className="text-xs text-gray-400">
                        {new Date(u.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            ORDERS TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'orders' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-800">All Orders ({orders.length})</h3>
            </div>
            {orders.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl mb-3">📦</p><p>No orders yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {orders.map(o => (
                  <div key={o.id} className="px-5 py-4 flex items-center gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-gray-800 text-sm">Order #{o.id}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize
                                          ${ORDER_STATUS[o.status] || 'bg-gray-100 text-gray-500'}`}>
                          {o.status}
                        </span>
                      </div>
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(o.created_at).toLocaleDateString()} ·{' '}
                        {o.item_count} item{o.item_count !== 1 ? 's' : ''} ·{' '}
                        <span className="capitalize">{o.fulfillment_method}</span>
                      </p>
                    </div>
                    <p className="font-bold text-primary-500 text-sm flex-shrink-0">
                      {o.total?.toLocaleString()} ETB
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            PRODUCTS TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'products' && (
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-gray-100">
              <h3 className="font-bold text-gray-800">All Products ({products.length})</h3>
            </div>
            {products.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <p className="text-4xl mb-3">🛍️</p><p>No products yet</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-50">
                {products.map(p => (
                  <div key={p.id} className="px-5 py-3.5 flex items-center gap-4">
                    {/* Thumbnail */}
                    <div className="w-10 h-10 rounded-xl bg-gray-100 overflow-hidden flex-shrink-0
                                    flex items-center justify-center text-xl">
                      {p.images?.[0]
                        ? <img src={p.images[0].image_url} alt=""
                            className="w-full h-full object-cover" />
                        : '📦'}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-gray-800 text-sm truncate">{p.name}</p>
                      <p className="text-xs text-gray-400">
                        Shop #{p.shop_id} · Stock: {p.stock_quantity}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0">
                      <span className="font-bold text-primary-500 text-sm">
                        {p.price?.toLocaleString()} ETB
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium capitalize
                                        ${p.status === 'active'
                                          ? 'bg-green-100 text-green-700'
                                          : p.status === 'draft'
                                            ? 'bg-gray-100 text-gray-500'
                                            : 'bg-red-100 text-red-500'}`}>
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ══════════════════════════════════════════════════════
            CATEGORIES TAB
        ══════════════════════════════════════════════════════ */}
        {tab === 'categories' && (
          <div>
            <form onSubmit={addCategory} className="flex gap-3 mb-6">
              <input
                value={newCat}
                onChange={e => setNewCat(e.target.value)}
                className="input-field flex-1"
                placeholder="New category name (e.g. Electronics, Bags)"
                required
              />
              <button type="submit" disabled={catLoading}
                className="btn-primary px-6 whitespace-nowrap">
                {catLoading ? '...' : '+ Add'}
              </button>
            </form>

            {categories.length === 0 ? (
              <p className="text-gray-400 text-center py-10">No categories yet</p>
            ) : (
              <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="divide-y divide-gray-50">
                  {categories.map(cat => (
                    <div key={cat.id}
                      className="px-5 py-3.5 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-primary-50 rounded-lg flex items-center
                                        justify-center text-sm">📂</div>
                        <div>
                          <span className="font-semibold text-gray-800 text-sm">{cat.name}</span>
                          <span className="text-xs text-gray-400 ml-2">/{cat.slug}</span>
                        </div>
                      </div>
                      <button onClick={() => deleteCategory(cat)}
                        className="text-xs text-red-400 hover:text-red-600 hover:bg-red-50
                                   px-3 py-1.5 rounded-xl transition-colors font-medium">
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
