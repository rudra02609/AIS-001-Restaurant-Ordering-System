import { tableLabel } from './format.js'

function money(value) {
  return `Rs. ${Number(value || 0).toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;')
}

function dateLabel(iso) {
  if (!iso) return '-'
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function logoHref(invoice) {
  const url = invoice?.restaurant?.logoUrl || '/logo/aangan-logo-emerald-gold.png'
  if (/^(https?:|data:)/.test(url)) return url
  return `${window.location.origin}${url.startsWith('/') ? '' : '/'}${url}`
}

function paidMethod(invoice) {
  const payment = invoice.payments?.[0]
  return payment?.method ? payment.method : '-'
}

function itemDescription(item, compact = false) {
  const parts = []
  if (compact) {
    parts.push(`${item.quantity} x ${item.name}${item.variantName ? ` (${item.variantName})` : ''} - ${money(item.lineTotal)}`)
    if (item.addOns?.length) parts.push(`  + ${item.addOns.map((addOn) => addOn.name).join(', ')}`)
    if (item.instructions) parts.push(`  Note: ${item.instructions}`)
    return parts
  }
  const lines = [item.variantName ? `${item.name} (${item.variantName})` : item.name]
  if (item.addOns?.length) {
    lines.push(
      `Add-ons: ${item.addOns
        .map((addOn) => `${addOn.name} (${money(addOn.price)})`)
        .join(', ')}`,
    )
  }
  if (item.instructions) lines.push(`Note: ${item.instructions}`)
  return lines
}

async function loadImageData(url) {
  try {
    const response = await fetch(url)
    if (!response.ok) return null
    const blob = await response.blob()
    if (!blob.type.startsWith('image/')) return null
    const format = blob.type.includes('png') ? 'PNG' : 'JPEG'
    return await new Promise((resolve) => {
      const reader = new FileReader()
      reader.onload = () => resolve({ dataUrl: reader.result, format })
      reader.onerror = () => resolve(null)
      reader.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export async function downloadInvoicePdf(invoice) {
  if (!invoice) throw new Error('Invoice data is unavailable.')
  const { jsPDF } = await import('jspdf')
  const doc = new jsPDF({ unit: 'pt', format: 'a4' })
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 40
  const right = pageWidth - margin

  const logo = await loadImageData(logoHref(invoice))
  if (logo) {
    try {
      doc.addImage(logo.dataUrl, logo.format, margin, 32, 132, 44)
    } catch {
      doc.setFont('helvetica', 'bold')
      doc.setFontSize(18)
      doc.setTextColor(16, 56, 40)
      doc.text(invoice.restaurant?.name || 'AANGAN', margin, 58)
    }
  } else {
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(18)
    doc.setTextColor(16, 56, 40)
    doc.text(invoice.restaurant?.name || 'AANGAN', margin, 58)
  }

  doc.setFont('helvetica', 'bold')
  doc.setFontSize(9)
  doc.setTextColor(170, 126, 58)
  doc.text('INVOICE', right, 44, { align: 'right' })
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(18)
  doc.setTextColor(20, 46, 36)
  doc.text(invoice.invoiceNumber || '-', right, 66, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(8.5)
  doc.setTextColor(106, 114, 106)
  doc.text(`Status: ${invoice.status}`, right, 81, { align: 'right' })

  let y = 96
  doc.setDrawColor(222, 227, 220)
  doc.line(margin, y, right, y)
  y += 18

  doc.setFontSize(9)
  doc.setTextColor(52, 64, 57)
  const contact = [invoice.restaurant?.phone, invoice.restaurant?.email].filter(Boolean).join('  |  ')
  if (invoice.restaurant?.address) doc.text(invoice.restaurant.address, margin, y)
  if (contact) doc.text(contact, margin, y + 13)

  doc.setFont('helvetica', 'bold')
  doc.setTextColor(106, 114, 106)
  doc.text('TABLE', right, y, { align: 'right' })
  doc.text('DATE', right, y + 16, { align: 'right' })
  doc.text('TAX', right, y + 32, { align: 'right' })
  doc.setFont('helvetica', 'normal')
  doc.setTextColor(35, 48, 40)
  doc.text(tableLabel(invoice.table?.number), right, y + 8, { align: 'right' })
  doc.text(dateLabel(invoice.createdAt), right, y + 24, { align: 'right' })
  doc.text(`${Number(invoice.taxPercent || 0)}%`, right, y + 40, { align: 'right' })

  y += 58
  doc.setDrawColor(222, 227, 220)
  doc.line(margin, y, right, y)
  y += 22

  const colDesc = margin
  const colQty = 332
  const colRate = 388
  const colAmount = right

  function drawTableHead() {
    doc.setFillColor(243, 247, 242)
    doc.rect(margin, y - 14, right - margin, 22, 'F')
    doc.setFont('helvetica', 'bold')
    doc.setFontSize(7.5)
    doc.setTextColor(106, 114, 106)
    doc.text('ITEM', colDesc + 6, y)
    doc.text('QTY', colQty, y, { align: 'right' })
    doc.text('RATE', colRate, y, { align: 'right' })
    doc.text('AMOUNT', colAmount - 6, y, { align: 'right' })
    y += 22
  }

  function ensureSpace(height) {
    if (y + height <= pageHeight - 80) return
    doc.addPage()
    y = 54
    drawTableHead()
  }

  drawTableHead()
  const items = invoice.items || []
  items.forEach((item) => {
    const descLines = itemDescription(item).flatMap((line) =>
      doc.splitTextToSize(line, 252),
    )
    const rowHeight = Math.max(24, descLines.length * 11 + 11)
    ensureSpace(rowHeight)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(8.5)
    doc.setTextColor(35, 48, 40)
    descLines.forEach((line, index) => {
      doc.text(String(line), colDesc + 6, y + 4 + index * 11)
    })
    doc.text(String(item.quantity), colQty, y + 4, { align: 'right' })
    doc.text(money(item.unitPrice), colRate, y + 4, { align: 'right' })
    doc.text(money(item.lineTotal), colAmount - 6, y + 4, { align: 'right' })
    y += rowHeight
    doc.setDrawColor(238, 241, 236)
    doc.line(margin, y - 4, right, y - 4)
  })

  if (items.length === 0) {
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(9)
    doc.setTextColor(106, 114, 106)
    doc.text('No line items available.', margin + 6, y + 6)
    y += 26
  }

  y += 18
  ensureSpace(128)
  const summaryX = right - 6
  doc.setFontSize(9)
  doc.setTextColor(70, 82, 75)
  doc.setFont('helvetica', 'normal')
  doc.text('Subtotal', right - 156, y)
  doc.text(money(invoice.subtotal), summaryX, y, { align: 'right' })
  y += 16
  doc.text(`Tax (${Number(invoice.taxPercent || 0)}%)`, right - 156, y)
  doc.text(money(invoice.taxAmount), summaryX, y, { align: 'right' })
  y += 16
  if (Number(invoice.discountAmount || 0) > 0) {
    doc.text('Discount', right - 156, y)
    doc.text(`- ${money(invoice.discountAmount)}`, summaryX, y, { align: 'right' })
    y += 16
  }
  doc.setDrawColor(190, 199, 190)
  doc.line(right - 210, y - 2, right, y - 2)
  y += 15
  doc.setFont('helvetica', 'bold')
  doc.setFontSize(13)
  doc.setTextColor(20, 46, 36)
  doc.text('TOTAL', right - 156, y)
  doc.text(money(invoice.total), summaryX, y, { align: 'right' })
  y += 26

  doc.setFontSize(8.5)
  doc.setTextColor(70, 82, 75)
  doc.setFont('helvetica', 'normal')
  doc.text(
    `Payment: ${invoice.status === 'PAID' ? `Paid by ${paidMethod(invoice)}` : invoice.status === 'VOID' ? 'Voided' : 'Outstanding'}`,
    margin,
    y,
  )
  if (invoice.paidAt) {
    doc.text(`Paid at: ${dateLabel(invoice.paidAt)}`, margin, y + 14)
    y += 14
  }
  if (invoice.status === 'VOID' && invoice.voidReason) {
    doc.text(`Void reason: ${invoice.voidReason}`, margin, y + 14)
  }

  const pageCount = doc.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    doc.setPage(page)
    doc.setFont('helvetica', 'normal')
    doc.setFontSize(7.5)
    doc.setTextColor(140, 148, 140)
    doc.text(`${invoice.restaurant?.name || 'AANGAN'}  |  Thank you for dining with us`, margin, pageHeight - 36)
    doc.text(`Page ${page} of ${pageCount}`, right, pageHeight - 36, { align: 'right' })
  }

  doc.save(`invoice-${invoice.invoiceNumber || 'bill'}.pdf`)
}

export function printInvoice(invoice) {
  if (!invoice) throw new Error('Invoice data is unavailable.')
  const rows = (invoice.items || [])
    .map((item) => {
      const desc = itemDescription(item, true)
        .map((line) => `<div class="item-desc">${escapeHtml(line)}</div>`)
        .join('')
      return `<tr><td>${desc}</td><td class="num">${escapeHtml(item.quantity)}</td><td class="num">${escapeHtml(money(item.unitPrice))}</td><td class="num">${escapeHtml(money(item.lineTotal))}</td></tr>`
    })
    .join('')

  const html = `<!doctype html>
<html><head><meta charset="utf-8"><title>${escapeHtml(invoice.invoiceNumber || 'Invoice')}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; padding: 26px 30px; font-family: Arial, Helvetica, sans-serif; color: #1f2e26; font-size: 12px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; gap: 24px; border-bottom: 1px solid #d9dfd8; padding-bottom: 16px; }
  .logo { width: 150px; height: auto; object-fit: contain; }
  .brand { font-size: 21px; font-weight: 700; color: #103828; }
  .muted { color: #6c756c; font-size: 11px; line-height: 1.5; }
  .invoice-meta { text-align: right; }
  .invoice-meta h1 { margin: 0 0 2px; font-size: 12px; letter-spacing: 0.14em; color: #aa7e3a; }
  .invoice-meta strong { display: block; font-size: 22px; color: #143025; }
  .details { display: flex; justify-content: space-between; gap: 24px; margin: 16px 0; }
  .details div { line-height: 1.6; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th { background: #f3f7f2; color: #6a726a; font-size: 10px; letter-spacing: 0.08em; text-align: left; padding: 8px; border-bottom: 1px solid #d9dfd8; }
  td { padding: 9px 8px; border-bottom: 1px solid #eef1ec; vertical-align: top; }
  .num { text-align: right; white-space: nowrap; }
  .item-desc { line-height: 1.45; }
  .totals { width: 260px; margin: 18px 0 0 auto; }
  .totals div { display: flex; justify-content: space-between; padding: 4px 0; color: #4b564f; }
  .totals .grand { border-top: 1px solid #bec7be; margin-top: 6px; padding-top: 9px; font-size: 16px; font-weight: 700; color: #143025; }
  .foot { margin-top: 26px; padding-top: 12px; border-top: 1px solid #d9dfd8; color: #7f887f; font-size: 10px; display: flex; justify-content: space-between; }
  @media print { body { padding: 10mm; } }
</style></head>
<body>
  <div class="top">
    <div>
      <img class="logo" src="${escapeHtml(logoHref(invoice))}" alt="${escapeHtml(invoice.restaurant?.name || 'AANGAN')}" />
      <div class="muted">${escapeHtml(invoice.restaurant?.address || '')}<br>${escapeHtml([invoice.restaurant?.phone, invoice.restaurant?.email].filter(Boolean).join(' | '))}</div>
    </div>
    <div class="invoice-meta">
      <h1>INVOICE</h1>
      <strong>${escapeHtml(invoice.invoiceNumber || '-')}</strong>
      <div class="muted">${escapeHtml(invoice.status || '')}</div>
    </div>
  </div>
  <div class="details">
    <div><strong>Table ${escapeHtml(tableLabel(invoice.table?.number))}</strong><br><span class="muted">${escapeHtml(dateLabel(invoice.createdAt))}</span></div>
    <div class="muted">Tax: ${escapeHtml(invoice.taxPercent ?? 0)}%<br>Payment: ${escapeHtml(invoice.status === 'PAID' ? `Paid by ${paidMethod(invoice)}` : invoice.status === 'VOID' ? 'Voided' : 'Outstanding')}</div>
  </div>
  <table>
    <thead><tr><th>Item</th><th class="num">Qty</th><th class="num">Rate</th><th class="num">Amount</th></tr></thead>
    <tbody>${rows || '<tr><td colspan="4" class="muted">No line items available.</td></tr>'}</tbody>
  </table>
  <div class="totals">
    <div><span>Subtotal</span><span>${escapeHtml(money(invoice.subtotal))}</span></div>
    <div><span>Tax (${escapeHtml(invoice.taxPercent ?? 0)}%)</span><span>${escapeHtml(money(invoice.taxAmount))}</span></div>
    ${Number(invoice.discountAmount || 0) > 0 ? `<div><span>Discount</span><span>- ${escapeHtml(money(invoice.discountAmount))}</span></div>` : ''}
    <div class="grand"><span>Total</span><span>${escapeHtml(money(invoice.total))}</span></div>
  </div>
  <div class="foot"><span>${escapeHtml(invoice.restaurant?.name || 'AANGAN')} | Thank you for dining with us</span><span>${escapeHtml(invoice.paidAt ? `Paid ${dateLabel(invoice.paidAt)}` : '')}</span></div>
</body></html>`

  const iframe = document.createElement('iframe')
  iframe.setAttribute('aria-hidden', 'true')
  iframe.style.position = 'fixed'
  iframe.style.right = '0'
  iframe.style.bottom = '0'
  iframe.style.width = '0'
  iframe.style.height = '0'
  iframe.style.border = '0'
  document.body.appendChild(iframe)
  const frameDoc = iframe.contentWindow?.document
  if (!frameDoc) {
    iframe.remove()
    throw new Error('Unable to open the print view.')
  }
  frameDoc.open()
  frameDoc.write(html)
  frameDoc.close()
  const cleanup = () => {
    setTimeout(() => iframe.remove(), 1000)
  }
  iframe.onload = () => {
    const target = iframe.contentWindow
    if (!target) {
      iframe.remove()
      return
    }
    target.focus()
    target.print()
    cleanup()
  }
  setTimeout(() => {
    if (document.body.contains(iframe) && !iframe.contentWindow?.document?.readyState) iframe.remove()
  }, 30000)
}
