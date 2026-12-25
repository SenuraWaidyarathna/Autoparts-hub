import { parts } from './catalogue.js'

const byId = new Map(parts.map(part => [part.id, part]))
const format = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })
export const money = amount => 'LKR ' + format.format(amount)
export const limit = 99
export const storageKey = 'autoparts-hub:cart:v2'

export function search(query = '', category = '', order = '') {
  const terms = query.trim().toLowerCase().split(/\s+/)
  const matches = parts.filter(part => {
    const text = [part.name, part.id, part.category].join(' ').toLowerCase()
    return (!category || part.category === category) && terms.every(term => text.includes(term))
  })
  if (order === 'low') matches.sort((a, b) => a.price - b.price)
  if (order === 'high') matches.sort((a, b) => b.price - a.price)
  return matches
}

// Accept only known SKUs and bounded quantities. Prices always come from the catalogue.
export function restore(raw) {
  const cart = new Map()
  try {
    const saved = JSON.parse(raw)
    if (!Array.isArray(saved)) return cart
    for (const row of saved) {
      if (!Array.isArray(row) || row.length !== 2) continue
      const [id, count] = row
      if (byId.has(id) && Number.isInteger(count) && count > 0 && count <= limit) {
        cart.set(id, count)
      }
    }
  } catch {
    // A damaged or missing saved cart should not prevent browsing.
  }
  return cart
}

export function setQuantity(cart, id, count) {
  if (!byId.has(id) || !Number.isInteger(count) || count < 0 || count > limit) return false
  if (count === 0) cart.delete(id)
  else cart.set(id, count)
  return true
}

export function summary(cart) {
  const lines = []
  let total = 0
  let units = 0
  for (const [id, count] of cart) {
    const part = byId.get(id)
    const subtotal = part.price * count
    lines.push({ part, count, subtotal })
    total += subtotal
    units += count
  }
  return { lines, total, units }
}
