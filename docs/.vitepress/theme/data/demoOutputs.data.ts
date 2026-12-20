import { fileURLToPath } from 'node:url';
import { demosBySource } from '../../../../scripts/docker-demo-configs.js';
import { readDemoEvidence } from '../../../../scripts/demo-evidence.js';

const root = fileURLToPath(new URL('../../../../', import.meta.url));

interface DemoOutput {
  status: 'container' | 'snapshot' | 'unverified' | 'placeholder' | 'missing' | 'error';
  execution?: 'local-wsl' | 'github-actions';
  engine?: { name: 'podman' | 'docker'; version: string; rootless: boolean | null };
  reviewId?: string;
  imageId?: string;
  imageRef?: string;
  workflowUrl?: string | null;
  sourceRepository?: string;
  sourceSha?: string;
  sourceDirty?: boolean | null;
  toolSha?: string;
  toolDirty?: boolean | null;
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
  watch: [
    '../../../../demos/**/*', '../../../../scripts/csharp-demo.csproj',
    '../../../../.env.versions', '../../../../support/docker/python-basic.json',
    '../../../../support/capture/java/*.json', '../../../public/docker-data/java/{versions,import-lock}.json',
    '../../../public/docker-data/java/runs/*/{manifest,examples}.json',
  ],
  load() {
    return Object.fromEntries([...demosBySource.keys()].map(source => [source, readDemoEvidence(root, source)]));
  },
};
