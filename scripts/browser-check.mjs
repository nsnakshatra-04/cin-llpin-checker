import assert from 'node:assert/strict'
import { setTimeout as pause } from 'node:timers/promises'
import { chromium } from 'playwright-core'
import { preview } from 'vite'

const channel = process.env.BROWSER_CHANNEL || 'chrome'
const demo = process.argv.includes('--demo')
// Pause only at presentation checkpoints, outside the timed batch check.
const show = (ms = 1000) => demo ? pause(ms) : undefined
const server = await preview({ preview: { host: '127.0.0.1', port: 0 } })
let browser

try {
  browser = await chromium.launch({ channel, headless: !demo })
  const page = await browser.newPage()
  const errors = []
  const requests = []
  page.setDefaultTimeout(10000)
  page.on('pageerror', error => errors.push(error.message))
  page.on('response', r => { if (!r.ok()) errors.push(r.url()) })
  await page.goto(server.resolvedUrls.local[0], { waitUntil: 'networkidle' })
  await page.addScriptTag({ path: 'node_modules/axe-core/axe.min.js' })
  page.on('request', request => requests.push(request.url()))

  const button = name => page.getByRole('button', { name, exact: true })
  const check = button('Check numbers')
  const input = page.getByRole('textbox', { name: 'CINs and LLPINs' })
  const selected = () => input.evaluate(box => box.value.slice(box.selectionStart, box.selectionEnd))
  const resize = width => page.setViewportSize({ width, height: 800 })

  async function scan(name) {
    const problems = await page.evaluate(async () => {
      const { violations } = await window.axe.run()
      return violations.map(v => [v.id, v.nodes.map(n => n.failureSummary)])
    })
    assert.deepEqual(problems, [], name)
    console.log('Accessibility scan passed:', name)
  }

  await input.waitFor()
  assert(await check.isDisabled())
  await scan('empty form')
  await show(1400)
  await input.fill(' \n\t ')
  await input.press('Control+Enter')
  assert(await check.isDisabled())
  assert.equal(await page.getByRole('table').count(), 0)
  await button('Try examples').click()
  await show(1600)
  await check.click()
  await button('All 5').waitFor()
  assert.equal(await page.locator('h2:focus').textContent(), 'Results')
  await scan('desktop examples')
  await show(2300)
  await resize(320)
  await scan('mobile examples')
  await show(1500)
  await button('Invalid 1').click()
  await show(1600)
  await button('Edit line 4').click()
  assert.equal(await selected(), 'AAA1234')
  await show()
  await page.keyboard.type('AAA-1234', { delay: demo ? 80 : 0 })
  await show(700)
  assert.equal(await page.locator('table').count(), 0)
  await input.press('Control+Enter')
  await button('Valid 4').waitFor()
  await show(1200)
  await button('Invalid 0').click()
  await page.getByText(/No results for/).waitFor()
  await show(800)
  await button('Clear').click()
  assert(await check.isDisabled())

  await button('Navigation').click()
  await show(500)
  await button('Free Tools').click()
  await page.getByText('XBRL Viewer').waitFor()
  await show(800)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  assert(await button('Free Tools').isHidden())

  // Use synthetic paste events to avoid reading or replacing the user's clipboard.
  async function paste(text) {
    await input.evaluate((box, value) => {
      const data = new DataTransfer()
      data.setData('text/plain', value)
      box.select()
      box.dispatchEvent(new ClipboardEvent('paste', {
        clipboardData: data, bubbles: true, cancelable: true,
      }))
    }, text)
  }

  await paste('x'.repeat(1000000) + '\nU17110DN2020FTC019786\nU17110ZZ2020XYZ000001\nAAA-1234')
  await check.click()
  await button('All 4').waitFor()
  await show(1200)
  assert((await page.locator('tbody code').first().innerText()).length <= 40)
  for (const width of [320, 375, 390, 520, 768, 850, 851, 1024, 1050, 1051, 1280, 1440]) {
    await resize(width)
    const overflow = await page.evaluate(() =>
      [...document.querySelectorAll('html, main, header, section, aside, table, td, table > tbody')]
        .filter(el => el.clientWidth && el.scrollWidth > el.clientWidth + 1)
        .map(el => el.tagName))
    assert.deepEqual(overflow, [], `Overflow at ${width}px`)
    await show(300)
  }
  await resize(375)
  const batch = 'AAA-1234\r\nU17110ZZ2020PTC000001\r\nAAA1234\r\nL17110MH1973PLC019786\r\n'.repeat(2500)
  await paste(batch)
  await show(1200)
  const start = performance.now()
  await check.click()
  await button('All 10,000').waitFor()
  console.log('10,000 rows, click to visible totals (ms):', Math.round(performance.now() - start))
  assert.equal(await page.locator('tbody code').count(), 25)
  await scan('paginated mobile results')
  await show(1800)
  await button('Next').click()
  await button('Edit line 26').waitFor()
  await show(800)
  await button('Invalid 2,500').click()
  await button('Edit line 3').waitFor()
  await show(1100)
  await button('Next').click()
  await show(800)
  await button('Edit line 103').click()
  assert.equal(await selected(), 'AAA1234')
  await show(1200)
  if (demo) {
    await resize(1280)
    await page.getByRole('heading', { name: 'Results', exact: true }).evaluate(el => el.scrollIntoView())
    await show(2200)
  }
  assert.deepEqual(requests, [], 'Unexpected network request during checks')
  assert.deepEqual(errors, [])
  console.log('Browser checks passed:', channel, browser.version())
} finally {
  await browser?.close()
  await server.close()
}
