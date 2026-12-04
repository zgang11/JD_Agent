<script setup lang="ts">
import type { ProgressNode } from '../types'

defineProps<{ items: ProgressNode[] }>()
</script>

<template>
  <section class="panel">
    <h3>调研进度</h3>
    <p v-if="items.length === 0" class="muted">尚未开始</p>
    <ol v-else class="tree">
      <li v-for="item in items" :key="item.id" :class="item.status">
        <span class="dot" />
        <span>{{ item.label }}</span>
      </li>
    </ol>
  </section>
</template>

<style scoped>
.panel {
  border: 1px solid #e2e8f0;
  padding: 16px;
}
.tree {
  list-style: none;
  margin: 0;
  padding: 0;
}
.tree li {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
  color: #334155;
}
.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #cbd5e1;
}
.running .dot {
  background: #2563eb;
}
.done .dot {
  background: #059669;
}
.failed .dot {
  background: #b91c1c;
}
.muted {
  color: #64748b;
  margin: 0;
}
</style>
