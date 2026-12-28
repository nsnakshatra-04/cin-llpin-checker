export type Status = 'Valid' | 'Invalid' | 'Needs review'

export interface Issue {
  severity: 'error' | 'review'
  field: 'format' | 'length' | 'listing' | 'industry' | 'state' | 'year'
    | 'companyType' | 'registration' | 'prefix' | 'separator' | 'serial'
  message: string
}

export interface Result {
  identifier: string
  status: Status
  issues: Issue[]
  entity: 'Company' | 'LLP' | null
  listing?: 'Listed' | 'Unlisted'
  industry?: string
  stateCode?: string
  state?: string
  year?: number
  typeCode?: string
  companyType?: string
  registration?: string
}

export interface Row extends Result {
  line: number
  start: number
  original: string
}

export interface Batch {
  rows: Row[]
  counts: Record<Status, number>
}
