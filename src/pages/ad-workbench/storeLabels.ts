// The generated workbench replaces sections (including dropdowns and dialogs) on each route.
// Edit display text only, never the embedded scripts, form values or store data.
const pictogram = /(?:\p{Regional_Indicator}{2}|\p{Extended_Pictographic})(?:\uFE0F|\p{Emoji_Modifier})?(?:\u200D\p{Extended_Pictographic}\uFE0F?)*[ \t]*/gu
const keepSymbol = /^[◀▶↗↩⬇⬆]$/u
const statusColors: Record<string, string> = { '🔴': '#b42332', '🟡': '#966000', '🟢': '#087969' }

function cleanText(node: Node) {
  const label = node.parentElement
  const text = node.nodeValue
  if (!text || !label || !/\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(text)) return
  if (label.closest('script, style, textarea, [contenteditable], option:not([value])')) return

  // Preserve the quick switcher's product status without the colored emoji.
  const status = statusColors[Array.from(text)[0]!]
  if (status && label.matches('#topProdSel option')) label.style.color = status
  const clean = text.replace(pictogram, (match) => {
    const symbol = match.trimEnd().replace('\uFE0F', '')
    if (keepSymbol.test(symbol)) return match.replace('\uFE0F', '')
    if (symbol === '⚠') return '注意：'
    if (symbol === '🔒') return '需解锁 · '
    return ''
  })
  if (clean !== text) node.nodeValue = clean
}

export function cleanStoreLabels(doc: Document) {
  function scan(root: Node) {
    if (root.nodeType === Node.TEXT_NODE) return cleanText(root)
    const walk = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT)
    while (walk.nextNode()) cleanText(walk.currentNode)
  }

  scan(doc.body)
  const observer = new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'characterData') cleanText(change.target)
      else change.addedNodes.forEach(scan)
    }
  })
  observer.observe(doc.body, { childList: true, subtree: true, characterData: true })
  doc.defaultView?.addEventListener('pagehide', () => observer.disconnect(), { once: true })
}
