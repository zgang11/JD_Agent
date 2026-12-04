<script setup lang="ts">
import type { ReportPayload } from '../types'

defineProps<{ report: ReportPayload | null }>()
</script>

<template>
  <section v-if="report" class="panel">
    <h3>调研报告</h3>
    <p class="summary">{{ report.summary }}</p>
    <pre class="markdown">{{ report.markdown }}</pre>
  </section>
</template>

<style scoped>
.panel {
  border: 1px solid #e2e8f0;
  padding: 16px;
}
.summary {
  color: #334155;
  font-weight: 500;
}
.markdown {
  margin: 0;
  padding: 12px;
  background: #f8fafc;
  font-size: 13px;
  line-height: 1.6;
  overflow-x: auto;
  white-space: pre-wrap;
}
</style>
