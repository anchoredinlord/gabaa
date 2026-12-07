import { Routes, Route, Navigate, Link } from 'react-router-dom'
import { useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import ScrollToTop from './components/ScrollToTop'

// Pages
import HomePage              from './pages/HomePage'
import ProductsPage          from './pages/ProductsPage'
import ProductDetailPage     from './pages/ProductDetailPage'
import CartPage              from './pages/CartPage'
import CheckoutPage          from './pages/CheckoutPage'
import OrderConfirmationPage from './pages/OrderConfirmationPage'
import OrdersPage            from './pages/OrdersPage'
import LoginPage             from './pages/LoginPage'
import RegisterPage          from './pages/RegisterPage'
import ProfilePage           from './pages/ProfilePage'
import ShopPage              from './pages/ShopPage'
import SellerRegisterPage    from './pages/SellerRegisterPage'
import SellerDashboardPage   from './pages/SellerDashboardPage'
import AddProductPage        from './pages/AddProductPage'
import AdminDashboardPage    from './pages/AdminDashboardPage'
import AboutPage             from './pages/AboutPage'
import HowItWorksPage        from './pages/HowItWorksPage'

// Route guards
function RequireAuth({ children }) {
  const { isLoggedIn, loading } = useAuth()
  if (loading) return null
  return isLoggedIn ? children : <Navigate to="/login" replace />
}

function RequireSeller({ children }) {
  const { isLoggedIn, isSeller, isAdmin, loading } = useAuth()
  if (loading) return null
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!isSeller && !isAdmin) return <Navigate to="/" replace />
  return children
}

