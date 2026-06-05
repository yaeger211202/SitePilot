'use client'

import { useState, useEffect, useCallback } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { api, Project, FileRecord, DashboardData, UrgentItem, OverdueItem, WaitingItem, Risk } from '@/lib/api'

type Tab = 'urgent' | 'overdue' | 'waiting' | 'risks' | 'summary'

const FILE_ICONS: Record<string, string> = { pdf: '📄', csv: '📊', xlsx: '📊', xls: '📊', txt: '📝' }

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1024 / 1024).toFixed(1)} MB`
}

function PriorityDot({ level }: { level: string }) {
  const colors: Record<string, string> = { high: 'bg-red-500', medium: 'bg-amber-500', low: 'bg-slate-400' }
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
    <div className="text-center py-10 text-slate-400">
      <svg className="w-8 h-8 mx-auto mb-2 opacity-40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" />
      </svg>
      <p className="text-sm">{message}</p>
    </div>
  )
}

function StatusBadge({ status }: { status: FileRecord['status'] }) {
  const map = {
    uploaded: 'bg-slate-100 text-slate-600',
    processing: 'bg-blue-50 text-blue-700 animate-pulse',
    analyzed: 'bg-green-50 text-green-700',
    error: 'bg-red-50 text-red-700',
  }
  const label = { uploaded: 'Queued', processing: 'Analyzing…', analyzed: 'Ready', error: 'Error' }
  return <span className={`badge ${map[status]}`}>{label[status]}</span>
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [project, setProject] = useState<Project | null>(null)
  const [files, setFiles] = useState<FileRecord[]>([])
  const [dashboard, setDashboard] = useState<DashboardData | null>(null)
  const [tab, setTab] = useState<Tab>('urgent')
  const [loading, setLoading] = useState(true)

  const loadAll = useCallback(async () => {
    try {
      const [p, f, d] = await Promise.all([
        api.getProject(id),
        api.listFiles(id),
        api.getDashboard(id),
      ])
      setProject(p)
      setFiles(f)
      setDashboard(d)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    loadAll()
    const interval = setInterval(() => {
      setFiles((prev) => {
        const hasPending = prev.some((f) => f.status === 'uploaded' || f.status === 'processing')
        if (hasPending) loadAll()
        return prev
      })
    }, 2500)
    return () => clearInterval(interval)
  }, [loadAll])

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!project) {
    return (
      <div className="max-w-xl mx-auto px-6 py-24 text-center">
        <h2 className="text-xl font-bold text-slate-800 mb-2">Project not found</h2>
        <Link href="/projects" className="text-amber-600 hover:text-amber-700">Back to Projects</Link>
      </div>
    )
  }

  const allUrgent = (dashboard?.analyses ?? []).flatMap((a) => (a.urgent_items ?? []) as UrgentItem[])
  const allOverdue = (dashboard?.analyses ?? []).flatMap((a) => (a.overdue_items ?? []) as OverdueItem[])
  const allWaiting = (dashboard?.analyses ?? []).flatMap((a) => (a.waiting_on_someone ?? []) as WaitingItem[])
  const allRisks = (dashboard?.analyses ?? []).flatMap((a) => (a.project_risks ?? []) as Risk[])
  const summaries = (dashboard?.analyses ?? []).filter((a) => a.weekly_summary)

  const tabConfig: { id: Tab; label: string; count: number; color: string }[] = [
    { id: 'urgent', label: 'Urgent', count: allUrgent.length, color: 'text-red-600' },
    { id: 'overdue', label: 'Overdue', count: allOverdue.length, color: 'text-orange-600' },
    { id: 'waiting', label: 'Waiting On', count: allWaiting.length, color: 'text-yellow-700' },
    { id: 'risks', label: 'Risks', count: allRisks.length, color: 'text-purple-600' },
    { id: 'summary', label: 'Summaries', count: summaries.length, color: 'text-blue-600' },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="mb-8">
        <Link href="/projects" className="text-sm text-slate-400 hover:text-slate-600 flex items-center gap-1 mb-3">
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" />
          </svg>
          All Projects
        </Link>
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">{project.name}</h1>
            <div className="flex items-center gap-3 mt-1 text-slate-500 text-sm">
              {project.client_name && <span>{project.client_name}</span>}
              {project.client_name && project.location && <span>·</span>}
              {project.location && (
                <span className="flex items-center gap-1">
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 1 1-6 0 3 3 0 0 1 6 0ZM19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1 1 15 0Z" />
                  </svg>
                  {project.location}
                </span>
              )}
            </div>
          </div>
          <Link href={`/upload?project_id=${project.id}`} className="btn-primary flex items-center gap-2 text-sm flex-shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
            </svg>
            Upload Files
          </Link>
        </div>
      </div>

      {/* Stats */}
      {dashboard && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {[
            { label: 'Files Analyzed', value: dashboard.analyzed_files, color: 'text-slate-800' },
            { label: 'Urgent Items', value: dashboard.urgent_count, color: 'text-red-600' },
            { label: 'Overdue', value: dashboard.overdue_count, color: 'text-orange-600' },
            { label: 'Waiting On', value: dashboard.waiting_count, color: 'text-yellow-700' },
            { label: 'Risks', value: dashboard.risk_count, color: 'text-purple-600' },
          ].map((s) => (
            <div key={s.label} className="card p-5 text-center">
              <div className={`text-3xl font-bold ${s.color}`}>{s.value}</div>
              <div className="text-sm text-slate-500 mt-1">{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Left: files list */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="section-title">Files ({files.length})</h3>
              <Link href={`/upload?project_id=${project.id}`} className="text-xs text-amber-600 hover:text-amber-700 font-medium">
                + Add files
              </Link>
            </div>
            {files.length === 0 ? (
              <p className="text-sm text-slate-400 text-center py-6">No files yet.</p>
            ) : (
              <div className="space-y-2">
                {files.map((file) => (
                  <div key={file.id} className="flex items-center gap-3 p-3 rounded-lg hover:bg-slate-50 transition-colors">
                    <span className="text-xl flex-shrink-0">{FILE_ICONS[file.file_type] || '📁'}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-slate-800 truncate">{file.original_filename}</div>
                      <div className="text-xs text-slate-400">{formatBytes(file.file_size)}</div>
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <StatusBadge status={file.status} />
                      {file.status === 'analyzed' && (
                        <Link href={`/analysis/${file.id}`} className="text-xs text-amber-600 hover:text-amber-700 font-medium">
                          View
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: analysis tabs */}
        <div className="lg:col-span-2">
          {!dashboard || dashboard.analyses.length === 0 ? (
            <div className="card p-12 text-center text-slate-400">
              <svg className="w-10 h-10 mx-auto mb-3 opacity-40" fill="none" viewBox="0 0 24 24" strokeWidth={1} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 0 0 .75-.75 2.25 2.25 0 0 0-.1-.664m-5.8 0A2.251 2.251 0 0 1 13.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25Z" />
              </svg>
              <p className="text-sm">Upload and analyze files to see insights here.</p>
            </div>
          ) : (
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
                      <span className="text-xs rounded-full px-1.5 py-0.5 bg-slate-100 text-slate-500">
                        {t.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              <div className="p-4 space-y-3 max-h-[600px] overflow-y-auto">
                {tab === 'urgent' && (
                  allUrgent.length === 0 ? <EmptyState message="No urgent items." /> :
                  allUrgent.sort((a, b) => a.priority === 'high' ? -1 : 1).map((item, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-red-200 hover:bg-red-50/30 transition-colors">
                      <div className="flex items-start gap-3">
                        <PriorityDot level={item.priority} />
                        <div className="flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-slate-800 text-sm">{item.title}</span>
                            <span className="badge bg-slate-100 text-slate-600 flex-shrink-0">{item.category}</span>
                          </div>
                          <p className="text-sm text-slate-600 mt-1">{item.description}</p>
                          {item.due_date && <p className="text-xs text-red-600 mt-1.5 font-medium">Due: {item.due_date}</p>}
                        </div>
                      </div>
                    </div>
                  ))
                )}

                {tab === 'overdue' && (
                  allOverdue.length === 0 ? <EmptyState message="No overdue items." /> :
                  allOverdue.map((item, i) => (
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
                  allWaiting.length === 0 ? <EmptyState message="Nothing waiting on others." /> :
                  allWaiting.map((item, i) => (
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
                        {item.days_waiting ? <span className="text-xs text-slate-400">· {item.days_waiting}d</span> : null}
                      </div>
                    </div>
                  ))
                )}

                {tab === 'risks' && (
                  allRisks.length === 0 ? <EmptyState message="No risks identified." /> :
                  allRisks.map((risk, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-4 hover:border-purple-200 hover:bg-purple-50/20 transition-colors">
                      <div className="flex items-start justify-between gap-2 mb-1.5">
                        <span className="font-semibold text-slate-800 text-sm">{risk.risk}</span>
                        <ImpactBadge level={risk.impact} />
                      </div>
                      <p className="text-sm text-slate-600">{risk.description}</p>
                      {risk.mitigation && (
                        <div className="mt-2.5 p-2.5 bg-slate-50 rounded-lg text-xs text-slate-600">
                          <span className="font-medium text-slate-700">Mitigation: </span>{risk.mitigation}
                        </div>
                      )}
                    </div>
                  ))
                )}

                {tab === 'summary' && (
                  summaries.length === 0 ? <EmptyState message="No summaries yet." /> :
                  summaries.map((a, i) => (
                    <div key={i} className="border border-slate-200 rounded-xl p-5">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-sm font-semibold text-slate-700">{a.document_type || 'Document'}</span>
                        <Link href={`/analysis/${a.file_id}`} className="text-xs text-amber-600 hover:text-amber-700">
                          Full analysis →
                        </Link>
                      </div>
                      <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{a.weekly_summary}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
