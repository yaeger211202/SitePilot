import Link from 'next/link'

export default function Navbar() {
  return (
    <header className="bg-navy-800 border-b border-navy-700">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-amber-500 rounded-lg flex items-center justify-center">
              <svg className="w-5 h-5 text-navy-800" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
              </svg>
            </div>
            <span className="text-white font-bold text-lg tracking-tight">SitePilot</span>
          </Link>

          <nav className="flex items-center gap-1">
            <Link href="/projects" className="text-slate-300 hover:text-white hover:bg-navy-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
              Projects
            </Link>
            <Link href="/upload" className="text-slate-300 hover:text-white hover:bg-navy-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
              Upload
            </Link>
            <Link href="/dashboard" className="text-slate-300 hover:text-white hover:bg-navy-700 px-3 py-2 rounded-lg text-sm font-medium transition-colors">
              Dashboard
            </Link>
            <Link href="/projects/new" className="ml-2 bg-amber-500 hover:bg-amber-400 text-navy-900 font-semibold px-4 py-2 rounded-lg text-sm transition-colors">
              New Project
            </Link>
          </nav>
        </div>
      </div>
    </header>
  )
}
