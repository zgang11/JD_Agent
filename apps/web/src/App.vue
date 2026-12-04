<script setup lang="ts">
import { reactive, ref } from 'vue'
import { consumeSse, resumeResearch, startResearch } from './api/client'
import type { ApprovalPayload, ProgressNode, ReportPayload, ResearchRequest } from './types'
import ApprovalCard from './components/ApprovalCard.vue'
import ProgressTree from './components/ProgressTree.vue'
import ReportView from './components/ReportView.vue'

const form = reactive<ResearchRequest>({
    company: '',
    jobTitle: '',
    resumeText: '',
})

const running = ref(false)
const error = ref('')
const progress = ref<ProgressNode[]>([])
const approval = ref<ApprovalPayload | null>(null)
const report = ref<ReportPayload | null>(null)

function reset(): void {
    error.value = ''
    progress.value = []
    approval.value = null
    report.value = null
}

async function onSubmit(): Promise<void> {
    if (running.value) return
    reset()
    running.value = true

    try {
        const response = await startResearch({ ...form })
        if (!response.ok) {
            const payload = await response.json().catch(() => ({}))
            throw new Error(
                typeof payload === 'object' && payload !== null && 'message' in payload
                    ? String((payload as { message: unknown }).message)
                    : `请求失败：HTTP ${response.status}`
            )
        }
        await consumeSse(response, handleEvent)
    } catch (err) {
        error.value = err instanceof Error ? err.message : String(err)
    } finally {
        running.value = false
    }
}

function handleEvent(event: string, data: unknown): void {
    if (event === 'progress') {
        progress.value.push(data as ProgressNode)
        return
    }
    if (event === 'approval_required') {
        approval.value = data as ApprovalPayload
        return
    }
    if (event === 'report') {
        report.value = data as ReportPayload
        approval.value = null
        return
    }
    if (event === 'error') {
        error.value =
            typeof data === 'object' && data !== null && 'message' in data
                ? String((data as { message: unknown }).message)
                : '调研失败'
    }
}

async function decide(approved: boolean): Promise<void> {
    if (!approval.value) return
    try {
        await resumeResearch(approval.value.threadId, approved)
        approval.value = null
    } catch (err) {
        error.value = err instanceof Error ? err.message : String(err)
    }
}
</script>

<template>
  <main>
    <header>
      <h1>JD Deep Research Agent</h1>
      <p>输入目标公司与岗位，生成带引用来源的岗位调研报告。</p>
    </header>

    <section class="panel">
      <h3>调研目标</h3>
      <form @submit.prevent="onSubmit">
        <label>
          公司
          <input v-model="form.company" required placeholder="例如：字节跳动" />
        </label>
        <label>
          岗位
          <input v-model="form.jobTitle" required placeholder="例如：Agent 开发工程师" />
        </label>
        <label>
          简历文本
          <textarea v-model="form.resumeText" rows="6" required placeholder="粘贴简历要点（PII 会被脱敏后使用）" />
        </label>
        <button type="submit" class="primary" :disabled="running">
          {{ running ? '调研中…' : '开始调研' }}
        </button>
      </form>
      <p v-if="error" class="error">{{ error }}</p>
    </section>

    <ProgressTree :items="progress" />
    <ApprovalCard v-if="approval" :payload="approval" @decide="decide" />
    <ReportView :report="report" />
  </main>
</template>

<style>
body {
  margin: 0;
  background: #fff;
  color: #0f172a;
  font-family: Inter, "Noto Sans SC", system-ui, sans-serif;
}
main {
  max-width: 860px;
  margin: 0 auto;
  padding: 48px 24px 96px;
  display: grid;
  gap: 16px;
}
header h1 {
  margin: 0 0 8px;
  font-size: 28px;
}
header p {
  margin: 0;
  color: #64748b;
}
.panel {
  border: 1px solid #e2e8f0;
  padding: 16px;
}
form {
  display: grid;
  gap: 12px;
}
label {
  display: grid;
  gap: 6px;
  font-size: 14px;
  color: #334155;
}
input,
textarea {
  padding: 8px 10px;
  border: 1px solid #cbd5e1;
  font: inherit;
}
button.primary {
  justify-self: start;
  padding: 8px 18px;
  background: #2563eb;
  border: 1px solid #2563eb;
  color: #fff;
  cursor: pointer;
}
button.primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.error {
  margin: 12px 0 0;
  color: #b91c1c;
  font-size: 14px;
}
</style>
