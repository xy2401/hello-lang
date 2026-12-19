interface ParsedOutput {
  output: string;
  timeMs?: number;
  exitCode: number;
  status: 'verified' | 'snapshot' | 'error' | 'missing';
}

const modules = import.meta.glob<string>('../../../../demos/**/*.out.txt', {
  query: '?raw', import: 'default', eager: true,
});

export function parseOutFile(relativeSourceFile: string): ParsedOutput {
  const raw = modules[`../../../../${relativeSourceFile}.out.txt`];
  if (!raw) {
    return {
      output: `(暂无 Docker 运行日志: ${relativeSourceFile})`,
      exitCode: -1,
      status: 'missing',
    };
  }

  const match = raw.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/);
  const metadata = match?.[1];
  const status = metadata?.match(/^status:\s*(verified|snapshot|error|missing)\s*$/m)?.[1];
  const timeMs = metadata?.match(/^timeMs:\s*(\d+)\s*$/m)?.[1];
  const exitCode = Number(metadata?.match(/^exitCode:\s*(-?\d+)\s*$/m)?.[1]);
  if (!match || !status || !Number.isInteger(exitCode)) {
    return {
      output: `(Docker 快照元数据不完整: ${relativeSourceFile})`,
      exitCode: -1,
      status: 'error',
    };
  }
  return {
    output: match[2].trim(),
    timeMs: timeMs === undefined ? undefined : Number(timeMs),
    exitCode,
    status: status as ParsedOutput['status'],
  };
}
