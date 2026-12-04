export interface ResearchRequest {
    company: string
    jobTitle: string
    resumeText: string
}

export type ProgressStatus = 'pending' | 'running' | 'done' | 'failed'

export interface ProgressNode {
    id: string
    label: string
    status: ProgressStatus
}

export interface SourceItem {
    id: string
    title: string
    url: string
}

export interface ApprovalPayload {
    threadId: string
    sources: SourceItem[]
    outline: string[]
}

export interface ReportPayload {
    summary: string
    markdown: string
}
