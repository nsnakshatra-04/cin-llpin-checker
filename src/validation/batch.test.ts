import { expect, it } from 'vitest'
import { checkBatch } from './batch'

it('skips blank lines and preserves mixed endings, whitespace and duplicates', async () => {
  const input = '\r\n aaa-1234 \r \nAAA-1234\r\nAAA-1234'
  const { rows } = await checkBatch(input)
  expect(rows.map(r => r.line)).toEqual([2, 4, 5])
  expect(rows.map(r => r.start)).toEqual([2, 15, 25])
  for (const row of rows) {
    expect(input.slice(row.start, row.start + row.original.length)).toBe(row.original)
  }
  expect(rows[0]?.original).toBe(' aaa-1234 ')
  expect(rows.every(r => r.identifier === 'AAA-1234')).toBe(true)
})

it('returns no results for blank input', async () => {
  expect(await checkBatch(' \t\r\n\n')).toEqual({
    rows: [], counts: { Valid: 0, Invalid: 0, 'Needs review': 0 },
  })
})

it('keeps totals and source lines across 10,000 entries', async () => {
  const progress: number[] = []
  const input = ['AAA-1234', 'AAA1234', 'U17110ZZ2020XYZ000001', 'U62013MH2023PTC411571']
    .join('\n').concat('\n').repeat(2500)
  const { rows, counts } = await checkBatch(input, { onProgress: n => progress.push(n) })
  expect(counts).toEqual({ Valid: 5000, Invalid: 2500, 'Needs review': 2500 })
  expect(rows).toHaveLength(10000)
  expect(rows.at(-1)).toMatchObject({ line: 10000, identifier: 'U62013MH2023PTC411571' })
  expect(progress.length).toBeGreaterThan(1)
  expect(progress.at(-1)).toBe(10000)
})

it('keeps a long line intact without copying it into the error message', async () => {
  const line = 'x'.repeat(1_000_000)
  const { rows } = await checkBatch(line + '\nAAA-1234')
  expect(rows[0]?.original).toBe(line)
  expect(rows[0]?.status).toBe('Invalid')
  expect(rows[0]?.issues[0]?.message.length).toBeLessThan(100)
  expect(rows[1]?.status).toBe('Valid')
})

it('can cancel a superseded batch between chunks', async () => {
  const controller = new AbortController()
  await expect(checkBatch('AAA-1234\n'.repeat(1000), {
    signal: controller.signal,
    onProgress: () => controller.abort(),
  })).rejects.toMatchObject({ name: 'AbortError' })
})
