import Link from 'next/link'

const features = [
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z" />
      </svg>
    ),
    title: 'Any Construction Document',
    body: 'Upload RFI logs, submittal registers, meeting minutes, change orders, schedules, and emails. SitePilot reads them all.',
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
      </svg>
    ),
    title: 'Instant AI Analysis',
    body: "Claude AI reads the full document and identifies what's urgent, overdue, blocked, and at risk — in seconds.",
  },
  {
    icon: (
      <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
      </svg>
    ),
    title: 'Actionable Dashboard',
    body: "Today's priorities, overdue items, who you're waiting on, project risks, and draft follow-up messages — all in one place.",
  },
]

const steps = [
  { step: '1', title: 'Upload your files', body: 'Drag and drop any project document — PDF, Excel, CSV, or text.' },
  { step: '2', title: 'AI reads everything', body: "Claude AI analyzes the full content and extracts every action item, risk, and deadline." },
  { step: '3', title: 'See what matters', body: 'Your dashboard shows exactly what needs attention today, sorted by urgency.' },
]

export default function LandingPage() {
  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-navy-900 via-navy-800 to-navy-700 text-white pt-24 pb-36 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-amber-500/15 text-amber-400 border border-amber-500/25 px-4 py-1.5 rounded-full text-sm font-medium mb-8">
              <span className="w-2 h-2 bg-amber-400 rounded-full animate-pulse-slow" />
              AI-powered construction intelligence
            </div>

            <h1 className="text-5xl md:text-6xl font-bold tracking-tight leading-[1.08] mb-6">
              Turn project chaos<br />into clear action.
            </h1>

            <p className="text-xl text-slate-300 leading-relaxed mb-10 max-w-2xl">
              SitePilot reads RFIs, submittals, emails, and project logs to show construction teams what needs attention today.
            </p>

            <div className="flex flex-wrap gap-4">
              <Link
                href="/upload"
                className="bg-amber-500 hover:bg-amber-400 text-navy-900 font-bold px-8 py-3.5 rounded-xl transition-all duration-150 shadow-lg shadow-amber-500/30 hover:shadow-amber-400/40 text-base"
              >
                Analyze Your Project →
              </Link>
              <Link
                href="/dashboard"
                className="bg-white/8 hover:bg-white/15 border border-white/15 hover:border-white/30 text-white font-medium px-8 py-3.5 rounded-xl transition-all duration-150 text-base"
              >
                View Dashboard
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-6 py-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: 'File formats supported', value: '4' },
            { label: 'Seconds to first insight', value: '<30' },
            { label: 'Item categories tracked', value: '7' },
            { label: 'AI model', value: 'Claude' },
          ].map((s) => (
            <div key={s.label}>
              <div className="text-3xl font-bold text-navy-800">{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">
              Everything a construction PM needs
            </h2>
            <p className="text-lg text-slate-500 max-w-2xl mx-auto">
              No setup required. Just upload your project documents and get a complete picture in under a minute.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {features.map((f) => (
              <div key={f.title} className="card p-6">
                <div className="w-12 h-12 bg-navy-800 text-amber-400 rounded-xl flex items-center justify-center mb-5">
                  {f.icon}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-3">{f.title}</h3>
                <p className="text-slate-500 leading-relaxed">{f.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What we track */}
      <section className="py-24 px-6 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl font-bold text-slate-900 mb-6">
                Built for how construction teams actually work
              </h2>
              <p className="text-slate-500 leading-relaxed mb-8">
                SitePilot understands construction workflows out of the box. It knows the difference between an RFI waiting on the architect vs. a submittal the owner hasn't approved.
              </p>
              <div className="space-y-3">
                {['RFIs & Submittals', 'Change Orders', 'Meeting Action Items', 'Schedule Milestones', 'Email Follow-ups', 'Budget & Cost Issues'].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-slate-700">
                    <div className="w-5 h-5 bg-amber-500/15 text-amber-600 rounded-full flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <span className="font-medium">{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="card p-5 border-l-4 border-l-red-400">
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge bg-red-50 text-red-700">Urgent</span>
                </div>
                <div className="font-medium text-slate-800">RFI #001 — Beam size discrepancy</div>
                <div className="text-sm text-slate-500 mt-1">Steel fabrication on hold. Response from structural engineer overdue by 14 days.</div>
              </div>
              <div className="card p-5 border-l-4 border-l-orange-400">
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge bg-orange-50 text-orange-700">Overdue</span>
                </div>
                <div className="font-medium text-slate-800">Submittal S-006 — Roofing system resubmittal</div>
                <div className="text-sm text-slate-500 mt-1">Revise and resubmit required. Resubmittal deadline was June 7.</div>
              </div>
              <div className="card p-5 border-l-4 border-l-purple-400">
                <div className="flex items-center gap-2 mb-2">
                  <span className="badge bg-purple-50 text-purple-700">Risk</span>
                </div>
                <div className="font-medium text-slate-800">Contaminated soil cost may exhaust owner contingency</div>
                <div className="text-sm text-slate-500 mt-1">PCO #014 estimate $50K–$150K. Owner contingency remaining: ~$185K.</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 px-6 bg-slate-50">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">How it works</h2>
            <p className="text-lg text-slate-500">Three steps. No training needed.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div className="w-14 h-14 bg-navy-800 text-amber-400 rounded-2xl flex items-center justify-center text-xl font-bold mx-auto mb-5">
                  {s.step}
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{s.title}</h3>
                <p className="text-slate-500">{s.body}</p>
              </div>
            ))}
          </div>

          <div className="text-center mt-16">
            <Link href="/upload" className="btn-primary inline-flex items-center gap-2 text-base px-8 py-4">
              Get started — upload a file
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-navy-900 text-slate-400 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-amber-500 rounded-lg flex items-center justify-center">
              <svg className="w-4 h-4 text-navy-800" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 6.75V15m6-6v8.25m.503 3.498 4.875-2.437c.381-.19.622-.58.622-1.006V4.82c0-.836-.88-1.38-1.628-1.006l-3.869 1.934c-.317.159-.69.159-1.006 0L9.503 3.252a1.125 1.125 0 0 0-1.006 0L3.622 5.689C3.24 5.88 3 6.27 3 6.695V19.18c0 .836.88 1.38 1.628 1.006l3.869-1.934c.317-.159.69-.159 1.006 0l4.994 2.497c.317.158.69.158 1.006 0Z" />
              </svg>
            </div>
            <span className="text-white font-bold">SitePilot</span>
          </div>
          <p className="text-sm">AI copilot for construction project managers. V1 MVP.</p>
        </div>
      </footer>
    </div>
  )
}
