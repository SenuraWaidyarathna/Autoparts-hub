import { parts, brands } from './catalogue.js'
import { limit, money, restore, search, setQuantity, storageKey, summary } from './store.js'

const get = id => document.getElementById(id)
const categories = [...new Set(parts.map(part => part.category))].sort()

function element(tag, text, className) {
  const node = document.createElement(tag)
  if (text !== undefined) node.textContent = text
  if (className) node.className = className
  return node
}

function button(text, action, label) {
  const node = element('button', text)
  node.type = 'button'
  if (label) node.setAttribute('aria-label', label)
  node.addEventListener('click', action)
  return node
}

function readCart() {
  try {
    return restore(localStorage.getItem(storageKey))
  } catch {
    get('storage-warning').hidden = false
    return new Map()
  }
}

let cart = readCart()
let timer
function announce(message) {
  clearTimeout(timer)
  get('notice').textContent = message
  timer = setTimeout(() => { get('notice').textContent = '' }, 2300)
}

function change(part, count, focusAction) {
  if (!setQuantity(cart, part.id, count)) {
    announce('Maximum quantity is ' + limit)
    return
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify([...cart]))
  } catch {
    get('storage-warning').hidden = false
  }
  renderCart()
  if (focusAction) {
    const target = get(part.id + focusAction)
    const next = target?.disabled ? get(part.id + 'minus') : target
    const fallback = get('items').querySelector('button') || get('cart').querySelector('button')
    const control = next || fallback
    control.focus()
  } else {
    announce(part.name + ' added · ' + count + ' in cart')
  }
}

function cartLine({ part, count, subtotal }) {
  const row = element('div', undefined, 'line')
  const heading = element('div', undefined, 'row')
  heading.append(element('strong', part.name), element('strong', money(subtotal)))
  const controls = element('div', undefined, 'controls')
  const adjust = (key, text, label, delta) => {
    const node = button(text, () => change(part, count + delta, key), label + ' ' + part.name + ' ' + part.id)
    node.id = part.id + key
    return node
  }
  const plus = adjust('plus', '+', 'Increase', 1)
  plus.disabled = count >= limit
  controls.append(adjust('minus', '−', 'Decrease', -1), element('span', count),
    plus, adjust('remove', 'Remove', 'Remove', -count))
  row.append(heading, element('small', part.id + ' · ' + money(part.price) + ' each'), controls)
  return row
}

function renderCart() {
  const { lines, units, total } = summary(cart)
  get('count').textContent = units
  get('total').textContent = money(total)
  get('items').replaceChildren(...lines.map(cartLine))
  if (!units) get('items').append(element('p', 'Your cart is empty.'))
  get('review').disabled = !units
  get('receipt').textContent = ''
  if (get('overview')) renderMetrics(units, total)
}

function card(part) {
  const tile = element('article', undefined, 'card')
  const foot = element('div', undefined, 'row')
  const add = button('+ Add', () => change(part, (cart.get(part.id) || 0) + 1),
    'Add ' + part.name + ' ' + part.id + ' to cart')
  add.className = 'add'
  foot.append(element('strong', money(part.price)), add)
  tile.append(element('small', part.category + ' · ' + part.id), element('h3', part.name), foot)
  return tile
}

function catalogue(form) {
  const { q, category, order } = form.elements
  for (const name of categories) category.add(new Option(name, name))
  const initial = new URLSearchParams(location.search).get('category')
  if (categories.includes(initial)) category.value = initial

  function filter() {
    const found = search(q.value, category.value, order.value)
    get('results').textContent = found.length
      ? found.length + (found.length === 1 ? ' part' : ' parts')
      : 'No parts found. Try a shorter search or clear the filters.'
    get('catalogue').replaceChildren(...found.map(card))
  }
  form.addEventListener('submit', event => { event.preventDefault(); filter() })
  form.addEventListener('input', filter)
  form.addEventListener('reset', () => queueMicrotask(filter))
  filter()
}

function renderMetrics(units, total) {
  const cards = [['Catalogue SKUs', parts.length], ['Categories', categories.length],
    ['Units in cart', units], ['Cart total', money(total)]]
  get('overview').replaceChildren(...cards.map(([label, value]) => {
    const tile = element('section', undefined, 'card')
    tile.append(element('small', label), element('h2', value))
    return tile
  }))
}

get('open-cart').addEventListener('click', () => get('cart').showModal())
get('review').addEventListener('click', () => {
  const { units, total } = summary(cart)
  get('receipt').textContent = 'Demo summary · ' + units + (units === 1 ? ' item' : ' items') +
    ' · ' + money(total) + '. No order was placed or payment taken.'
})
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) {
    cart = readCart()
    renderCart()
  }
})
window.addEventListener('pageshow', event => {
  if (event.persisted && get('storage-warning').hidden) {
    cart = readCart()
    renderCart()
  }
})
renderCart()

if (get('featured')) get('featured').append(...parts.slice(0, 8).map(card))
if (get('filters')) catalogue(get('filters'))
if (get('brands')) {
  for (const [name, ...models] of brands) {
    get('brands').append(button(name, () => {
      get('brand-name').textContent = name
      get('models').textContent = 'Example models include the ' + models.join(' and ') + '.'
      get('brand').showModal()
    }))
  }
}
if (get('breakdown')) {
  for (const name of categories) {
    const row = element('div', undefined, 'row')
    const link = element('a', name)
    link.href = 'parts.html?category=' + encodeURIComponent(name)
    row.append(link, element('strong', search('', name).length))
    get('breakdown').append(row)
  }
}
if (get('enquiry')) {
  get('enquiry').addEventListener('submit', event => {
    event.preventDefault()
    const { item, question } = event.currentTarget.elements
    const message = question.value.trim()
    get('preview').textContent = message
      ? 'Preview only · Nothing sent\n' + item.value.trim() + '\n' + message
      : 'Enter a question to see a preview.'
  })
}
