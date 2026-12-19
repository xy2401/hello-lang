import { fileURLToPath } from 'node:url';
import { demosBySource } from '../../../../scripts/docker-demo-configs.js';
import { readDemoEvidence } from '../../../../scripts/demo-evidence.js';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

interface DemoOutput {
  status: 'docker' | 'local' | 'snapshot' | 'unverified' | 'placeholder' | 'missing' | 'error';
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
