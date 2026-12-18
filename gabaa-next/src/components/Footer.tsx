'use client'

import Link from 'next/link'

export default function Footer() {
  return (
    <footer className="mt-16">
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="w-full bg-gray-700 hover:bg-gray-600 text-white text-sm font-medium py-3 text-center transition-colors">
        Back to top ↑
      </button>

      <div className="bg-gray-800 text-gray-300">
        <div className="max-w-7xl mx-auto px-4 py-10 grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">

          <div>
            <h3 className="text-white font-bold text-sm mb-4">Get to Know Us</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/about"           className="hover:text-white hover:underline transition-colors">About Gabaa</Link></li>
              <li><Link href="/how-it-works"    className="hover:text-white hover:underline transition-colors">How It Works</Link></li>
              <li><Link href="/seller/register" className="hover:text-white hover:underline transition-colors">Sell on Gabaa</Link></li>
              <li><a href="mailto:support@gabaa.et" className="hover:text-white hover:underline transition-colors">Contact Us</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-sm mb-4">Shop with Us</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/products"          className="hover:text-white hover:underline transition-colors">All Products</Link></li>
              <li><Link href="/products?category_id=3" className="hover:text-white hover:underline transition-colors">Electronics</Link></li>
              <li><Link href="/products?category_id=1" className="hover:text-white hover:underline transition-colors">Traditional Clothing</Link></li>
              <li><Link href="/products?category_id=2" className="hover:text-white hover:underline transition-colors">Shoes</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-sm mb-4">Your Account</h3>
            <ul className="space-y-2.5 text-sm">
              <li><Link href="/register" className="hover:text-white hover:underline transition-colors">Create Account</Link></li>
              <li><Link href="/login"    className="hover:text-white hover:underline transition-colors">Sign In</Link></li>
              <li><Link href="/orders"   className="hover:text-white hover:underline transition-colors">My Orders</Link></li>
              <li><Link href="/profile"  className="hover:text-white hover:underline transition-colors">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-white font-bold text-sm mb-4">About Gabaa</h3>
            <div className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 bg-primary-500 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">G</span>
              </div>
              <div>
                <p className="text-white font-bold text-sm leading-none">Gabaa</p>
                <p className="text-gray-400 text-xs">Gedo Online Marketplace</p>
              </div>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Connecting Ethiopian buyers with verified local sellers since 2024.
            </p>
          </div>
        </div>

        <div className="border-t border-gray-700">
          <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-gray-500">
              © {new Date().getFullYear()} Gabaa. All rights reserved.
            </p>
            <p className="text-xs text-gray-500">
              🇪🇹 Made in Ethiopia · Gedo Region
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
