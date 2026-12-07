import { Link } from 'react-router-dom'

export default function HowItWorksPage() {
  return (
    <div className="bg-gray-50 min-h-screen">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-r from-gray-800 to-gray-900 text-white">
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">How Gabaa Works</h1>
          <p className="text-gray-300 text-lg max-w-xl mx-auto">
            Simple steps to buy or sell on Gabaa — Ethiopia's local online marketplace.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">

        {/* ── For Buyers ── */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🛍️</span>
            <h2 className="text-2xl font-bold text-gray-800">For Buyers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { step: '1', icon: '👤', title: 'Create a Free Account',
                desc: 'Register with your name and email. It takes less than a minute and is completely free.' },
              { step: '2', icon: '🔍', title: 'Browse & Search',
                desc: 'Search for products by name or filter by category — clothing, electronics, shoes, and more.' },
              { step: '3', icon: '🛒', title: 'Add to Cart & Checkout',
                desc: 'Add items to your cart, review your order, and place it with one click.' },
              { step: '4', icon: '📦', title: 'Receive Your Order',
                desc: 'The seller confirms your order and arranges delivery or pickup. You can track the status from My Orders.' },
            ].map(card => (
              <div key={card.step}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4">
                <div className="w-9 h-9 rounded-full bg-primary-500 text-white font-bold
                                flex items-center justify-center text-sm flex-shrink-0">
                  {card.step}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{card.icon}</span>
                    <h3 className="font-bold text-gray-800 text-sm">{card.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link to="/register"
              className="inline-block bg-primary-500 hover:bg-primary-600 text-white
                         font-bold px-8 py-3 rounded-xl transition-colors">
              Create Free Account →
            </Link>
          </div>
        </section>

        {/* ── Divider ── */}
        <div className="border-t border-gray-200" />

        {/* ── For Sellers ── */}
        <section>
          <div className="flex items-center gap-3 mb-6">
            <span className="text-3xl">🏪</span>
            <h2 className="text-2xl font-bold text-gray-800">For Sellers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {[
              { step: '1', icon: '📝', title: 'Register Your Shop',
                desc: 'Fill in your shop name, location, and type of products you sell. Registration is free.' },
              { step: '2', icon: '⏳', title: 'Wait for Approval',
                desc: 'Our team reviews your application to ensure quality. This usually takes 24–48 hours.' },
              { step: '3', icon: '📸', title: 'Add Your Products',
                desc: 'Upload product photos, set prices, and write descriptions. You can add up to 5 photos per product.' },
              { step: '4', icon: '💰', title: 'Receive & Fulfill Orders',
                desc: 'When a customer orders, you get notified on your dashboard. Confirm, prepare, and deliver.' },
            ].map(card => (
              <div key={card.step}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex gap-4">
                <div className="w-9 h-9 rounded-full bg-gray-800 text-white font-bold
                                flex items-center justify-center text-sm flex-shrink-0">
                  {card.step}
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xl">{card.icon}</span>
                    <h3 className="font-bold text-gray-800 text-sm">{card.title}</h3>
                  </div>
                  <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Link to="/seller/register"
              className="inline-block bg-gray-800 hover:bg-gray-900 text-white
                         font-bold px-8 py-3 rounded-xl transition-colors">
              Register Your Shop →
            </Link>
          </div>
        </section>

        {/* ── Delivery ── */}
        <section className="bg-primary-50 border border-primary-100 rounded-2xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-3">📦 About Delivery</h2>
          <p className="text-gray-600 leading-relaxed mb-3">
            Gabaa is a marketplace — each order is fulfilled directly by the seller.
            After you place an order, the seller will contact you or update the order
            status to arrange delivery or pickup.
          </p>
          <p className="text-gray-600 leading-relaxed">
            You can always check your order status from the <strong>My Orders</strong> page.
            If you have questions about a specific order, reach out to the seller directly.
          </p>
        </section>

      </div>
    </div>
  )
}
