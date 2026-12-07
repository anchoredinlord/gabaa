import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { productsAPI, sellersAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

// ── Category config — maps DB category ID → icon ─────────────────────────────
const CAT_ICON = {
  1:  '👗',   // Traditional Clothing
  2:  '👟',   // Shoes
  3:  '📱',   // Electronics
  4:  '📚',   // Books
  5:  '🏠',   // Home & Kitchen
  6:  '💼',   // Bags & Leather
  8:  '💍',   // Jewellery
  10: '⚽',   // Sports & Fitness
  11: '👔',   // Men's Fashion
  12: '🍼',   // Baby's Fashion
}
const DEFAULT_ICON = '🛍️'

// ── Star rating component ─────────────────────────────────────────────────────
function Stars({ rating, count }) {
  const filled = Math.round(rating)
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1,2,3,4,5].map(s => (
          <svg key={s} className={`w-3.5 h-3.5 ${s <= filled ? 'text-yellow-400' : 'text-gray-200'}`}
            fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        ))}
      </div>
      <span className="text-xs text-gray-500 font-medium">
        {rating > 0 ? rating.toFixed(1) : '—'}
      </span>
      {count > 0 && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  )
}

// ── Shop card ─────────────────────────────────────────────────────────────────
function ShopCard({ shop }) {
  const placeholders = ['📦', '🛍️', '🏪', '📸']
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden
                    hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">

      {/* Header: logo + name + badge */}
      <div className="p-4 flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100
                        flex items-center justify-center text-xl flex-shrink-0 font-bold
                        text-primary-500 overflow-hidden">
          {shop.logo_url
            ? <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            : shop.name[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-800 text-sm truncate">{shop.name}</h3>
            {shop.is_new && (
              <span className="text-xs bg-primary-500 text-white px-2 py-0.5 rounded-full font-semibold">
                New
              </span>
            )}
          </div>
          {shop.location && (
            <p className="text-xs text-gray-400 truncate mt-0.5">📍 {shop.location}</p>
          )}
          <div className="mt-1">
            <Stars rating={shop.avg_rating} count={shop.review_count} />
          </div>
        </div>
      </div>

      {/* Product image grid preview */}
      <div className="px-4 pb-3">
        <div className="grid grid-cols-4 gap-1 rounded-xl overflow-hidden h-20">
          {[0,1,2,3].map(i => (
            <div key={i} className="bg-gray-50 flex items-center justify-center overflow-hidden">
              {shop.preview_images[i] ? (
                <img src={shop.preview_images[i]} alt=""
                  className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg">{placeholders[i]}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Footer: items sold + visit */}
      <div className="px-4 pb-4 flex items-center justify-between">
        <span className="text-xs text-gray-500 font-medium">
          {shop.total_products} item{shop.total_products !== 1 ? 's' : ''}
        </span>
        <Link to={`/shops/${shop.slug}`}
          className="bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold
                     px-4 py-1.5 rounded-lg transition-colors">
          Visit Store
        </Link>
      </div>
    </div>
  )
}

// ── Main page ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  const [shops, setShops]           = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading]       = useState(true)
  const [activeCat, setActiveCat]   = useState(null)   // null = All
  const [search, setSearch]         = useState('')
  const navigate                    = useNavigate()
  const { isLoggedIn, isSeller, isAdmin, user } = useAuth()

  useEffect(() => {
    const load = async () => {
      try {
        const [shopRes, catRes] = await Promise.all([
          sellersAPI.allShops().catch(() => ({ data: [] })),   // graceful fallback
          productsAPI.categories().catch(() => ({ data: [] })),
        ])
        setShops(shopRes.data || [])
        setCategories(catRes.data || [])
      } catch (e) {
        console.error(e)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const handleSearch = (e) => {
    e.preventDefault()
    if (search.trim()) navigate(`/products?search=${encodeURIComponent(search)}`)
  }

  // ── Sidebar CTA based on role ──────────────────────────────────────────────
  const renderSidebarCTA = () => {
    if (isSeller) return (
      <div className="mt-4 bg-gradient-to-br from-primary-500 to-primary-700
                      rounded-2xl p-4 text-white">
        <p className="text-xs text-primary-200 mb-1">Your Dashboard</p>
        <p className="font-bold text-sm">Welcome back!</p>
        <Link to="/seller/dashboard"
          className="mt-3 block text-center bg-white text-primary-600
                     font-semibold text-xs py-2 rounded-lg hover:bg-primary-50 transition-colors">
          Go to Dashboard
        </Link>
      </div>
    )
    if (isAdmin) return (
      <div className="mt-4 bg-gradient-to-br from-gray-800 to-gray-900
                      rounded-2xl p-4 text-white">
        <p className="text-xs text-gray-400 mb-1">Admin Panel</p>
        <p className="font-bold text-sm">Manage Platform</p>
        <Link to="/admin"
          className="mt-3 block text-center bg-primary-500 text-white
                     font-semibold text-xs py-2 rounded-lg hover:bg-primary-600 transition-colors">
          Open Admin Panel
        </Link>
      </div>
    )
    if (isLoggedIn) return (
      /* Logged-in customer — shopping card only */
      <div className="mt-4 bg-gradient-to-br from-blue-500 to-indigo-600
                      rounded-2xl p-4 text-white">
        <p className="text-xl mb-1">🛍️</p>
        <p className="font-bold text-sm">Start Shopping</p>
        <p className="text-xs text-blue-100 mt-1 leading-snug">
          Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu
        </p>
        <Link to="/products"
          className="mt-3 block text-center bg-white text-blue-600
                     font-semibold text-xs py-2 rounded-lg hover:bg-blue-50 transition-colors">
          Browse Products
        </Link>
      </div>
    )
    /* Guest — shopping card + seller card */
    return (
      <>
        <div className="mt-4 bg-gradient-to-br from-blue-500 to-indigo-600
                        rounded-2xl p-4 text-white">
          <p className="text-xl mb-1">🛍️</p>
          <p className="font-bold text-sm">Start Shopping</p>
          <p className="text-xs text-blue-100 mt-1 leading-snug">
            Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu
          </p>
          <Link to="/register"
            className="mt-3 block text-center bg-white text-blue-600
                       font-semibold text-xs py-2 rounded-lg hover:bg-blue-50 transition-colors">
            Create Account
          </Link>
        </div>
        <div className="mt-3 bg-gradient-to-br from-primary-500 to-primary-700
                        rounded-2xl p-4 text-white">
          <p className="text-xl mb-1">🏪</p>
          <p className="font-bold text-sm">Become a Seller</p>
          <p className="text-xs text-primary-100 mt-1 leading-snug">
            Dukkaana kee galmeessi, maamiltoota hedduutti gurguri
          </p>
          <Link to="/seller/register"
            className="mt-3 block text-center bg-white text-primary-600
                       font-semibold text-xs py-2 rounded-lg hover:bg-primary-50 transition-colors">
            Get Started
          </Link>
        </div>
      </>
    )
  }

  // ── Filter shops by selected category's shop_type ──────────────────────────
  // Map category id → shop_type string for filtering
  const CAT_TO_SHOPTYPE = {
    1:  'clothing_fashion',
    2:  'shoes_footwear',
    3:  'electronics',
    4:  'books_education',
    5:  'home_living',
    6:  null,                // Bags & Leather — no matching shop_type, show all
    8:  'jewelry_accessories',
    10: 'sports_fitness',
  }

  const filteredShops = activeCat
    ? shops.filter(s => {
        const targetType = CAT_TO_SHOPTYPE[activeCat]
        return targetType ? s.shop_type === targetType : true
      })
    : shops

  const featuredShops = filteredShops.filter(s => s.avg_rating >= 4 || s.total_products >= 3)
  const allShops      = filteredShops

  return (
    <div className="bg-gray-50 min-h-screen">

      {/* ── Mobile category pills — ABOVE hero banner ── */}
      {categories.length > 0 && (
        <div className="lg:hidden bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-hide">
            <button onClick={() => setActiveCat(null)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full
                          text-xs font-medium transition-colors border
                          ${activeCat === null
                            ? 'bg-primary-500 text-white border-primary-500'
                            : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              🛍️ All
            </button>
            {categories.map(cat => (
              <button key={cat.id}
                onClick={() => setActiveCat(activeCat === cat.id ? null : cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full
                            text-xs font-medium transition-colors border
                            ${activeCat === cat.id
                              ? 'bg-primary-500 text-white border-primary-500'
                              : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                {CAT_ICON[cat.id] || DEFAULT_ICON} {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Thin hero banner ── */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <h1 className="text-lg sm:text-xl font-bold">
            Gabaa — Gedo Online Marketplace
          </h1>
          <p className="text-primary-100 text-sm mt-0.5">
            Kuusaa gabaa keessaa bitadhu · Shop from local Ethiopian sellers
          </p>
        </div>
      </div>

      {/* ── Page body: sidebar + content ── */}
      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">

        {/* ── LEFT SIDEBAR ── */}
        <aside className="hidden lg:flex flex-col w-52 flex-shrink-0">

          {/* Categories */}
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-bold text-gray-800 text-sm">Categories</h2>
            </div>
            <nav className="py-1">
              <button
                onClick={() => setActiveCat(null)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors
                  ${activeCat === null
                    ? 'bg-primary-50 text-primary-600 font-semibold'
                    : 'text-gray-600 hover:bg-gray-50'}`}>
                <span className="text-base">🛍️</span>
                All
              </button>
              {categories.map(cat => (
                <button key={cat.id}
                  onClick={() => setActiveCat(activeCat === cat.id ? null : cat.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors
                    ${activeCat === cat.id
                      ? 'bg-primary-50 text-primary-600 font-semibold'
                      : 'text-gray-600 hover:bg-gray-50'}`}>
                  <span className="text-base">{CAT_ICON[cat.id] || DEFAULT_ICON}</span>
                  {cat.name}
                </button>
              ))}
            </nav>
          </div>

          {/* Sidebar CTA */}
          {renderSidebarCTA()}
        </aside>

        {/* ── MAIN CONTENT ── */}
        <main className="flex-1 min-w-0">

          {loading ? (
            <LoadingSpinner />
          ) : allShops.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🏪</div>
              <h3 className="text-lg font-bold text-gray-700">No shops yet</h3>
              <p className="text-gray-400 text-sm mt-1">
                {activeCat ? 'No shops in this category yet' : 'Sellers are setting up their shops'}
              </p>
              {activeCat && (
                <button onClick={() => setActiveCat(null)}
                  className="mt-4 text-primary-500 text-sm font-medium hover:underline">
                  View all shops →
                </button>
              )}
            </div>
          ) : (
            <>
              {/* ── Featured Stores ── */}
              {featuredShops.length > 0 && (
                <section className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-xs text-primary-500 font-semibold uppercase tracking-wide">
                        ✦ Featured
                      </span>
                      <h2 className="text-lg font-bold text-gray-800">Top Stores</h2>
                    </div>
                    <Link to="/products"
                      className="text-sm text-primary-500 hover:text-primary-600 font-medium flex items-center gap-1">
                      View All →
                    </Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {featuredShops.slice(0, 3).map(shop => (
                      <ShopCard key={shop.id} shop={shop} />
                    ))}
                  </div>
                </section>
              )}

              {/* ── Divider with page indicator (cosmetic) ── */}
              {featuredShops.length > 0 && allShops.length > 3 && (
                <div className="flex items-center gap-2 mb-6">
                  <div className="flex-1 h-px bg-gray-200" />
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-primary-500" />
                    <span className="w-2 h-2 rounded-full bg-gray-200" />
                    <span className="w-2 h-2 rounded-full bg-gray-200" />
                  </div>
                  <div className="flex-1 h-px bg-gray-200" />
                </div>
              )}

              {/* ── All Stores ── */}
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-800">
                    {activeCat
                      ? `${CAT_ICON[activeCat] || DEFAULT_ICON} ${categories.find(c => c.id === activeCat)?.name || ''} Stores`
                      : 'All Stores'}
                    <span className="ml-2 text-sm font-normal text-gray-400">
                      ({allShops.length})
                    </span>
                  </h2>
                  <Link to="/products"
                    className="text-sm text-primary-500 hover:text-primary-600 font-medium">
                    Browse Products →
                  </Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {allShops.map(shop => (
                    <ShopCard key={shop.id} shop={shop} />
                  ))}
                </div>
              </section>

              {/* ── Bottom CTAs for mobile ── */}
              {!isSeller && !isAdmin && (
                <div className="lg:hidden mt-8 grid grid-cols-2 gap-3">
                  {/* Shopping card — always shown to non-sellers */}
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600
                                  rounded-2xl p-4 text-white">
                    <p className="text-xl mb-1">🛍️</p>
                    <h3 className="font-bold text-sm">Start Shopping</h3>
                    <p className="text-blue-100 text-xs mt-1 mb-3 leading-snug">
                      Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu
                    </p>
                    <Link to={isLoggedIn ? '/products' : '/register'}
                      className="inline-block bg-white text-blue-600 font-bold
                                 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors text-xs">
                      {isLoggedIn ? 'Browse →' : 'Sign Up →'}
                    </Link>
                  </div>
                  {/* Seller card — only for guests, same col */}
                  {!isLoggedIn ? (
                    <div className="bg-gradient-to-br from-primary-500 to-primary-700
                                    rounded-2xl p-4 text-white">
                      <p className="text-xl mb-1">🏪</p>
                      <h3 className="font-bold text-sm">Sell on Gabaa</h3>
                      <p className="text-primary-100 text-xs mt-1 mb-3 leading-snug">
                        Dukkaana kee galmeessi, maamiltoota hedduutti gurguri
                      </p>
                      <Link to="/seller/register"
                        className="inline-block bg-white text-primary-600 font-bold
                                   px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors text-xs">
                        Get Started →
                      </Link>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-primary-500 to-primary-700
                                    rounded-2xl p-4 text-white">
                      <p className="text-xl mb-1">🏪</p>
                      <h3 className="font-bold text-sm">Sell on Gabaa</h3>
                      <p className="text-primary-100 text-xs mt-1 mb-3 leading-snug">
                        Dukkaana kee galmeessi, maamiltoota hedduutti gurguri
                      </p>
                      <Link to="/seller/register"
                        className="inline-block bg-white text-primary-600 font-bold
                                   px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors text-xs">
                        Open Shop →
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
