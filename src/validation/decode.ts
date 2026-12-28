import { companyTypes, states } from './reference/codes'
import type { Issue, Result } from './types'

const yearInIndia = new Intl.DateTimeFormat('en-IN', {
  year: 'numeric',
  timeZone: 'Asia/Kolkata',
})

export function indiaYear(date = new Date()): number {
  return Number(yearInIndia.format(date))
}

type Fields = Omit<Result, 'identifier' | 'status' | 'issues'>

const multipleEntries = /^(?:[A-Z]{3}-\d{4}|[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6})[\s,;]+(?:[A-Z]{3}-\d{4}|[LU]\d{5})/i

function describeCharacter(char: string) {
  if (/[\s\p{Cf}\p{Cc}]/u.test(char)) {
    const code = char.charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')
    return `an invisible character (U+${code})`
  }
  return `“${char}”`
}

const segmentNames = {
  industry: 'Industry code',
  state: 'State code',
  year: 'Incorporation year',
  companyType: 'Company type',
  registration: 'Registration number',
}

function parseCin(id: string, currentYear: number, issues: Issue[]): Fields {
  const fields: Fields = { entity: 'Company' }

  function check(field: keyof typeof segmentNames, start: number, end: number) {
    const digits = field !== 'state' && field !== 'companyType'
    const value = id.slice(start - 1, end)
    const bad = value.search(digits ? /[^0-9]/ : /[^A-Z]/)
    if (bad === -1) return value

    const expected = digits ? 'a digit' : 'a letter A–Z'
    issues.push({
      field, severity: 'error',
      message: `${segmentNames[field]} position ${start + bad} must be ${expected}. Found ${describeCharacter(value[bad]!)}.`,
    })
  }

  if (id[0] === 'L') fields.listing = 'Listed'
  else if (id[0] === 'U') fields.listing = 'Unlisted'
  else issues.push({
    field: 'listing', severity: 'error',
    message: `Position 1 must be L (listed) or U (unlisted). Found “${id[0]}”.`,
  })

  fields.industry = check('industry', 2, 6)
  fields.stateCode = check('state', 7, 8)
  if (fields.stateCode) {
    fields.state = states[fields.stateCode]
    if (!fields.state) issues.push({
      field: 'state', severity: 'review',
      message: `Unrecognised state code ${fields.stateCode} at positions 7–8.`,
    })
  }

  const year = check('year', 9, 12)
  if (year) {
    const value = Number(year)
    if (!value || value > currentYear) {
      issues.push({
        field: 'year', severity: 'error',
        message: value ? `Incorporation year ${year} is later than ${currentYear}.`
          : 'Incorporation year cannot be 0000.',
      })
    } else {
      fields.year = value
      // 1850 is a review threshold, not an official validity cutoff.
      if (value < 1850) issues.push({
        field: 'year', severity: 'review',
        message: `Check the unusually early incorporation year ${year}.`,
      })
    }
  }

  fields.typeCode = check('companyType', 13, 15)
  if (fields.typeCode) {
    fields.companyType = companyTypes[fields.typeCode]
    if (!fields.companyType) issues.push({
      field: 'companyType', severity: 'review',
      message: `Unrecognised company type ${fields.typeCode} at positions 13–15.`,
    })
  }
  fields.registration = check('registration', 16, 21)
  if (!fields.listing && !fields.industry && !fields.year) fields.entity = null
  return fields
}

function parseLlpin(id: string, issues: Issue[]): Fields {
  const separator = id.indexOf('-')
  const prefix = id.slice(0, separator < 0 ? 3 : separator)
  if (!/^[A-Z]{3}$/.test(prefix)) issues.push({
    field: 'prefix', severity: 'error',
    message: `LLPIN positions 1–3 must be letters A–Z. Found “${prefix}”.`,
  })
  if (separator < 0) issues.push({
    field: 'separator', severity: 'error',
    message: 'Use a hyphen (-) at position 4, as in AAA-1234.',
  })
  // Avoid treating the first digit as a separator when the hyphen is missing.
  const serialStart = separator >= 0 ? separator + 1 : /\d/.test(id.charAt(3)) ? 3 : 4
  const serial = id.slice(serialStart)
  if (!/^[0-9]{4}$/.test(serial)) issues.push({
    field: 'serial', severity: 'error',
    message: `Expected four digits after the hyphen. Found “${serial}”.`,
  })
  return { entity: issues.length ? null : 'LLP' }
}

export function decode(input: string, currentYear = indiaYear()): Result {
  const trimmed = input.trim()
  // Oversized input cannot be valid. Avoid allocating a second uppercase copy.
  const id = trimmed.length > 21 ? trimmed : trimmed.replace(/[a-z]+/g, s => s.toUpperCase())
  const issues: Issue[] = []
  let fields: Fields = { entity: null }
  const cinPrefix = /^[LU]\d/.test(id)

  if (id.length >= 17 && multipleEntries.test(id)) {
    issues.push({
      field: 'format', severity: 'error',
      message: 'Multiple identifiers found. Paste them one per line.',
    })
  } else if (id.length > 12 && /^[A-Z]{3}-/i.test(id)) {
    issues.push({
      field: 'serial', severity: 'error',
      message: `Expected four digits after the LLPIN hyphen. Received ${id.length - 4} characters.`,
    })
  } else if (id.length === 21) {
    fields = parseCin(id, currentYear, issues)
  } else if (id.length <= 12 && (id.includes('-') || /^[A-Z]{3}\d/.test(id)
      || (id.length === 8 && !cinPrefix))) {
    fields = parseLlpin(id, issues)
  } else if (cinPrefix || id.length >= 16) {
    issues.push({
      field: 'length', severity: 'error',
      message: `Expected 21 characters for a CIN. Received ${id.length}.`,
    })
  } else {
    issues.push({
      field: 'format', severity: 'error',
      message: 'Enter a 21-character CIN or an LLPIN like AAA-1234.',
    })
  }

  const status = issues.some(issue => issue.severity === 'error')
    ? 'Invalid' : issues.length ? 'Needs review' : 'Valid'
  return { identifier: id, ...fields, status, issues }
}
