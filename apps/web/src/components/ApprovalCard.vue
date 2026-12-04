<script setup lang="ts">
import type { ApprovalPayload } from '../types'

defineProps<{ payload: ApprovalPayload }>()
const emit = defineEmits<{ decide: [approved: boolean] }>()
</script>

<template>
  <section class="panel">
    <h3>HITL 审批</h3>
    <p class="muted">请确认本次调研采用的来源，通过后生成最终报告。</p>
    <ul class="sources">
      <li v-for="source in payload.sources" :key="source.id">
        <code>[{{ source.id }}]</code>
        <span>{{ source.title }}</span>
        <a :href="source.url" target="_blank" rel="noopener noreferrer">原文</a>
      </li>
    </ul>
    <ol class="outline">
      <li v-for="(item, index) in payload.outline" :key="index">{{ item }}</li>
    </ol>
    <div class="actions">
      <button type="button" @click="emit('decide', false)">退回重写</button>
      <button type="button" class="primary" @click="emit('decide', true)">通过并生成</button>
    </div>
  </section>
</template>

<style scoped>
.panel {
  border: 1px solid #e2e8f0;
  padding: 16px;
}
.muted {
  color: #64748b;
  font-size: 14px;
}
.sources {
  list-style: none;
  margin: 0 0 12px;
  padding: 0;
}
.sources li {
  display: flex;
  gap: 8px;
  padding: 4px 0;
  font-size: 14px;
}
.outline {
  margin: 0 0 16px;
  padding-left: 20px;
  color: #334155;
  font-size: 14px;
}
.actions {
  display: flex;
  gap: 8px;
}
button {
  padding: 6px 14px;
  border: 1px solid #cbd5e1;
  background: #fff;
  cursor: pointer;
}
button.primary {
  background: #2563eb;
  border-color: #2563eb;
  color: #fff;
}
</style>
