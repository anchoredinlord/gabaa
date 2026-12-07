import { Link } from 'react-router-dom'

export default function AboutPage() {
  return (
    <div className="bg-gray-50 min-h-screen">

      {/* ── Hero ── */}
      <div className="bg-gradient-to-r from-primary-600 to-primary-500 text-white">
        <div className="max-w-4xl mx-auto px-4 py-14 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20
                          rounded-2xl mb-4">
            <span className="text-3xl font-bold text-white">G</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold mb-3">About Gabaa</h1>
          <p className="text-primary-100 text-lg max-w-xl mx-auto">
            Gedo's first online marketplace — connecting local sellers with buyers across Ethiopia.
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-12 space-y-12">

        {/* ── What is Gabaa ── */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">What is Gabaa?</h2>
          <p className="text-gray-600 leading-relaxed mb-4">
            <strong>Gabaa</strong> (meaning <em>"market"</em> in Afaan Oromo) is an Ethiopian
            multi-vendor online marketplace built for the Gedo region and beyond. We bring
            together local sellers — from traditional clothing artisans to electronics
            retailers — and make their products available to customers online.
          </p>
          <p className="text-gray-600 leading-relaxed">
            Whether you are a shopper looking for authentic Ethiopian products or a business
            owner wanting to reach more customers, Gabaa is built for you.
          </p>
        </section>

        {/* ── Our Mission ── */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Our Mission</h2>
          <p className="text-gray-600 leading-relaxed">
            Our mission is to empower local Ethiopian businesses by giving them a modern
            digital storefront — one that works on any phone, in any location. We believe
            every small business owner deserves the same tools as large retailers, and every
            customer deserves access to quality local products from the comfort of their home.
          </p>
        </section>

        {/* ── What we offer — 3 cards ── */}
        <section>
          <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">What We Offer</h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { icon: '🛍️', title: 'Wide Selection',
                desc: 'Browse products from verified local shops — clothing, electronics, shoes, jewellery, home goods and more.' },
              { icon: '🏪', title: 'Local Sellers',
                desc: 'Every shop on Gabaa is run by a real local seller who is verified and approved before going live.' },
              { icon: '📦', title: 'Easy Ordering',
                desc: 'Add to cart, checkout, and coordinate delivery or pickup directly with your seller — simple and transparent.' },
            ].map(card => (
              <div key={card.title}
                className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 text-center">
                <div className="text-4xl mb-3">{card.icon}</div>
                <h3 className="font-bold text-gray-800 mb-2">{card.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{card.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ── Categories ── */}
        <section className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Product Categories</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[
              ['👗','Traditional Clothing'],['👟','Shoes'],['📱','Electronics'],
              ['📚','Books'],['🏠','Home & Kitchen'],['💼','Bags & Leather'],
              ['💍','Jewellery'],['⚽','Sports & Fitness'],['👔','Men\'s Fashion'],
              ['🍼','Baby\'s Fashion'],
            ].map(([icon, name]) => (
              <div key={name}
                className="flex items-center gap-2 bg-gray-50 rounded-xl px-4 py-3 text-sm
                           font-medium text-gray-700">
                <span className="text-lg">{icon}</span> {name}
              </div>
            ))}
          </div>
        </section>

        {/* ── CTA ── */}
        <section className="text-center">
          <h2 className="text-xl font-bold text-gray-800 mb-2">Ready to explore?</h2>
          <p className="text-gray-500 mb-6">
            Start shopping from local Ethiopian sellers today.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/products"
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold
                         px-8 py-3 rounded-xl transition-colors">
              Browse Products
            </Link>
            <Link to="/seller/register"
              className="border-2 border-primary-500 text-primary-600 hover:bg-primary-50
                         font-bold px-8 py-3 rounded-xl transition-colors">
              Sell on Gabaa
            </Link>
          </div>
        </section>

      </div>
    </div>
  )
}
