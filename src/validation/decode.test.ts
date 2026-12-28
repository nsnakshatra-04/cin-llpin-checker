import { describe, expect, it } from 'vitest'
import research from '../../validation.md?raw'
import { decode, indiaYear } from './decode'
import { companyTypes, states } from './reference/codes'

describe('CIN', () => {
  it('decodes the assignment example without losing leading zeroes', () => {
    expect(decode('  l17110mh1973plc019786 ')).toEqual({
      identifier: 'L17110MH1973PLC019786', status: 'Valid', issues: [],
      entity: 'Company', listing: 'Listed', industry: '17110',
      stateCode: 'MH', state: 'Maharashtra', year: 1973,
      typeCode: 'PLC', companyType: 'Public limited company', registration: '019786',
    })
  })

  it('preserves historical years and treats listing and company type independently', () => {
    expect(decode('L99999MH1863PLC000002')).toMatchObject({
      status: 'Valid', year: 1863, registration: '000002',
    })
    expect(decode('U00123TG1985PLC012449')).toMatchObject({
      status: 'Valid', listing: 'Unlisted', state: 'Telangana', industry: '00123',
    })
  })

  // Read documented examples independently of the runtime lookup tables.
  const examples = research.split('\n').flatMap(line => {
    const [, name, codes, links] = line.split('|').map(s => s.trim())
    if (!name || !codes || !links?.includes('[`')) return []
    return Array.from(links.matchAll(/\[\`([LU]\w{20})\`\]/g), (match, index) =>
      ({ id: match[1]!, name, code: codes.split(', ')[index] }))
  })

  it('covers every documented geographic code exactly once', () => {
    expect(examples).toHaveLength(43)
    expect(new Set(examples.map(e => e.name)).size).toBe(36)
    expect(examples.map(e => e.code).sort()).toEqual(Object.keys(states).sort())
  })

  it.each(examples)('maps $id to $name', ({ id, name, code }) => {
    expect(decode(id, 2026)).toMatchObject({ status: 'Valid', state: name, stateCode: code })
  })

  const types = Array.from(research.matchAll(/^\| ([A-Z]{3}) \| ([^|\r\n]+) \|/gm),
    m => [m[1]!, m[2]!] as const)
  it('covers all twelve company types', () => {
    expect(types).toHaveLength(12)
    expect(types.map(([code]) => code).sort()).toEqual(Object.keys(companyTypes).sort())
  })
  it.each(types)('maps %s to %s', (code, label) => {
    expect(decode(`U17110MH2020${code}000001`)).toMatchObject({
      status: 'Valid', companyType: label, typeCode: code,
    })
  })

  it('reports all six independently malformed fields in order', () => {
    const result = decode('X17O10M119O3P1C01A786')
    expect(result.status).toBe('Invalid')
    expect(result.issues.map(i => i.field)).toEqual([
      'listing', 'industry', 'state', 'year', 'companyType', 'registration',
    ])
    expect(result.issues[3]?.message).toContain('11')
  })

  it('reviews unknown codes and keeps reliable fields', () => {
    const result = decode('U17110ZZ2020XYZ000001')
    expect(result).toMatchObject({
      status: 'Needs review', stateCode: 'ZZ', typeCode: 'XYZ', year: 2020,
    })
    expect(result.issues.map(i => i.field)).toEqual(['state', 'companyType'])
    expect(result.state).toBeUndefined()
    expect(result.companyType).toBeUndefined()
  })

  it('retains review issues even when an error takes precedence', () => {
    const result = decode('U17110Z12020XYZ000001')
    expect(result.status).toBe('Invalid')
    expect(result.issues.map(i => i.severity)).toEqual(['error', 'review'])
  })

  it.each(['L17110MH1973PLC01978', 'L17110MH1973PLC0197860'])('checks width first for %s', id => {
    const result = decode(id)
    expect(result.issues).toHaveLength(1)
    expect(result.issues[0]?.message).toContain(`Received ${id.length}`)
  })

  it.each([
    ['0000', 'Invalid'], ['1849', 'Needs review'], ['1850', 'Valid'],
    ['2026', 'Valid'], ['2027', 'Invalid'],
  ])('checks year %s', (year, status) => {
    expect(decode(`U17110MH${year}PLC000001`, 2026).status).toBe(status)
  })

  it('changes year at midnight in India', () => {
    expect(indiaYear(new Date('2026-12-31T18:29:59Z'))).toBe(2026)
    expect(indiaYear(new Date('2026-12-31T18:30:00Z'))).toBe(2027)
  })
})

describe('LLPIN and malformed input', () => {
  it.each(['AAA-1234 BBB-2345', 'L17110MH1973PLC019786,AAA-1234', 'AAA-1234;BBB-2345'])(
    'identifies multiple entries on a single line in %s', input => {
      expect(decode(input).issues[0]?.message).toContain('one per line')
    },
  )

  it.each([13, 21, 10000])('identifies an oversized LLPIN of length %i', length => {
    const result = decode('AAA-' + '1'.repeat(length - 4))
    expect(result.status).toBe('Invalid')
    expect(result.issues[0]?.message).toContain('four digits')
    expect(result.issues[0]?.message.length).toBeLessThan(100)
  })

  it.each(['\u200B', '\t', ' '])('identifies an invisible character at position 11', char => {
    const issue = decode(`L17110MH19${char}3PLC019786`).issues[0]
    expect(issue?.message).toMatch(/position 11.*U\+[0-9A-F]{4}/)
  })

  it.each(['AAA-1234', 'AAB-8737', 'LAA-0123', 'UAA-9999', '  aaa-0123  '])('recognises %s', id => {
    expect(decode(id)).toEqual({
      status: 'Valid', entity: 'LLP', identifier: id.trim().toUpperCase(), issues: [],
    })
  })

  it.each(['AAA1234', 'AAA–1234', 'AAA 1234'])('identifies the separator in %s', id => {
    expect(decode(id).issues.map(i => i.field)).toEqual(['separator'])
  })

  it('identifies both malformed segments', () => {
    expect(decode('AA1-12O4').issues.map(i => i.field)).toEqual(['prefix', 'serial'])
  })

  it.each(['AA-1234', 'AAAA-1234'])('avoids blaming a correct serial in %s', id => {
    expect(decode(id).issues.map(i => i.field)).toEqual(['prefix'])
  })

  it('names the affected field and position in a CIN', () => {
    expect(decode('L17110MH19O3PLC019786').issues[0]?.message).toContain('Incorporation year position 11')
  })

  it.each(['', 'x', '12345678', 'AAA-123', 'AAA-12345', 'AAA-１２３４', 'ıAA-1234',
    'AAA-1 23', 'AAA-1234 BBB-2345', 'U17110MH1973P C019786'])('rejects %s', id => {
    expect(decode(id).status).toBe('Invalid')
  })
})
