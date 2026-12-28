import { decode } from '../validation/decode'
import { Icon } from './Icon'
import styles from './Example.module.css'

export const sample = 'L17110MH1973PLC019786'
const example = decode(sample)

export function Example() {
  return (
    <aside className={styles.card} aria-label="Example result">
      <h2>Example result</h2>
      <div className={styles.valid}><Icon name="check" size={18} /> Valid CIN</div>
      <code>{sample}</code>
      <dl>
        <div><dt>Entity</dt><dd>{example.entity}</dd></div>
        <div><dt>Listing</dt><dd>{example.listing}</dd></div>
        <div><dt>State</dt><dd>{example.state}</dd></div>
        <div><dt>Incorporated</dt><dd>{example.year}</dd></div>
        <div><dt>Company type</dt><dd>{example.companyType}</dd></div>
      </dl>
      <p>LLPINs identify partnerships but don’t encode a state or incorporation year.</p>
    </aside>
  )
}
