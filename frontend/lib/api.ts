export type FileStatus = 'uploaded' | 'processing' | 'analyzed' | 'error'

export interface Project {
  id: string
  name: string
  location?: string
  client_name?: string
  created_at: string
  file_count: number
}

export interface ProjectCreate {
  name: string
  location?: string
  client_name?: string
}

export interface FileRecord {
  id: string
  original_filename: string
  file_type: string
  file_size: number
  upload_date: string
  status: FileStatus
  has_analysis: boolean
  error_message?: string
  project_id?: string
}

export interface UrgentItem {
  title: string
  description: string
  due_date?: string
  category: string
  priority: 'high' | 'medium' | 'low'
}

export interface OverdueItem {
  title: string
  description: string
  original_due_date?: string
  category: string
  days_overdue?: number
}

export interface WaitingItem {
  title: string
  waiting_for: string
  description: string
  days_waiting?: number
  category: string
}

export interface Risk {
  risk: string
  impact: 'high' | 'medium' | 'low'
  description: string
  mitigation?: string
}

export interface Followup {
  recipient: string
  subject: string
  message: string
  urgency: 'high' | 'medium' | 'low'
}

export interface KeyDate {
  event: string
  date: string
}

export interface AnalysisResult {
  id: string
  file_id: string
  created_at: string
  document_type?: string
  project_name?: string
  urgent_items: UrgentItem[]
  overdue_items: OverdueItem[]
  waiting_on_someone: WaitingItem[]
  project_risks: Risk[]
  weekly_summary?: string
  suggested_followups: Followup[]
  key_dates: KeyDate[]
}

export interface DashboardData {
  total_files: number
  analyzed_files: number
  urgent_count: number
  overdue_count: number
  waiting_count: number
  risk_count: number
  analyses: AnalysisResult[]
}

async function req<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(path, init)
  if (!res.ok) {
    const msg = await res.text().catch(() => res.statusText)
    throw new Error(msg)
  }
  return res.json() as Promise<T>
}

export const api = {
  // Projects
  createProject: (data: ProjectCreate): Promise<Project> =>
    req('/api/projects/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    }),
  listProjects: (): Promise<Project[]> => req('/api/projects/'),
  getProject: (id: string): Promise<Project> => req(`/api/projects/${id}`),
  deleteProject: (id: string): Promise<{ message: string }> =>
    req(`/api/projects/${id}`, { method: 'DELETE' }),

  // Files
  uploadFile: (file: File, projectId?: string): Promise<FileRecord> => {
    const fd = new FormData()
    fd.append('file', file)
    if (projectId) fd.append('project_id', projectId)
    return req<FileRecord>('/api/files/upload', { method: 'POST', body: fd })
  },
  listFiles: (projectId?: string): Promise<FileRecord[]> => {
    const url = projectId ? `/api/files/?project_id=${projectId}` : '/api/files/'
    return req(url)
  },
  getFile: (id: string): Promise<FileRecord> => req(`/api/files/${id}`),
  deleteFile: (id: string): Promise<{ message: string }> =>
    req(`/api/files/${id}`, { method: 'DELETE' }),

  // Analysis
  getDashboard: (projectId?: string): Promise<DashboardData> => {
    const url = projectId
      ? `/api/analysis/dashboard?project_id=${projectId}`
      : '/api/analysis/dashboard'
    return req(url)
  },
  getAnalysis: (id: string): Promise<AnalysisResult> => req(`/api/analysis/${id}`),
  getFileAnalysis: (fileId: string): Promise<AnalysisResult> =>
    req(`/api/analysis/file/${fileId}`),
}
