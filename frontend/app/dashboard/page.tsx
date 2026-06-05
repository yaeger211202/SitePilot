'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { api, DashboardData, AnalysisResult, UrgentItem, OverdueItem, WaitingItem, Risk, Followup, Project } from '@/lib/api'

type Tab = 'urgent' | 'overdue' | 'waiting' | 'risks' | 'followups'

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="card p-5 text-center">
      <div className={`text-3xl font-bold ${color}`}>{value}</div>
      <div className="text-sm text-slate-500 mt-1">{label}</div>
    </div>
  )
}

function PriorityDot({ level }: { level: string }) {
  const colors: Record<string, string> = {
    high: 'bg-red-500', medium: 'bg-amber-500', low: 'bg-slate-400',
  }
  return <span className={`w-2 h-2 rounded-full flex-shrink-0 ${colors[level] ?? 'bg-slate-400'}`} />
}

function ImpactBadge({ level }: { level: string }) {
  const map: Record<string, string> = {
    high: 'bg-red-50 text-red-700',
    medium: 'bg-amber-50 text-amber-700',
    low: 'bg-slate-100 text-slate-600',
  }
  return <span className={`badge ${map[level] ?? 'bg-slate-100 text-slate-600'} capitalize`}>{level} impact</span>
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-12 text-slate-400">
      <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  )
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  const copy = () => {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }
  return (
    <button onClick={copy} className="text-xs text-slate-400 hover:text-slate-600 flex items-center gap-1 transition-colors">
      {copied ? '✓ Copied' : 'Copy'}
    </button>
  )
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [projects, setProjects] = useState<Project[]>([])
  const [filterProjectId, setFilterProjectId] = useState('')
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<Tab>('urgent')
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null)

  useEffect(() => {
    api.listProjects().then(setProjects).catch(() => {})
  }, [])

  const load = useCallback(async () => {
    try {
      const d = await api.getDashboard(filterProjectId || undefined)
      setData(d)
      if (!selectedAnalysisId && d.analyses.length > 0) {
        setSelectedAnalysisId(d.analyses[0].id)
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [filterProjectId, selectedAnalysisId])

  useEffect(() => {
    setSelectedAnalysisId(null)
    setLoading(true)
    load()
  }, [filterProjectId]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { load() }, [load])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!data || data.total_files === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center">
        <div className="w-20 h-20 bg-navy-800 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <svg className="w-10 h-10 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25ZM6.75 12h.008v.008H6.75V12Zm0 3h.008v.008H6.75V15Zm0 3h.008v.008H6.75V18Z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-3">
          {filterProjectId ? 'No analyzed files in this project' : 'No files uploaded yet'}
        </h2>
        <p className="text-slate-500 mb-8">
          {filterProjectId
            ? 'Upload files to this project to see analysis here.'
            : 'Upload your first construction document to get your project dashboard.'}
        </p>
        <Link href="/upload" className="btn-primary inline-flex items-center gap-2">
          Upload Files →
        </Link>
      </div>
    )
  }

  const selected: AnalysisResult | undefined = data.analyses.find((a) => a.id === selectedAnalysisId) ?? data.analyses[0]
  const activeProject = projects.find((p) => p.id === filterProjectId)

  const allUrgent = data.analyses.flatMap((a) => (a.urgent_items ?? []) as UrgentItem[])
  const allOverdue = data.analyses.flatMap((a) => (a.overdue_items ?? []) as OverdueItem[])
  const allWaiting = data.analyses.flatMap((a) => (a.waiting_on_someone ?? []) as WaitingItem[])
  const allRisks = data.analyses.flatMap((a) => (a.project_risks ?? []) as Risk[])
  const allFollowups = data.analyses.flatMap((a) => (a.suggested_followups ?? []) as Followup[])

  const tabConfig: { id: Tab; label: string; count: number; color: string }[] = [
    { id: 'urgent', label: 'Urgent', count: allUrgent.length, color: 'text-red-600' },
    { id: 'overdue', label: 'Overdue', count: allOverdue.length, color: 'text-orange-600' },
    { id: 'waiting', label: 'Waiting On', count: allWaiting.length, color: 'text-yellow-700' },
    { id: 'risks', label: 'Risks', count: allRisks.length, color: 'text-purple-600' },
    { id: 'followups', label: 'Follow-ups', count: allFollowups.length, color: 'text-blue-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="flex items-start justify-between mb-6 gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">
            {activeProject
              ? <span className="font-medium text-slate-700">{activeProject.name}</span>
              : 'All projects'
            }
          </p>
        </div>
        <div className="flex items-center gap-3">
          {projects.length > 0 && (
            <select
              value={filterProjectId}
              onChange={(e) => setFilterProjectId(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400"
            >
              <option value="">All Projects</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          )}
          {activeProject && (
            <Link href={`/projects/${activeProject.id}`} className="text-sm text-amber-600 hover:text-amber-700 font-medium whitespace-nowrap">
              Project page →
            </Link>
          )}
          <Link href="/upload" className="btn-primary flex items-center gap-2 text-sm">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
            Upload More
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <StatCard label="Files Analyzed" value={data.analyzed_files} color="text-slate-800" />
        <StatCard label="Urgent Items" value={data.urgent_count} color="text-red-600" />
        <StatCard label="Overdue" value={data.overdue_count} color="text-orange-600" />
        <StatCard label="Waiting On" value={data.waiting_count} color="text-yellow-700" />
        <StatCard label="Risks" value={data.risk_count} color="text-purple-600" />
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: analysis selector + summary */}
        <div className="space-y-4">
          <div className="card p-4">
            <h3 className="section-title mb-3">Analyzed Documents</h3>
            <div className="space-y-2">
              {data.analyses.map((a) => (
                <button
                  key={a.id}
                  onClick={() => setSelectedAnalysisId(a.id)}
                  className={`w-full text-left p-3 rounded-lg transition-colors text-sm ${
                    selectedAnalysisId === a.id
                      ? 'bg-navy-800 text-white'
                      : 'hover:bg-slate-50 text-slate-700'
                  }`}
                >
                  <div className="font-medium truncate">
                    {a.document_type || 'Document'}
                  </div>
                  <div className={`text-xs mt-0.5 ${selectedAnalysisId === a.id ? 'text-slate-300' : 'text-slate-400'}`}>
                    {a.project_name || 'Unknown project'} · {new Date(a.created_at).toLocaleDateString()}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {selected?.weekly_summary && (
            <div className="card p-5">
              <h3 className="section-title mb-3">
                <span className="text-amber-500 mr-1.5">◆</span>
                Weekly Summary
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">
                {selected.weekly_summary}
              </p>
            </div>
          )}

          {selected && selected.key_dates && selected.key_dates.length > 0 && (
            <div className="card p-5">
              <h3 className="section-title mb-3">Key Dates</h3>
              <div className="space-y-2.5">
                {selected.key_dates.map((kd, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <div className="text-amber-500 font-bold flex-shrink-0 w-4">·</div>
                    <div>
                      <div className="font-medium text-slate-700">{kd.date}</div>
                      <div className="text-slate-500">{kd.event}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: tabbed items */}
        <div className="lg:col-span-2">
          <div className="card overflow-hidden">
            <div className="flex border-b border-slate-200 overflow-x-auto">
              {tabConfig.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTab(t.id)}
                  className={`flex items-center gap-2 px-4 py-3.5 text-sm font-medium transition-colors whitespace-nowrap border-b-2 -mb-px ${
                    tab === t.id
                      ? `border-amber-500 ${t.color}`
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  {t.label}
                  {t.count > 0 && (
                    <span className={`text-xs rounded-full px-1.5 py-0.5 ${
                      tab === t.id ? 'bg-slate-100' : 'bg-slate-100 text-slate-500'
                    }`}>
                      {t.count}
                    </span>
                  )}
                </button>
              ))}
            </div>

            <div className="p-4 space-y-3 max-h-[680px] overflow-y-auto">
              {tab === 'urgent' && (
                allUrgent.length === 0
                  ? <EmptyState message="No urgent items found." />
                  : allUrgent
                      .sort((a, b) => (a.priority === 'high' ? -1 : 1))
                      .map((item, i) => (
                        <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-red-200 hover:bg-red-50/30 transition-colors">
                          <div className="flex items-start gap-3">
                            <PriorityDot level={item.priority} />
                            <div className="flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-semibold text-slate-800 text-sm">{item.title}</span>
                                <span className="badge bg-slate-100 text-slate-600 flex-shrink-0">{item.category}</span>
                              </div>
                              <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                              {item.due_date && (
                                <p className="text-xs text-red-600 mt-1.5 font-medium">Due: {item.due_date}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))
              )}

              {tab === 'overdue' && (
                allOverdue.length === 0
                  ? <EmptyState message="No overdue items found." />
                  : allOverdue.map((item, i) => (
                      <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-orange-200 hover:bg-orange-50/30 transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-slate-800 text-sm">{item.title}</span>
                          <span className="badge bg-slate-100 text-slate-600 flex-shrink-0">{item.category}</span>
                        </div>
                        <p className="text-sm text-slate-600">{item.description}</p>
                        {item.original_due_date && (
                          <p className="text-xs text-orange-600 mt-1.5 font-medium">
                            Was due: {item.original_due_date}
                            {item.days_overdue ? ` · ${item.days_overdue} days overdue` : ''}
                          </p>
                        )}
                      </div>
                    ))
              )}

              {tab === 'waiting' && (
                allWaiting.length === 0
                  ? <EmptyState message="No items waiting on others." />
                  : allWaiting.map((item, i) => (
                      <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-yellow-200 hover:bg-yellow-50/30 transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-slate-800 text-sm">{item.title}</span>
                          <span className="badge bg-slate-100 text-slate-600 flex-shrink-0">{item.category}</span>
                        </div>
                        <p className="text-sm text-slate-600">{item.description}</p>
                        <div className="flex items-center gap-1.5 mt-2">
                          <svg className="w-3.5 h-3.5 text-yellow-600" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                          </svg>
                          <span className="text-xs font-medium text-yellow-700">Waiting on: {item.waiting_for}</span>
                          {item.days_waiting ? (
                            <span className="text-xs text-slate-400">· {item.days_waiting}d</span>
                          ) : null}
                        </div>
                      </div>
                    ))
              )}

              {tab === 'risks' && (
                allRisks.length === 0
                  ? <EmptyState message="No project risks identified." />
                  : allRisks.map((risk, i) => (
                      <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-purple-200 hover:bg-purple-50/20 transition-colors">
                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <span className="font-semibold text-slate-800 text-sm">{risk.risk}</span>
                          <ImpactBadge level={risk.impact} />
                        </div>
                        <p className="text-sm text-slate-600">{risk.description}</p>
                        {risk.mitigation && (
                          <div className="mt-2.5 p-2.5 bg-slate-50 rounded-lg text-xs text-slate-600">
                            <span className="font-medium text-slate-700">Mitigation: </span>
                            {risk.mitigation}
                          </div>
                        )}
                      </div>
                    ))
              )}

              {tab === 'followups' && (
                allFollowups.length === 0
                  ? <EmptyState message="No follow-up messages suggested." />
                  : allFollowups.map((fu, i) => (
                      <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-blue-200 hover:bg-blue-50/20 transition-colors">
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div>
                            <span className="font-semibold text-slate-800 text-sm">To: {fu.recipient}</span>
                            <div className="text-xs text-slate-500 mt-0.5">{fu.subject}</div>
                          </div>
                          <CopyButton text={`To: ${fu.recipient}\nSubject: ${fu.subject}\n\n${fu.message}`} />
                        </div>
                        <p className="text-sm text-slate-600 whitespace-pre-wrap leading-relaxed bg-slate-50 rounded-lg p-3">
                          {fu.message}
                        </p>
                      </div>
                    ))
              )}
            </div>
          </div>

          {selected && (
            <div className="mt-4 text-right">
              <Link href={`/analysis/${selected.file_id}`} className="text-sm text-amber-600 hover:text-amber-700 font-medium">
                View full analysis for selected document →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
