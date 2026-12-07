import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { productsAPI } from '../utils/api'

export default function Navbar() {
  const { user, logout, isLoggedIn, isSeller, isAdmin } = useAuth()
  const { cartCount } = useCart()
  const navigate = useNavigate()

  const [drawerOpen, setDrawerOpen]     = useState(false)   // slide-out left drawer
  const [accountOpen, setAccountOpen]   = useState(false)   // desktop account dropdown
  const [searchQuery, setSearch]        = useState('')
  const [selectedCat, setSelectedCat]   = useState('')      // category filter in search
  const [catDropOpen, setCatDropOpen]   = useState(false)   // category dropdown open
  const [categories, setCategories]     = useState([])

  const accountRef = useRef(null)
  const catRef     = useRef(null)

  // Load categories once for the search dropdown
  useEffect(() => {
    productsAPI.categories()
      .then(r => setCategories(r.data || []))
      .catch(() => {})
  }, [])

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false)
      if (catRef.current && !catRef.current.contains(e.target)) setCatDropOpen(false)
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Close drawer on route change
  const go = (path) => { setDrawerOpen(false); setAccountOpen(false); navigate(path) }

  const handleLogout = () => { logout(); setDrawerOpen(false); setAccountOpen(false); navigate('/') }

  const handleSearch = (e) => {
    e.preventDefault()
    if (!searchQuery.trim() && !selectedCat) return
    const params = new URLSearchParams()
    if (searchQuery.trim()) params.set('search', searchQuery.trim())
    if (selectedCat) params.set('category_id', selectedCat)
    navigate(`/products?${params.toString()}`)
    setDrawerOpen(false)
  }

  const selectedCatName = categories.find(c => String(c.id) === selectedCat)?.name || 'All'

  return (
    <>
      {/* ── Overlay for drawer ── */}
      {drawerOpen && (
        <div className="fixed inset-0 bg-black/40 z-40"
          onClick={() => setDrawerOpen(false)} />
      )}

      {/* ── Slide-out drawer ── */}
      <div className={`fixed top-0 left-0 h-full w-72 bg-white z-50 shadow-2xl
                       transform transition-transform duration-300 ease-in-out overflow-y-auto
                       ${drawerOpen ? 'translate-x-0' : '-translate-x-full'}`}>

        {/* Drawer header */}
        <div className="bg-primary-600 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center
                            text-white font-bold text-sm overflow-hidden flex-shrink-0">
              {isLoggedIn && user?.avatar_url
                ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                : isLoggedIn
                  ? user?.full_name?.[0]?.toUpperCase()
                  : '👤'}
            </div>
            <div>
              <p className="font-bold text-sm leading-tight">
                {isLoggedIn ? `Hello, ${user?.full_name?.split(' ')[0]}` : 'Hello, sign in'}
              </p>
              {isLoggedIn && (
                <p className="text-xs text-primary-200 capitalize">{user?.role}</p>
              )}
            </div>
          </div>
          <button onClick={() => setDrawerOpen(false)}
            className="text-white/80 hover:text-white p-1">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Drawer body */}
        <div className="py-2">

          {/* ── Account section ── */}
          {!isLoggedIn ? (
            <div className="px-4 py-3 border-b border-gray-100">
              <button onClick={() => go('/login')}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-semibold
                           py-2.5 rounded-xl text-sm transition-colors mb-2">
                Sign In
              </button>
              <button onClick={() => go('/register')}
                className="w-full border border-primary-500 text-primary-600 font-semibold
                           py-2.5 rounded-xl text-sm hover:bg-primary-50 transition-colors">
                Create Account
              </button>
            </div>
          ) : (
            <div className="border-b border-gray-100">
              <p className="px-5 py-2 text-xs font-bold text-gray-400 uppercase tracking-wide">
                My Account
              </p>
              {!isSeller && !isAdmin && (
                <>
                  <DrawerLink icon="👤" label="My Profile"  onClick={() => go('/profile')} />
                  <DrawerLink icon="📦" label="My Orders"   onClick={() => go('/orders')} />
                  <DrawerLink icon="🛒" label="My Cart"     onClick={() => go('/cart')}
                    badge={cartCount > 0 ? cartCount : null} />
                </>
              )}
              {isSeller && (
                <DrawerLink icon="📊" label="Seller Dashboard" onClick={() => go('/seller/dashboard')} />
              )}
              {isAdmin && (
                <DrawerLink icon="⚙️" label="Admin Panel" onClick={() => go('/admin')} />
              )}
            </div>
          )}

          {/* ── Shop by Category ── */}
          <div className="border-b border-gray-100">
            <p className="px-5 py-2 text-xs font-bold text-gray-400 uppercase tracking-wide mt-1">
              Shop by Category
            </p>
            <DrawerLink icon="🛍️" label="All Products" onClick={() => go('/products')} />
            {categories.map(cat => (
              <DrawerLink key={cat.id}
                icon={CAT_ICON[cat.id] || '🛍️'}
                label={cat.name}
                onClick={() => go(`/products?category_id=${cat.id}`)} />
            ))}
          </div>

          {/* ── Sell / Explore ── */}
          <div className="border-b border-gray-100">
            <p className="px-5 py-2 text-xs font-bold text-gray-400 uppercase tracking-wide mt-1">
              Sellers
            </p>
            <DrawerLink icon="🏪" label="Sell on Gabaa"    onClick={() => go('/seller/register')} />
          </div>

          {/* ── Logout ── */}
          {isLoggedIn && (
            <div className="px-4 py-3 mt-1">
              <button onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl
                           text-red-500 hover:bg-red-50 transition-colors text-sm font-medium">
                🚪 <span>Sign Out</span>
              </button>
            </div>
          )}
        </div>
      </div>

      {/* ── Main header ── */}
      <header className="bg-white sticky top-0 z-30 shadow-sm">

        {/* Top bar */}
        <div className="bg-primary-600 text-white text-xs py-1.5 text-center hidden sm:block">
          🛍️ Gabaa — Gedo Online Marketplace &nbsp;·&nbsp; Shop local Ethiopian products
        </div>

        {/* Main navbar row */}
        <nav className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center h-14 gap-3">

            {/* Hamburger — all screen sizes */}
            <button onClick={() => setDrawerOpen(true)}
              className="flex items-center gap-1.5 px-2 py-2 rounded-xl text-gray-600
                         hover:bg-gray-100 transition-colors flex-shrink-0">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span className="text-xs font-semibold hidden sm:block">All</span>
            </button>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 flex-shrink-0">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-base font-bold text-gray-800">Gabaa</span>
                <span className="text-xs text-gray-400 block leading-none">Geba</span>
              </div>
            </Link>

            {/* Search bar with category filter — desktop */}
            <form onSubmit={handleSearch} className="flex-1 max-w-2xl hidden md:flex">
              <div className="flex w-full border border-gray-200 rounded-xl overflow-hidden
                              focus-within:border-primary-400 focus-within:ring-2
                              focus-within:ring-primary-100 transition-all">

                {/* Category dropdown */}
                <div ref={catRef} className="relative flex-shrink-0">
                  <button type="button"
                    onClick={() => setCatDropOpen(o => !o)}
                    className="h-full px-3 py-2.5 bg-gray-50 border-r border-gray-200
                               text-xs font-semibold text-gray-600 hover:bg-gray-100
                               flex items-center gap-1 transition-colors whitespace-nowrap">
                    {selectedCatName.length > 12 ? selectedCatName.slice(0, 12) + '…' : selectedCatName}
                    <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>
                  {catDropOpen && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-white border border-gray-200
                                    rounded-xl shadow-xl z-50 py-1 max-h-72 overflow-y-auto">
                      <button type="button"
                        onClick={() => { setSelectedCat(''); setCatDropOpen(false) }}
                        className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50
                                    ${selectedCat === '' ? 'text-primary-600 font-semibold bg-primary-50' : 'text-gray-700'}`}>
                        All Departments
                      </button>
                      {categories.map(cat => (
                        <button key={cat.id} type="button"
                          onClick={() => { setSelectedCat(String(cat.id)); setCatDropOpen(false) }}
                          className={`w-full text-left px-4 py-2.5 text-sm hover:bg-gray-50 flex items-center gap-2
                                      ${selectedCat === String(cat.id) ? 'text-primary-600 font-semibold bg-primary-50' : 'text-gray-700'}`}>
                          <span>{CAT_ICON[cat.id] || '🛍️'}</span>
                          {cat.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Text input */}
                <input
                  value={searchQuery}
                  onChange={e => setSearch(e.target.value)}
                  type="text"
                  placeholder="Search products, shops..."
                  className="flex-1 px-4 py-2.5 text-sm outline-none bg-white text-gray-700"
                />
                <button type="submit"
                  className="bg-primary-500 hover:bg-primary-600 text-white px-5 font-medium
                             text-sm transition-colors flex items-center gap-1.5">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  Search
                </button>
              </div>
            </form>

            {/* Right side */}
            <div className="flex items-center gap-1 ml-auto">

              {/* Cart */}
              <Link to="/cart"
                className="relative flex items-center gap-1.5 px-3 py-2 rounded-xl
                           hover:bg-gray-50 text-gray-600 hover:text-primary-500 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span className="hidden sm:block text-sm font-medium">Cart</span>
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-primary-500 text-white
                                   text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </Link>

              {/* Sign In button — mobile only, guests only */}
              {!isLoggedIn && (
                <Link to="/login"
                  className="sm:hidden flex items-center gap-1.5 px-3 py-2 rounded-xl
                             bg-primary-500 hover:bg-primary-600 text-white text-sm
                             font-semibold transition-colors">
                  Sign In
                </Link>
              )}

              {/* Account — desktop */}
              {isLoggedIn ? (
                <div ref={accountRef} className="relative hidden sm:block">
                  <button onClick={() => setAccountOpen(o => !o)}
                    className="flex items-center gap-2 px-2 py-1.5 rounded-xl
                               hover:bg-gray-50 transition-colors">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-primary-100
                                    border-2 border-primary-200 flex items-center
                                    justify-center text-primary-600 font-bold text-sm flex-shrink-0">
                      {user?.avatar_url
                        ? <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                        : user?.full_name?.[0]?.toUpperCase()}
                    </div>
                    <div className="hidden lg:block text-left">
                      <p className="text-xs text-gray-500 leading-none">Hello,</p>
                      <p className="text-sm font-bold text-gray-800 leading-tight">
                        {user?.full_name?.split(' ')[0]}
                      </p>
                    </div>
                    <svg className="w-3.5 h-3.5 text-gray-400 hidden lg:block" fill="none"
                      stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                    </svg>
                  </button>

                  {/* Account dropdown */}
                  {accountOpen && (
                    <div className="absolute right-0 top-full mt-2 w-56 bg-white border border-gray-200
                                    rounded-2xl shadow-xl z-50 py-2 overflow-hidden">
                      {/* User info */}
                      <div className="px-4 py-3 border-b border-gray-100">
                        <p className="font-semibold text-gray-800 text-sm">{user?.full_name}</p>
                        <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                        <span className="text-xs bg-primary-100 text-primary-600 font-semibold
                                         px-2 py-0.5 rounded-full capitalize mt-1 inline-block">
                          {user?.role}
                        </span>
                      </div>

                      {/* Links */}
                      {!isSeller && !isAdmin && (
                        <>
                          <DropLink icon="👤" label="My Profile"  onClick={() => go('/profile')} />
                          <DropLink icon="📦" label="My Orders"   onClick={() => go('/orders')} />
                          <DropLink icon="🛒" label="My Cart"     onClick={() => go('/cart')} />
                        </>
                      )}
                      {isSeller && (
                        <DropLink icon="📊" label="Seller Dashboard" onClick={() => go('/seller/dashboard')} />
                      )}
                      {isAdmin && (
                        <DropLink icon="⚙️" label="Admin Panel"  onClick={() => go('/admin')} />
                      )}

                      <div className="border-t border-gray-100 mt-1 pt-1">
                        <button onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                                     text-red-500 hover:bg-red-50 transition-colors font-medium">
                          🚪 <span>Sign Out</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden sm:flex items-center gap-2">
                  <Link to="/login"
                    className="text-sm font-medium text-gray-600 hover:text-primary-500
                               px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors">
                    Sign In
                  </Link>
                  <Link to="/register" className="btn-primary text-sm py-2 px-4">
                    Register
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* Mobile search */}
          <div className="md:hidden pb-3">
            <form onSubmit={handleSearch}
              className="flex border border-gray-200 rounded-xl overflow-hidden">
              <input
                value={searchQuery}
                onChange={e => setSearch(e.target.value)}
                type="text"
                placeholder="Search products..."
                className="flex-1 px-4 py-2.5 text-sm outline-none"
              />
              <button type="submit"
                className="bg-primary-500 text-white px-4 text-sm font-medium">
                Search
              </button>
            </form>
          </div>
        </nav>
      </header>
    </>
  )
}

// ── Small reusable components ─────────────────────────────────────────────────

function DrawerLink({ icon, label, onClick, badge }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center justify-between px-5 py-3
                 hover:bg-gray-50 transition-colors text-sm text-gray-700">
      <span className="flex items-center gap-3">
        <span className="text-base w-5 text-center">{icon}</span>
        {label}
      </span>
      <span className="flex items-center gap-2">
        {badge && (
          <span className="bg-primary-500 text-white text-xs rounded-full
                           h-5 w-5 flex items-center justify-center font-bold">
            {badge}
          </span>
        )}
        <svg className="w-4 h-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </span>
    </button>
  )
}

function DropLink({ icon, label, onClick }) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 text-sm
                 text-gray-700 hover:bg-gray-50 transition-colors">
      <span className="w-5 text-center">{icon}</span>
      {label}
    </button>
  )
}

// Category icon map
const CAT_ICON = {
  1:  '👗',
  2:  '👟',
  3:  '📱',
  4:  '📚',
  5:  '🏠',
  6:  '💼',
  8:  '💍',
  10: '⚽',
  11: '👔',
  12: '🍼',
}
