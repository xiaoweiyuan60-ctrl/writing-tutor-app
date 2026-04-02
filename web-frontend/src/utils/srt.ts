import type { ScriptCue } from '../types';

/** Parse SRT timestamp "00:01:02,345" or "00:01:02.345" to seconds */
function parseSrtTime(token: string): number {
  const t = token.trim().replace(',', '.');
  const m = t.match(/^(\d{2}):(\d{2}):(\d{2})[.,](\d{1,3})$/);
  if (!m) return 0;
  const h = Number(m[1]);
  const min = Number(m[2]);
  const s = Number(m[3]);
  const ms = Number(m[4].padEnd(3, '0'));
  return h * 3600 + min * 60 + s + ms / 1000;
}

/**
 * Minimal SRT parser: blocks separated by blank lines, cue index, time line, text (joined).
 */
export function parseSrtContent(content: string): ScriptCue[] {
  const normalized = content.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n\s*\n/);
  const cues: ScriptCue[] = [];

  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    if (lines.length < 2) continue;

    let i = 0;
    if (/^\d+$/.test(lines[0])) {
      i = 1;
    }

    const timeLine = lines[i];
    const timeMatch = timeLine.match(
      /(\d{2}:\d{2}:\d{2}[,.]\d{1,3})\s*-->\s*(\d{2}:\d{2}:\d{2}[,.]\d{1,3})/
    );
    if (!timeMatch) continue;

    const start = parseSrtTime(timeMatch[1]);
    const end = parseSrtTime(timeMatch[2]);
    const textLines = lines.slice(i + 1);
    const text = textLines.join('\n').replace(/\{[^}]*\}/g, '').trim();

    cues.push({
      id: crypto.randomUUID(),
      start: Math.round(start * 1000) / 1000,
      end: Math.round(end * 1000) / 1000,
      text,
    });
  }

  return cues.sort((a, b) => a.start - b.start);
}
