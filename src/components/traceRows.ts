import type { Step } from '../engine/types';
import { stackChips, queueChips, linkedListChips } from './stepCaptionUtils';
import type { Chip } from './stepCaptionUtils';

export type TraceCell = { value: string; changed: boolean };

export type TraceRow = {
  step: number;
  line: number;
  lineText: string;
  cells: Record<string, TraceCell>;
};

export type TraceTable = {
  columns: string[];
  rows: TraceRow[];
};

const MISSING = '-';

function chipsForStep(step: Step): Chip[] {
  if (step.view.kind === 'stack') return stackChips(step);
  if (step.view.kind === 'queue') return queueChips(step);
  if (step.view.kind === 'linkedList') return linkedListChips(step);
  return [];
}

function normalizeValue(value: string | undefined): string {
  if (value === undefined || value === '' || value === 'null') return MISSING;
  return value;
}

export function shortenLine(text: string, maxLength = 40): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, Math.max(0, maxLength - 1)) + '…';
}

export function buildTraceRows(
  steps: readonly Step[],
  currentStep: number,
  pseudocode: readonly string[],
  maxLineLength = 40,
): TraceTable {
  if (steps.length === 0) return { columns: [], rows: [] };

  const clamped = Math.max(0, Math.min(currentStep, steps.length - 1));

  // collect columns from all steps so the layout stays stable as rows appear
  const columns: string[] = [];
  const seen = new Set<string>();
  for (const step of steps) {
    for (const chip of chipsForStep(step)) {
      if (!seen.has(chip.label)) {
        seen.add(chip.label);
        columns.push(chip.label);
      }
    }
  }

  const rows: TraceRow[] = [];
  let previous: Record<string, string> = {};

  for (let i = 0; i <= clamped; i++) {
    const step = steps[i];
    const chipMap: Record<string, string> = {};
    for (const chip of chipsForStep(step)) {
      chipMap[chip.label] = normalizeValue(chip.value);
    }

    const cells: Record<string, TraceCell> = {};
    for (const col of columns) {
      const value = chipMap[col] ?? MISSING;
      const changed = i > 0 && previous[col] !== value;
      cells[col] = { value, changed };
    }

    const line = step.codeLine;
    const rawLine = pseudocode[line - 1] ?? '';
    rows.push({
      step: i + 1,
      line,
      lineText: shortenLine(rawLine, maxLineLength),
      cells,
    });

    previous = {};
    for (const col of columns) previous[col] = cells[col].value;
  }

  return { columns, rows };
}
