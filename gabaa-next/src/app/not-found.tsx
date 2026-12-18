import Link from 'next/link'

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center px-4">
      <p className="text-6xl mb-4">🤔</p>
      <h1 className="text-2xl font-bold text-gray-800 mb-2">Page not found</h1>
      <p className="text-gray-400 mb-6">The page you&apos;re looking for doesn&apos;t exist.</p>
      <Link href="/" className="btn-primary px-8">Go Home</Link>
    </div>
  )
}
