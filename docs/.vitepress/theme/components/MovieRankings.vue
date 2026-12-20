<script setup lang="ts">
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { data } from '../data/movieRankings.data';

const selected = ref(0);
const current = computed(() => data.rankings[selected.value]);
const error = (value: number) => value === 0 ? '0' : value.toExponential(2);
</script>

<template>
  <section class="movie-compare" aria-label="电影排名核对">
    <div class="movie-pick">
      <label>语言与版本
        <select v-model="selected" aria-label="语言与版本">
          <option v-for="(item, i) in data.rankings" :key="item.file" :value="i">
            {{ item.name }} · {{ item.version }}
          </option>
        </select>
      </label>
      <a :href="withBase(current.link)">查看 {{ current.name }} 源码与原始输出 →</a>
    </div>
    <p aria-live="polite">{{ current.platform }} · {{ current.capturedAt.slice(0, 10) }} ·
      最大绝对误差 <strong>{{ error(current.error) }}</strong></p>
    <table>
      <thead><tr><th>电影键</th><th>电影</th><th>参考分数</th><th>{{ current.name }}</th><th>绝对误差</th></tr></thead>
      <tbody>
        <tr v-for="(film, i) in data.films" :key="film.key">
          <td>{{ film.key }}</td><td>{{ film.title }} ({{ film.year }})</td>
          <td data-label="参考分数">{{ film.score.toFixed(10) }}</td>
          <td :data-label="current.name">{{ current.scores[i].toFixed(10) }}</td>
          <td data-label="绝对误差">{{ error(Math.abs(film.score - current.scores[i])) }}</td>
        </tr>
      </tbody>
    </table>
    <details>
      <summary>{{ data.rankings.length }} 份程序的核对结果</summary>
      <table>
        <thead><tr><th>程序</th><th>版本</th><th>运行来源</th><th>最大绝对误差</th></tr></thead>
        <tbody>
          <tr v-for="item in data.rankings" :key="item.file">
            <td><a :href="withBase(item.link)">{{ item.name }}</a></td>
            <td>{{ item.version }}</td><td data-label="运行来源">{{ item.platform }}</td><td data-label="最大绝对误差">{{ error(item.error) }}</td>
          </tr>
        </tbody>
      </table>
      <p>向量文件 SHA-256 <code>{{ data.sha }}</code></p>
    </details>
  </section>
</template>

<style scoped>
.movie-compare { min-width: 0; font-variant-numeric: tabular-nums; container-type: inline-size; }
.movie-pick { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
.movie-pick label { display: flex; flex-wrap: wrap; align-items: center; gap: 10px; }
.movie-pick select { appearance: auto; border: 1px solid var(--vp-c-divider); border-radius: 6px; padding: 6px 10px; background: var(--vp-c-bg); color: var(--vp-c-text-1); }
.movie-pick select:focus-visible { outline: 2px solid var(--vp-c-brand-1); outline-offset: 3px; }
.movie-compare table { font-size: 0.875rem; white-space: nowrap; }
.movie-compare summary { color: var(--vp-c-brand-1); cursor: pointer; }
.movie-compare code { overflow-wrap: anywhere; }
@container (max-width: 640px) {
  .movie-compare thead { position: absolute; clip-path: inset(50%); width: 1px; height: 1px; overflow: hidden; }
  .movie-compare tbody { display: grid; gap: 10px; }
  .movie-compare tr { display: grid; grid-template-columns: auto 1fr; gap: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 9px; padding: 12px; }
  .movie-compare td { padding: 0; border: 0; white-space: normal; font-weight: 600; }
  .movie-compare td[data-label] { grid-column: 1 / -1; display: flex; justify-content: space-between; gap: 8px; font-weight: 400; }
  .movie-compare td[data-label]::before { content: attr(data-label); color: var(--vp-c-text-2); }
}
</style>
