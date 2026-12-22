// Datastar is loaded via CDN in index.html - the npm package is no longer published
// See: https://github.com/starfederation/datastar/issues/742
import 'https://cdn.jsdelivr.net/gh/starfederation/datastar@1.0.0-RC.8/bundles/datastar.js'
import '@styles/main.css'

// Listens on the document so it also covers comments loaded later
document.addEventListener('click', async (event) => {
  const button = (event.target as Element).closest<HTMLButtonElement>('.copy-link')
  const label = button?.querySelector('.copy-link__label')
  if (!button || !label) return

  try {
    await navigator.clipboard.writeText(new URL(button.value, location.origin).href)
    label.textContent = 'Copied'
  } catch {
    label.textContent = 'Copy failed'
  }
  label.classList.remove('sr-only')
  setTimeout(() => {
    label.textContent = 'Copy link'
    label.classList.add('sr-only')
  }, 2000)
})

// The CSS applies a setting right away, the cookie makes the server remember it
document.querySelector('#settings')?.addEventListener('change', (event) => {
  const { name, value } = event.target as HTMLInputElement
  document.cookie = `${name}=${value}; path=/; max-age=31536000; samesite=lax`
})
