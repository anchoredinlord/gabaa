'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { productsAPI, sellersAPI } from '@/utils/api'
import { useAuth } from '@/context/AuthContext'
import LoadingSpinner from '@/components/LoadingSpinner'
import type { Category, ShopPreview } from '@/types'

/* ── Category icons & colors ─────────────────────────────────────────────── */
const CAT_ICON: Record<number, string> = {
  1:'👗', 2:'👟', 3:'📱', 4:'📚', 5:'🏠', 6:'💼', 8:'💍', 10:'⚽', 11:'👔', 12:'🍼',
}
const CAT_COLOR: Record<number, string> = {
  1:'#f03e33', 2:'#2563eb', 3:'#7c3aed', 4:'#d97706',
  5:'#16a34a', 6:'#b45309', 8:'#db2777', 10:'#0891b2', 11:'#4f46e5', 12:'#ec4899',
}
const DEFAULT_ICON  = '🛍️'
const DEFAULT_COLOR = '#f03e33'

/* ── Hero slides ─────────────────────────────────────────────────────────── */
const SLIDES = [
  {
    // ── Slide 1: Combined "Start Shopping + Sell on Gabaa" ──
    // Split: left panel = shop, right panel = sell — both on ONE full-screen photo
    photo: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1600&q=80',
    accent: '#f03e33',
    badge: 'Gabaa Marketplace',
    headline: ['Everything you need,', 'all in one place'],
    sub: 'Shop unique Ethiopian products from local sellers — or open your own shop and start earning today.',
    split: true,   // ← triggers the split two-panel CTA layout
    leftCTA:  { label: '🛍️ Start Shopping', href: '/products',        color: '#f03e33' },
    rightCTA: { label: '🏪 Sell on Gabaa',  href: '/seller/register', color: '#16a34a' },
    buttons: [
      { label: '🛍️ Start Shopping', href: '/products',        style: 'solid'   },
      { label: '🏪 Sell on Gabaa',  href: '/seller/register', style: 'outline' },
    ],
  },
  {
    photo: 'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?w=1600&q=80',
    accent: '#16a34a',
    badge: 'Shop Local Ethiopia',
    headline: ['Ethiopian products', 'at your fingertips'],
    sub: 'From traditional clothing to electronics — buy directly from verified local sellers across Ethiopia.',
    buttons: [
      { label: 'Browse All Products', href: '/products',   style: 'outline' },
      { label: 'Create Account',      href: '/register',   style: 'solid'   },
    ],
  },
  {
    photo: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1600&q=80',
    accent: '#d97706',
    badge: 'Traditional & Handcrafted',
    headline: ['Authentic clothing', 'from artisans'],
    sub: 'Find habesha kemis, gabi, and handcrafted items directly from local artisans and boutiques.',
    buttons: [
      { label: 'Browse Clothing', href: '/products?category_id=1', style: 'outline' },
      { label: 'View Shops',      href: '/products',               style: 'solid'   },
    ],
  },
  {
    photo: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?w=1600&q=80',
    accent: '#7c3aed',
    badge: 'Electronics & Gadgets',
    headline: ['Latest phones,', 'laptops & accessories'],
    sub: 'The best electronics from verified shops across Ethiopia. Free to browse, easy to order.',
    buttons: [
      { label: 'Browse Electronics', href: '/products?category_id=3', style: 'outline' },
      { label: 'Find a Shop',        href: '/products',               style: 'solid'   },
    ],
  },
  {
    photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=1600&q=80',
    accent: '#2563eb',
    badge: 'Open Your Shop Free',
    headline: ['Become a', 'Gabaa seller today'],
    sub: 'Register your shop for free and reach thousands of customers across Ethiopia in less than 48 hours.',
    buttons: [
      { label: 'Register Your Shop', href: '/seller/register', style: 'solid'   },
      { label: 'How It Works',       href: '/how-it-works',    style: 'outline' },
    ],
  },
]