function RequireAdmin({ children }) {
  const { isLoggedIn, isAdmin, loading } = useAuth()
  if (loading) return null
  if (!isLoggedIn) return <Navigate to="/login" replace />
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public */}
          <Route path="/"                   element={<HomePage />} />
          <Route path="/products"           element={<ProductsPage />} />
          <Route path="/products/:id"       element={<ProductDetailPage />} />
          <Route path="/shops/:slug"        element={<ShopPage />} />
          <Route path="/login"             element={<LoginPage />} />
          <Route path="/register"          element={<RegisterPage />} />
          <Route path="/seller/register"   element={<SellerRegisterPage />} />
          <Route path="/about"             element={<AboutPage />} />
          <Route path="/how-it-works"      element={<HowItWorksPage />} />

          {/* Requires login */}
          <Route path="/cart"     element={<RequireAuth><CartPage /></RequireAuth>} />
          <Route path="/checkout" element={<RequireAuth><CheckoutPage /></RequireAuth>} />
          <Route path="/orders"   element={<RequireAuth><OrdersPage /></RequireAuth>} />
          <Route path="/orders/:reference"
            element={<RequireAuth><OrderConfirmationPage /></RequireAuth>} />
          <Route path="/profile"
            element={<RequireAuth><ProfilePage /></RequireAuth>} />

          {/* Seller only */}
          <Route path="/seller/dashboard"
            element={<RequireSeller><SellerDashboardPage /></RequireSeller>} />
          <Route path="/seller/products/new"
            element={<RequireSeller><AddProductPage /></RequireSeller>} />
          <Route path="/seller/products/:id/edit"
            element={<RequireSeller><AddProductPage /></RequireSeller>} />

          {/* Admin only */}
          <Route path="/admin"
            element={<RequireAdmin><AdminDashboardPage /></RequireAdmin>} />

          {/* 404 */}
          <Route path="*" element={
            <div className="text-center py-20">
              <p className="text-5xl mb-4">🤔</p>
              <p className="text-gray-500">Page not found</p>
            </div>
          } />
        </Routes>
      </main>

      <footer className="mt-16">

        {/* ── Back to top bar ── */}
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="w-full bg-gray-700 hover:bg-gray-600 text-white text-sm
                     font-medium py-3 text-center transition-colors">
          Back to top ↑
        </button>

        {/* ── Main footer body ── */}
        <div className="bg-gray-800 text-gray-300">
          <div className="max-w-7xl mx-auto px-4 py-10
                          grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-8">

            {/* Column 1 — Get to Know Us */}
            <div>
              <h3 className="text-white font-bold text-sm mb-4">Get to Know Us</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/about"          className="hover:text-white hover:underline transition-colors">About Gabaa</Link></li>
                <li><Link to="/how-it-works"   className="hover:text-white hover:underline transition-colors">How It Works</Link></li>
                <li><Link to="/seller/register" className="hover:text-white hover:underline transition-colors">Sell on Gabaa</Link></li>
                <li><a href="mailto:support@gabaa.et" className="hover:text-white hover:underline transition-colors">Contact Us</a></li>
              </ul>
            </div>

            {/* Column 2 — Shop with Us */}
            <div>
              <h3 className="text-white font-bold text-sm mb-4">Shop with Us</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/products"                className="hover:text-white hover:underline transition-colors">All Products</Link></li>
                <li><Link to="/products?category_id=1"  className="hover:text-white hover:underline transition-colors">Traditional Clothing</Link></li>
                <li><Link to="/products?category_id=11" className="hover:text-white hover:underline transition-colors">Men's Fashion</Link></li>
                <li><Link to="/products?category_id=12" className="hover:text-white hover:underline transition-colors">Baby's Fashion</Link></li>
                <li><Link to="/products?category_id=3"  className="hover:text-white hover:underline transition-colors">Electronics</Link></li>
                <li><Link to="/products?category_id=2"  className="hover:text-white hover:underline transition-colors">Shoes</Link></li>
                <li><Link to="/products?category_id=8"  className="hover:text-white hover:underline transition-colors">Jewellery</Link></li>
                <li><Link to="/products?category_id=10" className="hover:text-white hover:underline transition-colors">Sports & Fitness</Link></li>
              </ul>
            </div>

            {/* Column 3 — Your Account */}
            <div>
              <h3 className="text-white font-bold text-sm mb-4">Your Account</h3>
              <ul className="space-y-2.5 text-sm">
                <li><Link to="/register" className="hover:text-white hover:underline transition-colors">Create Account</Link></li>
                <li><Link to="/login"    className="hover:text-white hover:underline transition-colors">Sign In</Link></li>
                <li><Link to="/orders"   className="hover:text-white hover:underline transition-colors">My Orders</Link></li>
                <li><Link to="/cart"     className="hover:text-white hover:underline transition-colors">My Cart</Link></li>
                <li><Link to="/profile"  className="hover:text-white hover:underline transition-colors">My Profile</Link></li>
              </ul>
            </div>

            {/* Column 4 — Sell & Delivery */}
            <div>
              <h3 className="text-white font-bold text-sm mb-4">Sell on Gabaa</h3>
              <ul className="space-y-2.5 text-sm mb-5">
                <li><Link to="/seller/register"  className="hover:text-white hover:underline transition-colors">Register Your Shop</Link></li>
                <li><Link to="/seller/dashboard" className="hover:text-white hover:underline transition-colors">Seller Dashboard</Link></li>
                <li><Link to="/how-it-works"     className="hover:text-white hover:underline transition-colors">How It Works</Link></li>
              </ul>

              {/* Delivery info */}
              <div className="bg-gray-700 rounded-xl p-3 text-xs text-gray-300 leading-relaxed">
                <p className="text-white font-semibold mb-1">📦 Delivery Info</p>
                <p>Orders are fulfilled by individual sellers. Contact your seller after checkout for pickup or delivery arrangements.</p>
              </div>
            </div>
          </div>

          {/* ── Simple copyright strip ── */}
          <div className="border-t border-gray-700 bg-black py-5">
            <div className="text-center text-xs text-gray-400 tracking-wide leading-relaxed">
              <p>© 2026 <span className="text-primary-400 font-semibold">Gabaa</span> — Ethiopian Online Marketplace.</p>
              <p>All rights reserved.</p>
            </div>
          </div>
        </div>

      </footer>
    </div>
  )
}