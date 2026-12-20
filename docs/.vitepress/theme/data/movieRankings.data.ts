import fs from 'node:fs';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { languageExamples } from '../../../../scripts/example-config.js';
import { readExample } from '../../../../scripts/shared-capture/examples/record.mjs';
import { datasetFile } from '../../../../scripts/shared-capture/vectors/validation.mjs';
import { allLanguages } from './languageNavigation';

type Film = { key: number; title: string; year: number; score: number };
type Ranking = {
  name: string; file: string; link: string; version: string;
  scores: number[]; error: number; platform: string; capturedAt: string;
};
export declare const data: {
  films: Film[]; rankings: Ranking[]; sha: string; documents: number; distinct: number;
};

const root = fileURLToPath(new URL('../../../../', import.meta.url));
const languages = new Map(allLanguages.map(item => [item.id, item.name]));
const names: Record<string, string> = { c: 'C', cpp: 'C++', 'common-lisp': 'Common Lisp', scheme: 'Scheme', racket: 'Racket' };

export default {
  watch: ['../../../../demos/*/vectors/*', '../../../../demos/vectors/movie-reference.json'],
  load() {
    const ref = JSON.parse(fs.readFileSync(root + datasetFile, 'utf8'));
    const films: Film[] = ref.queries[0].top;
    const rankings: Ranking[] = [];
    for (const task of languageExamples.values()) {
      if (!task.dataset) continue;
      const result = readExample(root, task);
      assert(result && !result.sourceDirty && !result.toolDirty, 'Missing clean ranking for ' + task.sourceFile);
      const scores = result.output.trim().split(/\r?\n/).slice(1)
        .map((line: string) => Number(line.trim().split(/\s+/)[1]));
      const id = task.sourceFile.split('/')[1];
      const label = names[task.language] ?? languages.get(id);
      assert(label);
      const platform = result.execution === 'local-wsl' ? 'WSL' : 'GitHub Actions';
      rankings.push({
        name: label, version: task.version, file: task.sourceFile,
        link: '/products/' + id + '/vectors#' + (names[task.language] ? task.language : 'movies'),
        scores, error: Math.max(...films.map((film, i) => Math.abs(scores[i] - film.score))),
        platform: platform + ' · ' + (result.engine.name === 'podman' ? 'Podman' : 'Docker'), capturedAt: result.capturedAt,
      });
    }
    assert(rankings.length);
    return { films, rankings, sha: ref.dataset.sha256, documents: ref.documents, distinct: ref.films };
  },
};
