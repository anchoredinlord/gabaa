'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { productsAPI, sellersAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { Category, ShopPreview } from '@/types'

const CAT_ICON: Record<number, string> = {
  1:'👗',2:'👟',3:'📱',4:'📚',5:'🏠',6:'💼',8:'💍',10:'⚽',11:'👔',12:'🍼',
}
const DEFAULT_ICON = '🛍️'

function Stars({ rating, count }: { rating: number; count: number }) {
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
      <span className="text-xs text-gray-500 font-medium">{rating > 0 ? rating.toFixed(1) : '—'}</span>
      {count > 0 && <span className="text-xs text-gray-400">({count})</span>}
    </div>
  )
}

function ShopCard({ shop }: { shop: ShopPreview }) {
  const placeholders = ['📦', '🛍️', '🏪', '📸']
  return (
    <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200">
      <div className="p-4 flex items-start gap-3">
        <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary-100 flex items-center justify-center text-xl flex-shrink-0 font-bold text-primary-500 overflow-hidden">
          {shop.logo_url
            ? <img src={shop.logo_url} alt={shop.name} className="w-full h-full object-cover" />
            : shop.name[0].toUpperCase()}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <h3 className="font-bold text-gray-800 text-sm truncate">{shop.name}</h3>
            {shop.is_new && (
              <span className="text-xs bg-primary-500 text-white px-2 py-0.5 rounded-full font-semibold">New</span>
            )}
          </div>
          {shop.location && <p className="text-xs text-gray-400 truncate mt-0.5">📍 {shop.location}</p>}
          <div className="mt-1"><Stars rating={shop.avg_rating} count={shop.review_count} /></div>
        </div>
      </div>

      <div className="px-4 pb-3">
        <div className="grid grid-cols-4 gap-1 rounded-xl overflow-hidden h-20">
          {[0,1,2,3].map(i => (
            <div key={i} className="bg-gray-50 flex items-center justify-center overflow-hidden">
              {shop.preview_images[i] ? (
                <img src={shop.preview_images[i]} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg">{placeholders[i]}</span>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4 flex items-center justify-between">
        <span className="text-xs text-gray-500 font-medium">{shop.total_products} item{shop.total_products !== 1 ? 's' : ''}</span>
        <Link href={`/shops/${shop.slug}`}
          className="bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors">
          Visit Store
        </Link>
      </div>
    </div>
  )
}

/* ── Hero carousel ───────────────────────────────────────────────────────── */
const SLIDES = [
  {
    headline: 'Shop local Ethiopian products',
    sub: 'Discover unique items from verified sellers across Ethiopia',
    cta: 'Start Shopping',
    href: '/products',
    bg: 'from-primary-700 to-primary-500',
  },
  {
    headline: 'Find authentic traditional clothing',
    sub: 'Directly from artisans and boutiques in your region',
    cta: 'Browse Clothing',
    href: '/products?category_id=1',
    bg: 'from-indigo-700 to-indigo-500',
  },
  {
    headline: 'Become a Gabaa seller',
    sub: 'Register your shop and reach thousands of customers',
    cta: 'Open Your Shop',
    href: '/seller/register',
    bg: 'from-gray-800 to-gray-600',
  },
]

function HeroCarousel() {
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIdx(i => (i + 1) % SLIDES.length), 4500)
    return () => clearInterval(t)
  }, [paused])

  const slide = SLIDES[idx]

  return (
    <div className={`relative bg-gradient-to-r ${slide.bg} text-white rounded-2xl overflow-hidden transition-all duration-500 mb-8`}>
      <div className="px-8 py-12 max-w-xl">
        <h2 className="text-2xl sm:text-3xl font-bold mb-3 leading-tight">{slide.headline}</h2>
        <p className="text-white/80 mb-6 text-sm sm:text-base">{slide.sub}</p>
        <Link href={slide.href}
          className="inline-block bg-white text-gray-900 font-bold px-6 py-2.5 rounded-full text-sm hover:bg-gray-100 transition-colors">
          {slide.cta}
        </Link>
      </div>

      {/* Dots + controls */}
      <div className="absolute bottom-4 left-8 flex items-center gap-3">
        <div className="flex gap-1.5">
          {SLIDES.map((_, i) => (
            <button key={i} onClick={() => setIdx(i)}
              className={`w-2 h-2 rounded-full transition-all ${i === idx ? 'bg-white w-4' : 'bg-white/40'}`} />
          ))}
        </div>
      </div>
      <div className="absolute bottom-4 right-4 flex gap-2">
        <button onClick={() => setIdx(i => (i - 1 + SLIDES.length) % SLIDES.length)}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors text-white text-sm">‹</button>
        <button onClick={() => setIdx(i => (i + 1) % SLIDES.length)}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors text-white text-sm">›</button>
        <button onClick={() => setPaused(p => !p)}
          className="w-8 h-8 bg-white/20 hover:bg-white/30 rounded-full flex items-center justify-center transition-colors text-white text-xs">
          {paused ? '▶' : '⏸'}
        </button>
      </div>
    </div>
  )
}

const CAT_TO_SHOPTYPE: Record<number, string | null> = {
  1:'clothing_fashion',2:'shoes_footwear',3:'electronics',4:'books_education',
  5:'home_living',6:null,8:'jewelry_accessories',10:'sports_fitness',
}

export default function HomePage() {
  const [shops, setShops]           = useState<ShopPreview[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]       = useState(true)
  const [activeCat, setActiveCat]   = useState<number | null>(null)
  const { isLoggedIn, isSeller, isAdmin } = useAuth()
  const router = useRouter()

  useEffect(() => {
    const load = async () => {
      try {
        const [shopRes, catRes] = await Promise.all([
          sellersAPI.allShops().catch(() => ({ data: [] })),
          productsAPI.categories().catch(() => ({ data: [] })),
        ])
        setShops(shopRes.data || [])
        setCategories(catRes.data || [])
      } finally { setLoading(false) }
    }
    load()
  }, [])

  const renderSidebarCTA = () => {
    if (isSeller) return (
      <div className="mt-4 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-4 text-white">
        <p className="text-xs text-primary-200 mb-1">Your Dashboard</p>
        <p className="font-bold text-sm">Welcome back!</p>
        <Link href="/seller/dashboard"
          className="mt-3 block text-center bg-white text-primary-600 font-semibold text-xs py-2 rounded-lg hover:bg-primary-50 transition-colors">
          Go to Dashboard
        </Link>
      </div>
    )
    if (isAdmin) return (
      <div className="mt-4 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-4 text-white">
        <p className="text-xs text-gray-400 mb-1">Admin Panel</p>
        <p className="font-bold text-sm">Manage Platform</p>
        <Link href="/admin"
          className="mt-3 block text-center bg-primary-500 text-white font-semibold text-xs py-2 rounded-lg hover:bg-primary-600 transition-colors">
          Open Admin Panel
        </Link>
      </div>
    )
    if (isLoggedIn) return (
      <div className="mt-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white">
        <p className="text-xl mb-1">🛍️</p>
        <p className="font-bold text-sm">Start Shopping</p>
        <p className="text-xs text-blue-100 mt-1 leading-snug">Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu</p>
        <Link href="/products"
          className="mt-3 block text-center bg-white text-blue-600 font-semibold text-xs py-2 rounded-lg hover:bg-blue-50 transition-colors">
          Browse Products
        </Link>
      </div>
    )
    return (
      <>
        <div className="mt-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white">
          <p className="text-xl mb-1">🛍️</p>
          <p className="font-bold text-sm">Start Shopping</p>
          <p className="text-xs text-blue-100 mt-1 leading-snug">Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu</p>
          <Link href="/register"
            className="mt-3 block text-center bg-white text-blue-600 font-semibold text-xs py-2 rounded-lg hover:bg-blue-50 transition-colors">
            Create Account
          </Link>
        </div>
        <div className="mt-3 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-4 text-white">
          <p className="text-xl mb-1">🏪</p>
          <p className="font-bold text-sm">Become a Seller</p>
          <p className="text-xs text-primary-100 mt-1 leading-snug">Dukkaana kee galmeessi, maamiltoota hedduutti gurguri</p>
          <Link href="/seller/register"
            className="mt-3 block text-center bg-white text-primary-600 font-semibold text-xs py-2 rounded-lg hover:bg-primary-50 transition-colors">
            Get Started
          </Link>
        </div>
      </>
    )
  }

  const filteredShops = activeCat
    ? shops.filter(s => {
        const target = CAT_TO_SHOPTYPE[activeCat]
        return target ? s.shop_type === target : true
      })
    : shops

  const featuredShops = filteredShops.filter(s => s.avg_rating >= 4 || s.total_products >= 3)

  return (
    <div className="bg-gray-50 min-h-screen">
      {/* Mobile category pills */}
      {categories.length > 0 && (
        <div className="lg:hidden bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-hide">
            <button onClick={() => setActiveCat(null)}
              className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border
                ${activeCat === null ? 'bg-primary-500 text-white border-primary-500' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
              🛍️ All
            </button>
            {categories.map(cat => (
              <button key={cat.id} onClick={() => setActiveCat(activeCat === cat.id ? null : cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-colors border
                  ${activeCat === cat.id ? 'bg-primary-500 text-white border-primary-500' : 'bg-gray-50 text-gray-600 border-gray-200'}`}>
                {CAT_ICON[cat.id] || DEFAULT_ICON} {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Top brand bar */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white">
        <div className="max-w-7xl mx-auto px-4 py-5">
          <h1 className="text-lg sm:text-xl font-bold">Gabaa — Gedo Online Marketplace</h1>
          <p className="text-primary-100 text-sm mt-0.5">Kuusaa gabaa keessaa bitadhu · Shop from local Ethiopian sellers</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 flex gap-6">
        {/* Sidebar */}
        <aside className="hidden lg:flex flex-col w-52 flex-shrink-0">
          <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <h2 className="font-bold text-gray-800 text-sm">Categories</h2>
            </div>
            <nav className="py-1">
              <button onClick={() => setActiveCat(null)}
                className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors
                  ${activeCat === null ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                <span className="text-base">🛍️</span> All
              </button>
              {categories.map(cat => (
                <button key={cat.id} onClick={() => setActiveCat(activeCat === cat.id ? null : cat.id)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors
                    ${activeCat === cat.id ? 'bg-primary-50 text-primary-600 font-semibold' : 'text-gray-600 hover:bg-gray-50'}`}>
                  <span className="text-base">{CAT_ICON[cat.id] || DEFAULT_ICON}</span>
                  {cat.name}
                </button>
              ))}
            </nav>
          </div>
          {renderSidebarCTA()}
        </aside>

        {/* Main */}
        <main className="flex-1 min-w-0">
          <HeroCarousel />

          {loading ? <LoadingSpinner /> : filteredShops.length === 0 ? (
            <div className="text-center py-24">
              <div className="text-6xl mb-4">🏪</div>
              <h3 className="text-lg font-bold text-gray-700">No shops yet</h3>
              <p className="text-gray-400 text-sm mt-1">
                {activeCat ? 'No shops in this category yet' : 'Sellers are setting up their shops'}
              </p>
              {activeCat && (
                <button onClick={() => setActiveCat(null)} className="mt-4 text-primary-500 text-sm font-medium hover:underline">
                  View all shops →
                </button>
              )}
            </div>
          ) : (
            <>
              {featuredShops.length > 0 && (
                <section className="mb-8">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <span className="text-xs text-primary-500 font-semibold uppercase tracking-wide">✦ Featured</span>
                      <h2 className="text-lg font-bold text-gray-800">Top Stores</h2>
                    </div>
                    <Link href="/products" className="text-sm text-primary-500 hover:text-primary-600 font-medium">View All →</Link>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                    {featuredShops.slice(0, 3).map(shop => <ShopCard key={shop.id} shop={shop} />)}
                  </div>
                </section>
              )}

              {/* Today's Deals banner */}
              <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-2xl p-6 mb-8 flex items-center justify-between">
                <div>
                  <h3 className="text-white font-bold text-lg">There's a deal for you, too</h3>
                  <p className="text-orange-100 text-sm mt-1">Don't miss a chance to save on items you've been looking for.</p>
                </div>
                <Link href="/products"
                  className="bg-white text-gray-900 font-bold px-5 py-2.5 rounded-full text-sm hover:bg-gray-100 transition-colors flex-shrink-0">
                  Explore now
                </Link>
              </div>

              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-800">
                    {activeCat
                      ? `${CAT_ICON[activeCat] || DEFAULT_ICON} ${categories.find(c => c.id === activeCat)?.name || ''} Stores`
                      : 'All Stores'}
                    <span className="ml-2 text-sm font-normal text-gray-400">({filteredShops.length})</span>
                  </h2>
                  <Link href="/products" className="text-sm text-primary-500 hover:text-primary-600 font-medium">Browse Products →</Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredShops.map(shop => <ShopCard key={shop.id} shop={shop} />)}
                </div>
              </section>

              {/* Shopping made easy banner */}
              <div className="mt-8 bg-gray-100 rounded-2xl p-6 flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-gray-800 text-base">Shopping made easy</h3>
                  <p className="text-gray-500 text-sm mt-1">Enjoy reliability, secure deliveries and hassle-free returns.</p>
                </div>
                <Link href="/register"
                  className="bg-gray-900 text-white font-bold px-5 py-2.5 rounded-full text-sm hover:bg-gray-800 transition-colors flex-shrink-0">
                  Start now
                </Link>
              </div>

              {!isSeller && !isAdmin && (
                <div className="lg:hidden mt-8 grid grid-cols-2 gap-3">
                  <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-4 text-white">
                    <p className="text-xl mb-1">🛍️</p>
                    <h3 className="font-bold text-sm">Start Shopping</h3>
                    <p className="text-blue-100 text-xs mt-1 mb-3 leading-snug">Herrega bilisaa uumi, dukkaana naannoo irraa bitadhu</p>
                    <Link href={isLoggedIn ? '/products' : '/register'}
                      className="inline-block bg-white text-blue-600 font-bold px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-colors text-xs">
                      {isLoggedIn ? 'Browse →' : 'Sign Up →'}
                    </Link>
                  </div>
                  <div className="bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl p-4 text-white">
                    <p className="text-xl mb-1">🏪</p>
                    <h3 className="font-bold text-sm">Sell on Gabaa</h3>
                    <p className="text-primary-100 text-xs mt-1 mb-3 leading-snug">Dukkaana kee galmeessi, maamiltoota hedduutti gurguri</p>
                    <Link href="/seller/register"
                      className="inline-block bg-white text-primary-600 font-bold px-3 py-1.5 rounded-lg hover:bg-primary-50 transition-colors text-xs">
                      Get Started →
                    </Link>
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  )
}
