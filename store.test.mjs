import { bindEnquiry } from './enquiry.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { parts } from './catalogue.js'
import { limit, money, restore, search, setQuantity, summary } from './store.js'

test('each part has a distinct permanent SKU and a positive integer price', () => {
  assert.equal(new Set(parts.map(p => p.id)).size, parts.length)
  for (const part of parts) {
    assert.match(part.id, /^AP-\d{4}$/)
    assert.ok(Number.isSafeInteger(part.price) && part.price > 0)
  }
})

test('the catalogue and cart agree on prices previously stored in dollars', () => {
  for (const [id, price] of [['AP-1001', 15000], ['AP-1002', 4600],
    ['AP-1023', 98900], ['AP-1024', 55500]]) {
    assert.equal(search(id)[0].price, price)
    assert.equal(summary(new Map([[id, 1]])).total, price)
  }
  assert.equal(money(9200), 'LKR 9,200')
})

test('adding two filters, reloading, then removing the final line resets the total', () => {
  const cart = new Map()
  setQuantity(cart, 'AP-1002', 1)
  setQuantity(cart, 'AP-1002', 2)
  const saved = restore(JSON.stringify([...cart]))
  assert.equal(summary(saved).total, 9200)
  assert.equal(summary(saved).units, 2)
  assert.equal(summary(saved).lines.length, 1)
  setQuantity(saved, 'AP-1002', 0)
  assert.deepEqual(summary(saved), { lines: [], units: 0, total: 0 })
})

test('same-name timing belts stay separate', () => {
  const belts = search('timing belt')
  assert.equal(belts.length, 2)
  const cart = new Map(belts.map(p => [p.id, 1]))
  assert.equal(summary(cart).total, 23300)
  setQuantity(cart, 'AP-1015', 0)
  assert.equal(summary(cart).total, 14800)
})

test('invalid quantities and unknown SKUs cannot replace a valid selection', () => {
  const cart = new Map([['AP-1001', 2]])
  for (const bad of [-1, 0.5, '1', NaN, Infinity, limit + 1]) {
    assert.equal(setQuantity(cart, 'AP-1001', bad), false)
  }
  assert.equal(setQuantity(cart, 'made-up', 1), false)
  assert.deepEqual([...cart], [['AP-1001', 2]])
})

test('corrupt and legacy storage cannot stop startup', () => {
  for (const raw of [null, '{', '{}', 'true', '[null]', '[{"price":1}]']) {
    assert.equal(restore(raw).size, 0)
  }
})

test('restore ignores unknown products, forged prices and invalid counts', () => {
  const mixed = [['AP-1001', 1, 0], ['AP-1002', 2], ['AP-1003', -1], ['invalid', 2]]
  assert.equal(summary(restore(JSON.stringify(mixed))).total, 9200)
})

test('search supports words in any order, mixed case, spaces and empty results', () => {
  assert.equal(search('  FILTER  Oil ')[0].id, 'AP-1002')
  assert.equal(search('ap-1002', 'Brakes').length, 0)
  assert.equal(search('no such product').length, 0)
  assert.equal(search(' ').length, parts.length)
})

test('price sort preserves original ordering and respects category', () => {
  const original = parts.map(p => p.id)
  const low = search('', 'Brakes', 'low')
  assert.ok(low.length > 1 && low.every(p => p.category === 'Brakes'))
  assert.deepEqual(low.map(p => p.price), [15000, 26500, 29900])
  assert.deepEqual(search('', 'Brakes', 'high'), [...low].reverse())
  assert.deepEqual(parts.map(p => p.id), original)
})

test('each page has one copy of each shared control and its own page hook', () => {
  const hooks = { index: 'featured', parts: 'filters', brands: 'brands', contact: 'enquiry', admin: 'overview' }
  for (const [page, hook] of Object.entries(hooks)) {
    const html = readFileSync(new URL('./' + page + '.html', import.meta.url), 'utf8')
    const ids = [...html.matchAll(/ id="([^"]+)"/g)].map(m => m[1])
    assert.equal(new Set(ids).size, ids.length, page)
    for (const id of ['cart', 'items', 'review', 'total', 'receipt', 'open-cart', 'count',
      'notice', 'storage-warning', hook]) assert.ok(ids.includes(id), page + ' lacks ' + id)
    assert.match(html, /<script type="module" src="script\.js\?v=\d+"><\/script>/)
    assert.doesNotMatch(html, /mailto:|@gmail|data-price=/)
  }
})

test('enquiry preview handles the built-in item method and never submits', () => {
  const fields = { item: { value: ' AP-1002 ' }, question: { value: ' Two-pack? ' }, preview: {} }
  let submit
  let prevented = false
  bindEnquiry({
    elements: { item() {}, namedItem: id => fields[id] },
    addEventListener(type, callback) {
      assert.equal(type, 'submit')
      submit = callback
    }
  })
  submit({ preventDefault() { prevented = true } })
  assert.equal(prevented, true)
  assert.equal(fields.preview.textContent, 'Preview only · Nothing sent\nAP-1002\nTwo-pack?')
})
