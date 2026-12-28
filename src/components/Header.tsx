import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'
import styles from './Header.module.css'

const site = 'https://www.filesure.in'

export function Header() {
  const [expanded, setExpanded] = useState(false)
  const [tools, setTools] = useState(false)
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const toolsButton = useRef<HTMLButtonElement>(null)

  function close() {
    setExpanded(false)
    setTools(false)
  }

  useEffect(() => {
    if (!expanded && !tools) return
    function outside(event: PointerEvent) {
      if (!header.current?.contains(event.target as Node)) close()
    }
    document.addEventListener('pointerdown', outside)
    return () => document.removeEventListener('pointerdown', outside)
  }, [expanded, tools])

  return (
    <header ref={header} className={styles.header}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) close() }}
      onKeyDown={event => {
        if (event.key !== 'Escape') return
        if (tools) {
          setTools(false)
          toolsButton.current?.focus()
        } else if (expanded) {
          close()
          toggle.current?.focus()
        }
      }}>
      <div className={styles.bar}>
        <a href={site}><img src="/filesure.png" width="136" height="20" alt="FileSure" /></a>
        <button ref={toggle} className={styles.toggle} aria-label="Navigation" aria-expanded={expanded}
          onClick={() => { setExpanded(!expanded); setTools(false) }}>
          <Icon name={expanded ? 'close' : 'menu'} size={22} />
        </button>
        <nav className={expanded ? styles.open : undefined} aria-label="FileSure">
          <a href={site + '/api-platform'}>Developers</a>
          <div className={styles.tools}>
            <button ref={toolsButton} aria-expanded={tools} onClick={() => setTools(!tools)}>
              Free Tools <Icon name="down" size={14} />
            </button>
            {tools && <div className={styles.menu}>
              <a href="#checker" aria-current="page" onClick={close}>CIN and LLPIN Checker</a>
              <a href={site + '/tools/compliance-check'}>Compliance Check</a>
              <a href={site + '/xbrl-viewer'}>XBRL Viewer</a>
            </div>}
          </div>
          <a href={site + '/pricing'}>Pricing</a>
          <a className={styles.search} href={site + '/search'}><Icon name="search" /> Search</a>
          <a className={styles.start} href={site}>Visit FileSure</a>
        </nav>
      </div>
    </header>
  )
}
