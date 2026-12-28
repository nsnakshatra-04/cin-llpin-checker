import { Fragment, useEffect, useMemo, useRef, useState } from 'react'
import type { Batch, Row } from '../validation/types'
import { Icon } from './Icon'
import styles from './Results.module.css'

const pageSize = 25
const filters = ['All', 'Valid', 'Invalid', 'Needs review'] as const
const icons = { Valid: 'check', Invalid: 'close', 'Needs review': 'alert' } as const
const labels = ['Entity', 'Listing', 'State', 'Year', 'Company type']
const columns = ['Line', 'CIN / LLPIN', 'Status', ...labels]

function details(row: Row) {
  if (row.entity === 'LLP') return ['LLP', 'N/A', 'Not encoded', 'Not encoded', 'N/A']
  return [
    row.entity,
    row.listing,
    row.state ?? (row.stateCode && `Unknown (${row.stateCode})`),
    row.year,
    row.companyType ?? (row.typeCode && `Unknown (${row.typeCode})`),
  ]
}

interface Props {
  batch: Batch
  selectLine: (row: Row) => void
}

export function Results({ batch, selectLine }: Props) {
  const [filter, setFilter] = useState<typeof filters[number]>('All')
  const [page, setPage] = useState(0)
  const title = useRef<HTMLHeadingElement>(null)
  const rows = useMemo(() => filter === 'All' ? batch.rows
    : batch.rows.filter(row => row.status === filter), [batch, filter])
  const start = page * pageSize
  const visible = rows.slice(start, start + pageSize)
  const counts = { All: batch.rows.length, ...batch.counts }

  useEffect(() => {
    title.current?.focus({ preventScroll: true })
    title.current?.scrollIntoView({ block: 'start' })
  }, [batch, page])

  return <section className={styles.results} aria-label="Check results">
    <h2 tabIndex={-1} ref={title}>Results</h2>
    <div className={styles.filters} role="group" aria-label="Filter by status">
      {filters.map(key => <button key={key} aria-pressed={key === filter}
        onClick={() => { setFilter(key); setPage(0) }}>
        {key} <strong>{counts[key].toLocaleString('en-IN')}</strong>
      </button>)}
    </div>
    <p className={styles.info} role="status">
      {rows.length ? `Showing ${start + 1}–${start + visible.length} of ${rows.length.toLocaleString('en-IN')}. Select a line number to edit it.`
        : `No results for “${filter}”.`}
    </p>
    {visible.length > 0 && <div className={styles.frame}>
      <table role="table" aria-label="Decoded identifiers">
        <thead role="rowgroup"><tr role="row">
          {columns.map(label =>
            <th scope="col" role="columnheader" key={label}>{label}</th>)}
        </tr></thead>
        <tbody role="rowgroup">
          {visible.map(row => <Fragment key={row.line}>
            <tr role="row" className={styles.entry}>
              <td role="cell"><button aria-label={`Edit line ${row.line}`} onClick={() => selectLine(row)}>
                <span className={styles.mobile}>Line </span>{row.line}
              </button></td>
              <td role="cell" className={styles.number}><code>
                {row.identifier.length > 40 ? row.identifier.slice(0, 37) + '…' : row.identifier}
              </code></td>
              <td role="cell" aria-describedby={row.issues.length ? `issues-${row.line}` : undefined}>
                <span className={styles.badge} data-status={row.status}>
                  <Icon name={icons[row.status]} size={14} />{row.status}
                </span>
              </td>
              {details(row).map((value, i) => <td role="cell" className={styles.detail} key={labels[i]}>
                <span aria-hidden="true" className={styles.mobile}>{labels[i]}</span>
                <span>{value ?? '—'}</span>
              </td>)}
            </tr>
            {row.issues.length > 0 && <tr role="row" className={styles.issues}>
              <td role="cell" colSpan={columns.length} id={`issues-${row.line}`}>
                {row.issues.map(issue => <p key={issue.field} data-severity={issue.severity}>{issue.message}</p>)}
              </td>
            </tr>}
          </Fragment>)}
        </tbody>
      </table>
    </div>}
    {rows.length > pageSize && <nav className={styles.pages} aria-label="Result pages">
      <button disabled={!page} onClick={() => setPage(page - 1)}>Previous</button>
      <span>Page {page + 1} of {Math.ceil(rows.length / pageSize)}</span>
      <button disabled={start + pageSize >= rows.length} onClick={() => setPage(page + 1)}>Next</button>
    </nav>}
  </section>
}
