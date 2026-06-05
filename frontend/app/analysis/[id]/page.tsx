'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { api, AnalysisResult, FileRecord } from '@/lib/api'

function CategoryBadge({ cat }: { cat: string }) {
  return <span className="badge bg-slate-100 text-slate-600 text-xs">{cat}</span>
}

function SectionHeader({ title, count, accent }: { title: string; count: number; accent: string }) {
  return (
    <div className={`flex items-center justify-between mb-4 pb-3 border-b ${accent}`}>
      <h2 className="section-title">{title}</h2>
      <span className="badge bg-slate-100 text-slate-600">{count}</span>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={() => {
        navigator.clipboard.writeText(text).then(() => {
          setCopied(true)
          setTimeout(() => setCopied(false), 2000)
        })
      }}
      className="text-xs text-amber-600 hover:text-amber-700 font-medium transition-colors"
    >
      {copied ? '✓ Copied' : 'Copy message'}
    </button>
  )
}

export default function AnalysisPage({ params }: { params: { id: string } }) {
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [file, setFile] = useState<FileRecord | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      try {
        // params.id is a file_id — fetch analysis by file
        const [a, f] = await Promise.all([
          api.getFileAnalysis(params.id),
          api.getFile(params.id),
        ])
        setAnalysis(a)
        setFile(f)
      } catch (e: unknown) {
        setError(e instanceof Error ? e.message : 'Could not load analysis')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [params.id])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !analysis) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <p className="text-slate-500 mb-6">{error || 'Analysis not found'}</p>
        <Link href="/upload" className="btn-primary">Go to Upload</Link>
      </div>
    )
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Back + header */}
      <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-700 mb-6 transition-colors">
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5 3 12m0 0 7.5-7.5M3 12h18" />
        </svg>
        Back to Dashboard
      </Link>

      {/* File info bar */}
      <div className="card p-5 mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-xl font-bold text-slate-900">
                {analysis.project_name || analysis.document_type || 'Analysis'}
              </h1>
              {analysis.document_type && (
                <span className="badge bg-navy-800/10 text-navy-800">{analysis.document_type}</span>
              )}
            </div>
            {file && (
              <p className="text-sm text-slate-400">
                {file.original_filename} · {file.file_type.toUpperCase()} · Analyzed {new Date(analysis.created_at).toLocaleString()}
              </p>
            )}
          </div>
          <div className="flex gap-2 flex-wrap">
            {analysis.urgent_items.length > 0 && (
              <span className="badge bg-red-50 text-red-700">{analysis.urgent_items.length} urgent</span>
            )}
            {analysis.overdue_items.length > 0 && (
              <span className="badge bg-orange-50 text-orange-700">{analysis.overdue_items.length} overdue</span>
            )}
            {analysis.waiting_on_someone.length > 0 && (
              <span className="badge bg-yellow-50 text-yellow-700">{analysis.waiting_on_someone.length} waiting</span>
            )}
            {analysis.project_risks.length > 0 && (
              <span className="badge bg-purple-50 text-purple-700">{analysis.project_risks.length} risks</span>
            )}
          </div>
        </div>
      </div>

      {/* Weekly summary */}
      {analysis.weekly_summary && (
        <div className="card p-6 mb-6 border-l-4 border-l-amber-400">
          <h2 className="section-title mb-3">
            <span className="text-amber-500 mr-1.5">◆</span>
            Project Summary
          </h2>
          <p className="text-slate-700 leading-relaxed whitespace-pre-wrap">{analysis.weekly_summary}</p>
        </div>
      )}

      <div className="grid md:grid-cols-2 gap-6">
        {/* Urgent */}
        <div className="card p-5">
          <SectionHeader title="Urgent Items" count={analysis.urgent_items.length} accent="border-red-100" />
          {analysis.urgent_items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No urgent items</p>
          ) : (
            <div className="space-y-3">
              {analysis.urgent_items.map((item, i) => (
                <div key={i} className="p-3 bg-red-50/50 border border-red-100 rounded-lg">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-800 text-sm">{item.title}</span>
                    <CategoryBadge cat={item.category} />
                  </div>
                  <p className="text-xs text-slate-600">{item.description}</p>
                  {item.due_date && (
                    <p className="text-xs text-red-600 mt-1 font-medium">Due: {item.due_date}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Overdue */}
        <div className="card p-5">
          <SectionHeader title="Overdue Items" count={analysis.overdue_items.length} accent="border-orange-100" />
          {analysis.overdue_items.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No overdue items</p>
          ) : (
            <div className="space-y-3">
              {analysis.overdue_items.map((item, i) => (
                <div key={i} className="p-3 bg-orange-50/50 border border-orange-100 rounded-lg">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-800 text-sm">{item.title}</span>
                    <CategoryBadge cat={item.category} />
                  </div>
                  <p className="text-xs text-slate-600">{item.description}</p>
                  {item.original_due_date && (
                    <p className="text-xs text-orange-600 mt-1 font-medium">
                      Was due: {item.original_due_date}
                      {item.days_overdue ? ` · ${item.days_overdue}d overdue` : ''}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Waiting */}
        <div className="card p-5">
          <SectionHeader title="Waiting On Someone" count={analysis.waiting_on_someone.length} accent="border-yellow-100" />
          {analysis.waiting_on_someone.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">Nothing waiting</p>
          ) : (
            <div className="space-y-3">
              {analysis.waiting_on_someone.map((item, i) => (
                <div key={i} className="p-3 bg-yellow-50/50 border border-yellow-100 rounded-lg">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-800 text-sm">{item.title}</span>
                    <CategoryBadge cat={item.category} />
                  </div>
                  <p className="text-xs text-slate-600">{item.description}</p>
                  <p className="text-xs text-yellow-700 mt-1 font-medium">
                    Waiting: {item.waiting_for}
                    {item.days_waiting ? ` · ${item.days_waiting}d` : ''}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Risks */}
        <div className="card p-5">
          <SectionHeader title="Project Risks" count={analysis.project_risks.length} accent="border-purple-100" />
          {analysis.project_risks.length === 0 ? (
            <p className="text-sm text-slate-400 text-center py-4">No risks identified</p>
          ) : (
            <div className="space-y-3">
              {analysis.project_risks.map((risk, i) => (
                <div key={i} className="p-3 bg-purple-50/50 border border-purple-100 rounded-lg">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <span className="font-medium text-slate-800 text-sm">{risk.risk}</span>
                    <span className={`badge text-xs ${
                      risk.impact === 'high' ? 'bg-red-50 text-red-700' :
                      risk.impact === 'medium' ? 'bg-amber-50 text-amber-700' :
                      'bg-slate-100 text-slate-600'
                    } capitalize`}>{risk.impact}</span>
                  </div>
                  <p className="text-xs text-slate-600">{risk.description}</p>
                  {risk.mitigation && (
                    <p className="text-xs text-purple-700 mt-1.5">→ {risk.mitigation}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Suggested follow-ups */}
      {analysis.suggested_followups.length > 0 && (
        <div className="card p-6 mt-6">
          <SectionHeader
            title="Suggested Follow-up Messages"
            count={analysis.suggested_followups.length}
            accent="border-blue-100"
          />
          <div className="space-y-4">
            {analysis.suggested_followups.map((fu, i) => (
              <div key={i} className="border border-slate-200 rounded-xl p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <div className="font-semibold text-slate-800 text-sm">To: {fu.recipient}</div>
                    <div className="text-xs text-slate-500 mt-0.5">Subject: {fu.subject}</div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`badge text-xs ${
                      fu.urgency === 'high' ? 'bg-red-50 text-red-700' :
                      fu.urgency === 'medium' ? 'bg-amber-50 text-amber-700' :
                      'bg-slate-100 text-slate-600'
                    } capitalize`}>{fu.urgency}</span>
                    <CopyButton text={`To: ${fu.recipient}\nSubject: ${fu.subject}\n\n${fu.message}`} />
                  </div>
                </div>
                <p className="text-sm text-slate-600 bg-slate-50 rounded-lg p-3 whitespace-pre-wrap leading-relaxed">
                  {fu.message}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Key dates */}
      {analysis.key_dates && analysis.key_dates.length > 0 && (
        <div className="card p-6 mt-6">
          <SectionHeader title="Key Dates" count={analysis.key_dates.length} accent="border-slate-100" />
          <div className="grid sm:grid-cols-2 gap-3">
            {analysis.key_dates.map((kd, i) => (
              <div key={i} className="flex items-start gap-3 p-3 bg-slate-50 rounded-lg">
                <svg className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" />
                </svg>
                <div>
                  <div className="text-xs font-bold text-slate-700">{kd.date}</div>
                  <div className="text-xs text-slate-500 mt-0.5">{kd.event}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