/* ══════════════════════════════════════════════════════════════════════════
   HERO CAROUSEL
   - Full-screen background photo
   - Slide 1: split two-panel "Start Shopping | Sell on Gabaa" at BOTTOM
   - Other slides: headline + buttons overlay left side
   - Category bar at the very bottom
══════════════════════════════════════════════════════════════════════════ */
function HeroCarousel({ categories }: { categories: Category[] }) {
  const [idx, setIdx]       = useState(0)
  const [paused, setPaused] = useState(false)

  const goTo = useCallback((next: number) => { setIdx(next) }, [])

  useEffect(() => {
    if (paused) return
    const t = setInterval(() => setIdx(i => (i + 1) % SLIDES.length), 5500)
    return () => clearInterval(t)
  }, [paused])

  const slide = SLIDES[idx] as typeof SLIDES[0]

  return (
    <div className="relative w-full overflow-hidden" style={{ minHeight: 'min(88vh, 660px)' }}>

      {/* ── Background photos (crossfade) ── */}
      {SLIDES.map((s, i) => (
        <div key={i} className="absolute inset-0 transition-opacity duration-1000 ease-in-out"
          style={{ opacity: i === idx ? 1 : 0, zIndex: i === idx ? 1 : 0 }}>
          <img src={s.photo} alt="" className="w-full h-full object-cover object-center"
            loading={i === 0 ? 'eager' : 'lazy'} />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-48 bg-gradient-to-t from-black/70 to-transparent" />
        </div>
      ))}

      {/* ── Text content (non-split slides) ── */}
      {!slide.split && (
        <div className="absolute z-10 flex flex-col justify-center px-6 sm:px-12 lg:px-20"
          style={{ top: 0, bottom: '88px', left: 0, right: 0 }}>
          <div key={idx} style={{ animation: 'fadeUp 0.65s ease forwards' }}>
            <span className="inline-block text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest"
              style={{ backgroundColor: slide.accent + 'cc' }}>
              {slide.badge}
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-4 drop-shadow-lg">
              <span style={{ color: slide.accent }}>{slide.headline[0]}</span>
              <br />
              <span className="text-white">{slide.headline[1]}</span>
            </h1>
            <p className="text-white/80 text-sm sm:text-base max-w-lg mb-8 leading-relaxed">{slide.sub}</p>
            <div className="flex flex-wrap gap-3">
              {slide.buttons.map(btn => (
                <Link key={btn.label} href={btn.href}
                  className={`px-6 py-2.5 rounded-full font-semibold text-sm transition-all duration-200 border-2
                    ${btn.style === 'outline'
                      ? 'border-white text-white hover:bg-white hover:text-gray-900'
                      : 'text-white hover:brightness-110 border-transparent shadow-lg'}`}
                  style={btn.style === 'solid' ? { backgroundColor: slide.accent, borderColor: slide.accent } : {}}>
                  {btn.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ── SPLIT SLIDE — "Start Shopping | Sell on Gabaa" at the bottom ── */}
      {slide.split && (
        <>
          {/* Top headline still appears above the split */}
          <div className="absolute z-10 flex flex-col justify-start px-6 sm:px-12 lg:px-20 pt-10 sm:pt-16"
            style={{ top: 0, left: 0, right: 0 }}>
            <div key={idx} style={{ animation: 'fadeUp 0.65s ease forwards' }}>
              <span className="inline-block text-white text-xs font-bold px-3 py-1 rounded-full mb-4 uppercase tracking-widest"
                style={{ backgroundColor: slide.accent + 'cc' }}>
                {slide.badge}
              </span>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight mb-3 drop-shadow-lg">
                <span style={{ color: slide.accent }}>{slide.headline[0]}</span>
                <br />
                <span className="text-white">{slide.headline[1]}</span>
              </h1>
              <p className="text-white/80 text-sm sm:text-base max-w-lg leading-relaxed">{slide.sub}</p>
            </div>
          </div>

          {/* Two-panel CTA block — sits just above the category bar */}
          <div className="absolute z-10 left-0 right-0 px-4 sm:px-8"
            style={{ bottom: '88px' }}>
            <div className="grid grid-cols-2 gap-3 max-w-2xl">
              {/* Left panel — Shop */}
              <Link href={slide.leftCTA!.href}
                className="group relative overflow-hidden rounded-2xl"
                style={{ minHeight: '110px' }}>
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800&q=80"
                  alt="Shop"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
                <div className="relative p-4 flex flex-col justify-end h-full">
                  <span className="text-2xl mb-1">🛍️</span>
                  <p className="text-white font-bold text-sm sm:text-base leading-tight">Start Shopping</p>
                  <p className="text-white/70 text-xs mt-0.5 hidden sm:block">Browse local products</p>
                  <span
                    className="mt-2 inline-flex items-center gap-1 text-white text-xs font-semibold px-3 py-1 rounded-full self-start"
                    style={{ backgroundColor: slide.leftCTA!.color }}>
                    Shop Now →
                  </span>
                </div>
              </Link>

              {/* Right panel — Sell */}
              <Link href={slide.rightCTA!.href}
                className="group relative overflow-hidden rounded-2xl"
                style={{ minHeight: '110px' }}>
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80"
                  alt="Sell"
                  className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/10" />
                <div className="relative p-4 flex flex-col justify-end h-full">
                  <span className="text-2xl mb-1">🏪</span>
                  <p className="text-white font-bold text-sm sm:text-base leading-tight">Sell on Gabaa</p>
                  <p className="text-white/70 text-xs mt-0.5 hidden sm:block">Open your free shop</p>
                  <span
                    className="mt-2 inline-flex items-center gap-1 text-white text-xs font-semibold px-3 py-1 rounded-full self-start"
                    style={{ backgroundColor: slide.rightCTA!.color }}>
                    Get Started →
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </>
      )}

      {/* ── Dot indicators ── */}
      <div className="absolute z-20 flex gap-2"
        style={{ bottom: '96px', left: '50%', transform: 'translateX(-50%)' }}>
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => goTo(i)}
            className={`rounded-full transition-all duration-300 ${
              i === idx ? 'w-6 h-2.5 bg-white' : 'w-2.5 h-2.5 bg-white/40 hover:bg-white/70'
            }`} aria-label={`Slide ${i + 1}`} />
        ))}
      </div>

      {/* ── Prev / Next / Pause ── */}
      <div className="absolute z-20 flex gap-2" style={{ bottom: '90px', right: '1.5rem' }}>
        <button onClick={() => goTo((idx - 1 + SLIDES.length) % SLIDES.length)}
          className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-sm flex items-center justify-center text-white transition-colors text-lg">‹</button>
        <button onClick={() => goTo((idx + 1) % SLIDES.length)}
          className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-sm flex items-center justify-center text-white transition-colors text-lg">›</button>
        <button onClick={() => setPaused(p => !p)}
          className="w-9 h-9 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-sm flex items-center justify-center text-white transition-colors text-xs">
          {paused ? '▶' : '⏸'}
        </button>
      </div>

      {/* ══ CATEGORY BAR at very bottom of hero ══ */}
      <div className="absolute bottom-0 left-0 right-0 z-10">
        <div className="bg-black/55 backdrop-blur-sm border-t border-white/10 overflow-x-auto scrollbar-hide">
          <div className="flex px-4 py-0 min-w-max mx-auto justify-center">
            <Link href="/products"
              className="flex flex-col items-center gap-1 px-4 py-3 text-white hover:bg-white/10 transition-colors flex-shrink-0 group">
              <span className="text-2xl group-hover:scale-110 transition-transform">🛍️</span>
              <span className="text-xs font-medium text-white/80 whitespace-nowrap">All</span>
            </Link>
            {categories.map(cat => (
              <Link key={cat.id} href={`/products?category_id=${cat.id}`}
                className="flex flex-col items-center gap-1 px-4 py-3 hover:bg-white/10 transition-colors flex-shrink-0 group">
                <span className="text-2xl group-hover:scale-110 transition-transform">
                  {CAT_ICON[cat.id] || DEFAULT_ICON}
                </span>
                <span className="text-xs font-medium text-white/80 whitespace-nowrap">{cat.name}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ── Stars ───────────────────────────────────────────────────────────────── */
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

/* ── Shop card ───────────────────────────────────────────────────────────── */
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
              {shop.preview_images[i]
                ? <img src={shop.preview_images[i]} alt="" className="w-full h-full object-cover" />
                : <span className="text-lg">{placeholders[i]}</span>}
            </div>
          ))}
        </div>
      </div>

      <div className="px-4 pb-4 flex items-center justify-between">
        <span className="text-xs text-gray-500 font-medium">
          {shop.total_products} item{shop.total_products !== 1 ? 's' : ''}
        </span>
        <Link href={`/shops/${shop.slug}`}
          className="bg-primary-500 hover:bg-primary-600 text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors">
          Visit Store
        </Link>
      </div>
    </div>
  )
}

/* ── Category mapping for shop filter ───────────────────────────────────── */
const CAT_TO_SHOPTYPE: Record<number, string | null> = {
  1:'clothing_fashion', 2:'shoes_footwear', 3:'electronics', 4:'books_education',
  5:'home_living', 6:null, 8:'jewelry_accessories', 10:'sports_fitness',
}

/* ══════════════════════════════════════════════════════════════════════════
   MAIN PAGE
══════════════════════════════════════════════════════════════════════════ */
export default function HomePage() {
  const [shops, setShops]           = useState<ShopPreview[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading]       = useState(true)
  const [activeCat, setActiveCat]   = useState<number | null>(null)
  const { isLoggedIn, isSeller, isAdmin } = useAuth()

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

      {/* ══ FULL-SCREEN HERO CAROUSEL with category bar at bottom ══ */}
      {/* NOTE: The category bar lives INSIDE HeroCarousel only. No separate mobile bar. */}
      <HeroCarousel categories={categories} />



      {/* ══ BODY: sidebar + shops ══ */}
      <div className="max-w-7xl mx-auto px-4 py-8 flex gap-6">

        {/* Desktop sidebar */}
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

        {/* Main content */}
        <main className="flex-1 min-w-0">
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
              {/* Featured shops */}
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

              {/* Deal banner */}
              <div className="relative overflow-hidden rounded-2xl mb-8">
                <img
                  src="https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?w=1200&q=80"
                  alt="Deals"
                  className="w-full h-44 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-orange-700/85 via-red-700/60 to-transparent flex items-center justify-between px-6 sm:px-10">
                  <div>
                    <p className="text-orange-200 text-xs font-bold uppercase tracking-widest mb-1">Today&apos;s Deals</p>
                    <h3 className="text-white font-extrabold text-xl sm:text-2xl mb-1">There&apos;s a deal for you, too</h3>
                    <p className="text-orange-100 text-sm">Don&apos;t miss a chance to save on items you&apos;ve been looking for.</p>
                  </div>
                  <Link href="/products"
                    className="bg-white text-gray-900 font-bold px-5 py-2.5 rounded-full text-sm hover:bg-orange-50 transition-colors flex-shrink-0 shadow-lg">
                    Explore now
                  </Link>
                </div>
              </div>

              {/* All shops */}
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
              <div className="relative overflow-hidden rounded-2xl mt-8">
                <img
                  src="https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1200&q=80"
                  alt="Shopping"
                  className="w-full h-44 object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/40 to-transparent flex items-center justify-between px-6 sm:px-10">
                  <div>
                    <p className="text-white/60 text-xs font-bold uppercase tracking-widest mb-1">Why Gabaa</p>
                    <h3 className="text-white font-extrabold text-xl sm:text-2xl mb-1">Shopping made easy</h3>
                    <p className="text-white/70 text-sm mt-1">Reliability, secure deliveries and hassle-free returns.</p>
                  </div>
                  <Link href="/register"
                    className="bg-white text-gray-900 font-bold px-5 py-2.5 rounded-full text-sm hover:bg-gray-100 transition-colors flex-shrink-0 shadow-lg">
                    Start now
                  </Link>
                </div>
              </div>

              {/* Sell on Gabaa banner */}
              <div className="relative overflow-hidden rounded-2xl mt-4">
                <img
                  src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=1200&q=80"
                  alt="Sell on Gabaa"
                  className="w-full h-44 object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-700/85 via-primary-600/50 to-transparent flex items-center justify-between px-6 sm:px-10">
                  <div>
                    <p className="text-primary-200 text-xs font-bold uppercase tracking-widest mb-1">For Sellers</p>
                    <h3 className="text-white font-extrabold text-xl sm:text-2xl mb-1">Open your free shop today</h3>
                    <p className="text-primary-100 text-sm">Register, get approved in 48 hrs, and start selling to thousands.</p>
                  </div>
                  <Link href="/seller/register"
                    className="bg-white text-primary-600 font-bold px-5 py-2.5 rounded-full text-sm hover:bg-primary-50 transition-colors flex-shrink-0 shadow-lg">
                    Get Started
                  </Link>
                </div>
              </div>

              {/* Mobile CTAs */}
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
