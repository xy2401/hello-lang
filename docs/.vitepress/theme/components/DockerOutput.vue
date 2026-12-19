<template>
  <div class="hw-console">
    <!-- Compact Minimalist Metadata Bar -->
    <div class="hw-console-header">
      <div class="header-left">
        <span :class="['status-badge', statusBadgeClass]">{{ statusLabel }}</span>
        <span class="image-tag">复现镜像 <code>{{ image }}</code></span>
      </div>
      <div class="header-right">
        <span v-if="parsedData.timeMs !== undefined">耗时 {{ parsedData.timeMs }} ms</span>
        <span v-if="parsedData.exitCode !== undefined">退出码 {{ parsedData.exitCode }}</span>
        <button v-if="copyableDockerCmd" type="button" class="hw-tag-docker" @click="copyDockerCmd">
          {{ copied ? '✓ 已复制' : '复制 Docker 命令' }}
        </button>
      </div>
    </div>

    <p class="evidence-note" v-if="parsedData.message">{{ parsedData.message }}</p>
    <details v-if="parsedData.runtime" class="evidence-note">
      <summary>采集信息</summary>
      <div>采集时间 {{ parsedData.capturedAt }}</div>
      <div>{{ parsedData.status === 'docker' ? '镜像 ID' : '运行环境' }} <code>{{ parsedData.runtime }}</code></div>
    </details>
    <div class="console-output" v-if="parsedData.output">
      <pre><code>{{ parsedData.output }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { data } from '../data/demoOutputs.data';
import { demoCommand, demosBySource } from '../../../../scripts/docker-demo-configs.js';

const props = defineProps<{
  image: string;
  sourceFile: string;
}>();

const copied = ref(false);

const parsedData = computed(() => data[props.sourceFile]);
const statusLabel = computed(() => ({
  docker: 'Docker 实测通过',
  local: '本机实测通过',
  snapshot: '历史快照',
  unverified: '来源待核验',
  placeholder: '未采集 · 占位记录',
  missing: '待采集',
  error: '执行或核验失败',
})[parsedData.value.status]);

const statusBadgeClass = computed(() => {
  if (parsedData.value.status === 'error') return 'error';
  return ['docker', 'local'].includes(parsedData.value.status) ? 'success' : 'neutral';
});

const copyableDockerCmd = computed(() => {
  const demo = demosBySource.get(props.sourceFile);
  return demo ? demoCommand(demo, '$(pwd)') : '';
});

async function copyDockerCmd() {
  if (!copyableDockerCmd.value) return;
  try {
    await navigator.clipboard.writeText(copyableDockerCmd.value);
    copied.value = true;
    setTimeout(() => {
      copied.value = false;
    }, 2000);
  } catch (err) {
    console.error('Failed to copy Docker command:', err);
  }
}
</script>

<style scoped>
.hw-console {
  background: rgba(9, 13, 22, 0.85);
  backdrop-filter: blur(12px);
  border: 1px solid rgba(99, 102, 241, 0.2);
  border-radius: 8px;
  padding: 0.85rem 1rem;
  margin: 1rem 0;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.4);
}

.hw-console-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 0.6rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
  font-size: 0.8rem;
}

.header-left {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.hw-tag-docker {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.2) 0%, rgba(56, 189, 248, 0.1) 100%);
  color: #38bdf8;
  border: 1px solid rgba(56, 189, 248, 0.3);
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  user-select: none;
  transition: all 0.2s ease;
}

.hw-tag-docker:hover {
  background: linear-gradient(135deg, rgba(14, 165, 233, 0.35) 0%, rgba(56, 189, 248, 0.25) 100%);
  border-color: #38bdf8;
  color: #fff;
  transform: translateY(-1px);
}

.image-tag code {
  color: #a7f3d0;
  background: rgba(16, 185, 129, 0.12);
  padding: 2px 8px;
  border-radius: 4px;
  font-family: 'Fira Code', monospace;
}

.header-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.header-right, .image-tag, .evidence-note {
  color: #cbd5e1;
  overflow-wrap: anywhere;
}

.hw-console .evidence-note {
  font-size: 0.85rem;
  margin: 0.5rem 0 0;
  background: transparent;
  padding: 0;
  border: 0;
}

.status-badge {
  padding: 2px 8px;
  border-radius: 4px;
  font-weight: 600;
  font-size: 0.75rem;
}

.status-badge.success {
  background: rgba(16, 185, 129, 0.15);
  color: #34d399;
  border: 1px solid rgba(52, 211, 153, 0.3);
}

.status-badge.error {
  background: rgba(239, 68, 68, 0.15);
  color: #f87171;
  border: 1px solid rgba(248, 113, 113, 0.3);
}

.status-badge.neutral {
  background: rgba(148, 163, 184, 0.12);
  color: #cbd5e1;
  border: 1px solid rgba(148, 163, 184, 0.3);
}

.console-output {
  margin-top: 0.5rem;
  background: var(--lang-deep-surface);
  border: 1px solid #1e293b;
  border-radius: 6px;
  padding: 10px 14px;
  overflow-x: auto;
}

.console-output pre {
  margin: 0;
  color: #38bdf8;
  font-family: 'Fira Code', 'Cascadia Code', Consolas, monospace;
  font-size: 0.875rem;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-all;
}
</style>
