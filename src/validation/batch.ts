import { decode, indiaYear } from './decode'
import type { Batch } from './types'

interface BatchOptions {
  currentYear?: number
  signal?: AbortSignal
  onProgress?: (processedLines: number) => void
}

export async function checkBatch(input: string, options: BatchOptions = {}): Promise<Batch> {
  const { currentYear = indiaYear(), signal, onProgress } = options
  const batch: Batch = { rows: [], counts: { Valid: 0, Invalid: 0, 'Needs review': 0 } }
  signal?.throwIfAborted()

  // Iterate instead of allocating an array of every line before the first yield.
  let line = 0
  for (const match of input.matchAll(/([^\r\n]*)(?:\r\n?|\n|$)/g)) {
    if (!match[0]) break
    line++
    const original = match[1]!
    if (/\S/.test(original)) {
      const result = decode(original, currentYear)
      batch.counts[result.status]++
      batch.rows.push({ line, start: match.index, original, ...result })
    }
    if (line % 500 === 0 && match.index + match[0].length < input.length) {
      onProgress?.(line)
      await new Promise(resolve => setTimeout(resolve, 0))
      signal?.throwIfAborted()
    }
  }
  onProgress?.(line)
  return batch
}
