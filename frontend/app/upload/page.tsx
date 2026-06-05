'use client'

import { useState, useEffect, useRef, useCallback, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { api, FileRecord, Project } from '@/lib/api'

const ACCEPTED = '.pdf,.csv,.xlsx,.xls,.txt'
const FILE_ICONS: Record<string, string> = {
  pdf: '📄', csv: '📊', xlsx: '📊', xls: '📊', txt: '📝',
}

function formatBytes(b: number) {
  if (b < 1024) return `${b} B`
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`
  return `${(b / 1024 / 1024).toFixed(1)} MB`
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

function UploadPageContent() {
  const searchParams = useSearchParams()
  const initialProjectId = searchParams.get('project_id') ?? ''

  const [projects, setProjects] = useState<Project[]>([])
  const [selectedProjectId, setSelectedProjectId] = useState(initialProjectId)
  const [files, setFiles] = useState<FileRecord[]>([])
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const loadFiles = useCallback(async () => {
    try {
      const data = await api.listFiles(selectedProjectId || undefined)
      setFiles(data)
    } catch {
      // silent
    }
  }, [selectedProjectId])

  useEffect(() => {
    api.listProjects().then(setProjects).catch(() => {})
  }, [])

  useEffect(() => {
    loadFiles()
    if (pollRef.current) clearInterval(pollRef.current)
    pollRef.current = setInterval(loadFiles, 2500)
    return () => { if (pollRef.current) clearInterval(pollRef.current) }
  }, [loadFiles])

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return
    setError(null)
    setUploading(true)
    try {
      for (const file of Array.from(fileList)) {
        await api.uploadFile(file, selectedProjectId || undefined)
      }
      await loadFiles()
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragging(false)
    handleFiles(e.dataTransfer.files)
  }

  const handleDelete = async (id: string) => {
    try {
      await api.deleteFile(id)
      setFiles((prev) => prev.filter((f) => f.id !== id))
    } catch {
      // silent
    }
  }

  const hasPending = files.some((f) => f.status === 'uploaded' || f.status === 'processing')
  const selectedProject = projects.find((p) => p.id === selectedProjectId)

  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Upload Project Files</h1>
        <p className="text-slate-500">
          Upload RFI logs, submittal registers, meeting minutes, schedules, or emails.
        </p>
      </div>

      {/* Project selector */}
      <div className="card p-5 mb-6">
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-slate-700 mb-1.5">
              Project (optional)
            </label>
            <select
              value={selectedProjectId}
              onChange={(e) => setSelectedProjectId(e.target.value)}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 focus:border-transparent text-sm"
            >
              <option value="">No project — upload without grouping</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>{p.name}{p.client_name ? ` · ${p.client_name}` : ''}</option>
              ))}
            </select>
          </div>
          <div className="flex-shrink-0 mt-5">
            <Link
              href="/projects/new"
              className="flex items-center gap-1.5 text-sm text-amber-600 hover:text-amber-700 font-medium whitespace-nowrap"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
              </svg>
              New Project
            </Link>
          </div>
        </div>
        {selectedProject && (
          <p className="text-xs text-slate-400 mt-2">
            Files will be added to <span className="font-medium text-slate-600">{selectedProject.name}</span>
            {selectedProject.location ? ` · ${selectedProject.location}` : ''}
          </p>
        )}
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
        className={`
          relative border-2 border-dashed rounded-2xl p-16 text-center cursor-pointer transition-all duration-200
          ${dragging
            ? 'border-amber-400 bg-amber-50'
            : 'border-slate-300 bg-white hover:border-amber-400 hover:bg-amber-50/40'
          }
        `}
      >
        <input
          ref={inputRef}
          type="file"
          accept={ACCEPTED}
          multiple
          className="hidden"
          onChange={(e) => handleFiles(e.target.files)}
        />

        {uploading ? (
          <div className="flex flex-col items-center gap-3">
            <div className="w-12 h-12 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-slate-600 font-medium">Uploading…</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-navy-800 rounded-2xl flex items-center justify-center mx-auto mb-5">
              <svg className="w-8 h-8 text-amber-400" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5m-13.5-9L12 3m0 0 4.5 4.5M12 3v13.5" />
              </svg>
            </div>
            <p className="text-lg font-semibold text-slate-800 mb-1">
              Drop files here or click to browse
            </p>
            <p className="text-slate-500 text-sm">
              Supports PDF, CSV, Excel (.xlsx / .xls), and TXT — up to 50 MB each
            </p>
            <div className="flex justify-center gap-2 mt-5">
              {['PDF', 'CSV', 'XLSX', 'TXT'].map((t) => (
                <span key={t} className="badge bg-slate-100 text-slate-600">{t}</span>
              ))}
            </div>
          </>
        )}
      </div>

      {error && (
        <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      {/* Files list */}
      {files.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-4">
            <h2 className="section-title">
              {selectedProject ? `Files in ${selectedProject.name}` : 'All Uploaded Files'}
              {hasPending && (
                <span className="ml-2 text-sm text-blue-600 font-normal animate-pulse">Analyzing…</span>
              )}
            </h2>
            <Link
              href={selectedProject ? `/projects/${selectedProject.id}` : '/dashboard'}
              className="text-sm text-amber-600 hover:text-amber-700 font-medium"
            >
              {selectedProject ? 'View Project →' : 'View Dashboard →'}
            </Link>
          </div>

          <div className="space-y-3">
            {files.map((file) => (
              <div key={file.id} className="card p-4 flex items-center gap-4">
                <div className="text-2xl flex-shrink-0">{FILE_ICONS[file.file_type] || '📁'}</div>

                <div className="flex-1 min-w-0">
                  <div className="font-medium text-slate-800 truncate">{file.original_filename}</div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {formatBytes(file.file_size)} · {file.file_type.toUpperCase()} ·{' '}
                    {new Date(file.upload_date).toLocaleDateString()}
                  </div>
                  {file.status === 'error' && file.error_message && (
                    <div className="text-xs text-red-600 mt-1 truncate">{file.error_message}</div>
                  )}
                </div>

                <StatusBadge status={file.status} />

                <div className="flex items-center gap-2 flex-shrink-0">
                  {file.status === 'analyzed' && (
                    <Link href={`/analysis/${file.id}`} className="btn-primary py-1.5 px-3 text-sm">
                      View Analysis
                    </Link>
                  )}
                  <button
                    onClick={() => handleDelete(file.id)}
                    className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Sample data hint */}
      <div className="mt-10 p-5 bg-amber-50 border border-amber-200 rounded-xl">
        <div className="flex gap-3">
          <div className="text-amber-500 flex-shrink-0 mt-0.5">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-medium text-amber-800">Try the sample data</p>
            <p className="text-sm text-amber-700 mt-1">
              Find ready-to-upload test files in the <code className="bg-amber-100 px-1 rounded">sample-data/</code> folder — includes an RFI log, submittal register, and meeting minutes.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function UploadPage() {
  return (
    <Suspense fallback={
      <div className="flex items-center justify-center h-96">
        <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <UploadPageContent />
    </Suspense>
  )
}
