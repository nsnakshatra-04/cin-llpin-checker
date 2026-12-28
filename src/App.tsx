import { useMemo, useRef, useState } from 'react'
import { checkBatch } from './validation/batch'
import type { Batch, Row } from './validation/types'
import { Header } from './components/Header'
import { Example, sample } from './components/Example'
import { Icon } from './components/Icon'
import { Results } from './components/Results'
import styles from './App.module.css'

const placeholder = [sample, 'AAA-1234'].join('\n')
const examples = [placeholder, 'U62013MH2023PTC411571', 'AAA1234', 'U17110ZZ2020PTC000001'].join('\n')

export function App() {
  const [input, setInput] = useState('')
  const [batch, setBatch] = useState<Batch>()
  const [progress, setProgress] = useState<number>()
  const [error, setError] = useState(false)
  const active = useRef<AbortController | null>(null)
  const editor = useRef<HTMLTextAreaElement>(null)
  const count = useMemo(() => input.match(/\S[^\n]*/g)?.length ?? 0, [input])
  const busy = progress !== undefined
  const canCheck = count > 0 && !busy

  function change(text: string) {
    active.current?.abort()
    setProgress(undefined)
    setError(false)
    setBatch(undefined)
    setInput(text)
  }

  function selectLine({ line, start, original }: Row) {
    const box = editor.current
    if (!box) return
    box.focus()
    box.setSelectionRange(start, start + original.length)
    box.scrollTop = (line - 1) * parseFloat(getComputedStyle(box).lineHeight)
    box.scrollLeft = 0
    box.scrollIntoView({ block: 'center' })
  }

  async function run() {
    if (!canCheck) return
    const controller = new AbortController()
    active.current = controller
    setProgress(0)
    setError(false)
    setBatch(undefined)
    try {
      const result = await checkBatch(input, { signal: controller.signal, onProgress: setProgress })
      if (!controller.signal.aborted) setBatch(result)
    } catch {
      if (!controller.signal.aborted) setError(true)
    } finally {
      if (active.current === controller) setProgress(undefined)
    }
  }

  return (
    <>
      <Header />
      <main id="checker">
        <div className={styles.hero}>
          <section>
            <span className={styles.tag}>Free Tool · Search without sign-in</span>
            <h1>Check CINs and LLPINs <span>for free.</span></h1>
            <p className={styles.intro}>Paste one number per line to check its format. For companies, see listing status, state, incorporation year and company type.</p>

            <form onSubmit={event => { event.preventDefault(); void run() }}>
              <div className={styles.label}>
                <label htmlFor="numbers">CINs and LLPINs</label>
                <button type="button" onClick={() => {
                  change(count ? '' : examples)
                  editor.current?.focus()
                }}>
                  {count ? 'Clear' : <>Try examples <Icon name="arrow" size={14} /></>}
                </button>
              </div>
              <div className={styles.box}>
                <textarea id="numbers" aria-describedby="privacy" ref={editor} rows={5} wrap="off"
                  value={input} placeholder={placeholder} autoComplete="off" autoCorrect="off"
                  spellCheck={false} onChange={event => change(event.target.value)}
                  onPaste={event => {
                    const text = event.clipboardData.getData('text/plain')
                    // Replace a large selection in one operation instead of inserting
                    // thousands of lines through the browser's editing pipeline.
                    if (text.length < 10000) return
                    event.preventDefault()
                    const box = event.currentTarget
                    box.setRangeText(text.replace(/\r\n?/g, '\n'), box.selectionStart, box.selectionEnd, 'end')
                    change(box.value)
                  }}
                  onKeyDown={event => {
                    if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                      event.preventDefault()
                      void run()
                    }
                  }} />
                <div className={styles.actions}>
                  <span>{count.toLocaleString('en-IN')} {count === 1 ? 'entry' : 'entries'}</span>
                  <button className={styles.primary} disabled={!canCheck}>
                    {busy ? 'Checking…' : 'Check numbers'}
                  </button>
                </div>
              </div>
            </form>
            <p id="privacy" className={styles.note}><Icon name="lock" size={15} />
              Your list stays in this browser. A valid format doesn’t confirm MCA registration.</p>
            <div role="status" className={styles.progress}>
              {busy && `Processed ${progress.toLocaleString('en-IN')} lines…`}
              {batch && <span className={styles.srOnly}>{batch.counts.Valid} valid,
                {' '}{batch.counts.Invalid} invalid. Needs review — {batch.counts['Needs review']}.</span>}
            </div>
            {error && <p role="alert">The check couldn’t finish. Try a smaller list.</p>}
          </section>
          <Example />
        </div>
        {batch && <Results batch={batch} selectLine={selectLine} />}
      </main>
      <footer className={styles.footer}>Independent internship project for FileSure · Format checks only</footer>
    </>
  )
}
