// Use namedItem because "item" is also a method on HTMLFormControlsCollection.
export function bindEnquiry(form) {
  const field = name => form.elements.namedItem(name)
  form.addEventListener('submit', event => {
    event.preventDefault()
    const partName = field('item').value.trim()
    const message = field('question').value.trim()
    field('preview').textContent = message
      ? 'Preview only · Nothing sent\n' + partName + '\n' + message
      : 'Enter a question to see a preview.'
  })
}
