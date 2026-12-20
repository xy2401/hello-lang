import { fileURLToPath } from 'node:url';
import { demosBySource } from '../../../../scripts/docker-demo-configs.js';
import { readDemoEvidence } from '../../../../scripts/demo-evidence.js';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

interface DemoOutput {
  status: 'container' | 'snapshot' | 'unverified' | 'placeholder' | 'missing' | 'error';
  execution?: 'local-wsl' | 'github-actions';
  engine?: { name: 'podman' | 'docker'; version: string; rootless: boolean };
  imageId?: string;
  imageRef?: string;
  workflowUrl?: string | null;
  sourceRepository?: string;
  sourceSha?: string;
  sourceDirty?: boolean;
  toolSha?: string;
  toolDirty?: boolean;
  command?: string;
  stderr?: string;
  output: string;
  message?: string;
  exitCode?: number;
  timeMs?: number;
  capturedAt?: string;
  runtime?: string;
}

export declare const data: Record<string, DemoOutput>;
export default {
  watch: ['../../../../demos/**/*'],
  load() {
    return Object.fromEntries([...demosBySource.keys()].map(source => [source, readDemoEvidence(root, source)]));
  },
};
