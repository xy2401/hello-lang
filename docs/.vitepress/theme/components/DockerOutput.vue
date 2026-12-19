<template>
  <div class="hw-console">
    <!-- Compact Minimalist Metadata Bar -->
    <div class="hw-console-header">
      <div class="header-left">
        <span
          :class="['hw-tag-docker', `status-${parsedData.status}`]"
          @click="copyDockerCmd"
          :title="copied ? '已复制 Docker 命令！' : '点击复制本地一键复现 Docker 命令'"
        >
          <span>{{ statusLabel }}</span>
          <span class="icon-holder">{{ copied ? '✓' : '📋' }}</span>
        </span>
        <span class="image-tag">
          <code>{{ image }}</code>
        </span>
      </div>
      <div class="header-right">
        <span class="exec-time" v-if="parsedData.timeMs">⏱️ {{ parsedData.timeMs }}ms</span>
        <span :class="['status-badge', statusBadgeClass]">
          {{ exitCodeLabel }}
        </span>
      </div>
    </div>

    <!-- Terminal Stdout Console -->
    <div class="console-output">
      <pre><code>{{ parsedData.output }}</code></pre>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { parseOutFile } from '../data/outputsHelper';
import { demoCommand, demosBySource } from '../../../../scripts/docker-demo-configs.js';

const props = defineProps<{
  image: string;
  sourceFile: string;
}>();

const copied = ref(false);

const parsedData = computed(() => parseOutFile(props.sourceFile));

const statusLabel = computed(() => {
  if (parsedData.value.status === 'verified') return '🐳 Docker Verified';
  if (parsedData.value.status === 'error') return '❌ Docker Failed';
  if (parsedData.value.status === 'missing') return '⚠️ Missing Output';
  return '📸 Unverified Snapshot';
});

const statusBadgeClass = computed(() => {
  if (parsedData.value.status !== 'verified') return 'neutral';
  return parsedData.value.exitCode === 0 ? 'success' : 'error';
});

const exitCodeLabel = computed(() => {
  return parsedData.value.status === 'verified'
    ? `Exit Code: ${parsedData.value.exitCode}`
    : 'Not verified';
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

.hw-tag-docker.status-snapshot,
.hw-tag-docker.status-missing {
  color: #fbbf24;
  border-color: rgba(251, 191, 36, 0.35);
  background: rgba(251, 191, 36, 0.12);
}

.hw-tag-docker.status-error {
  color: #f87171;
  border-color: rgba(248, 113, 113, 0.35);
  background: rgba(248, 113, 113, 0.12);
}

.icon-holder {
  display: inline-block;
  width: 1.4em;
  text-align: center;
  font-size: 0.85rem;
  opacity: 0.85;
  transition: opacity 0.2s ease;
}

.hw-tag-docker:hover .icon-holder {
  opacity: 1;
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
  align-items: center;
  gap: 10px;
}

.exec-time {
  color: #9ca3af;
  font-family: 'Fira Code', monospace;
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
