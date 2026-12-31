import { useState } from 'react'
import { Download, Printer } from 'lucide-react'
import { AdminBadge } from '../AdminDialog.jsx'
import { formatINR } from '../../data/menu.js'
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  formatDateTime,
  tableLabel,
} from './format.js'
import { downloadInvoicePdf, printInvoice } from './invoicePdf.js'

export default function InvoicePreview({ invoice }) {
  const [isDownloading, setIsDownloading] = useState(false)
  const [error, setError] = useState('')

  if (!invoice) {
    return <div className="admin-empty">Select a bill to preview it here.</div>
  }

  const logoUrl = invoice.restaurant?.logoUrl || '/logo/aangan-logo-emerald-gold.png'
  const payment = invoice.payments?.[0]

  async function handleDownload() {
    setError('')
    setIsDownloading(true)
    try {
      await downloadInvoicePdf(invoice)
    } catch (err) {
      setError(err.message || 'Unable to download the PDF.')
    } finally {
      setIsDownloading(false)
    }
  }

  function handlePrint() {
    setError('')
    try {
      printInvoice(invoice)
    } catch (err) {
      setError(err.message || 'Unable to open the print view.')
    }
  }

  return (
    <div className="pos-invoice">
      <div className="pos-invoice__toolbar">
        <button type="button" className="admin-btn admin-btn--ghost admin-btn--xs" onClick={handlePrint}>
          <Printer size={14} /> Print
        </button>
        <button
          type="button"
          className="admin-btn admin-btn--primary admin-btn--xs"
          onClick={handleDownload}
          disabled={isDownloading}
        >
          <Download size={14} /> {isDownloading ? 'Preparing PDF...' : 'Download PDF'}
        </button>
      </div>
      {error && <div className="admin-alert admin-alert--error">{error}</div>}

      <article className="pos-invoice__paper">
        <header className="pos-invoice__head">
          <div>
            <img className="pos-invoice__logo" src={logoUrl} alt={invoice.restaurant?.name || 'AANGAN'} />
            <p className="pos-invoice__address">
              {[invoice.restaurant?.address, invoice.restaurant?.phone, invoice.restaurant?.email]
                .filter(Boolean)
                .join(' | ')}
            </p>
          </div>
          <div className="pos-invoice__meta">
            <span className="pos-invoice__eyebrow">Invoice</span>
            <strong>{invoice.invoiceNumber}</strong>
            <AdminBadge tone={INVOICE_STATUS_TONES[invoice.status] || 'amber'}>
              {INVOICE_STATUS_LABELS[invoice.status] || invoice.status}
            </AdminBadge>
          </div>
        </header>

        <div className="pos-invoice__details">
          <div>
            <span>Table</span>
            <strong>{tableLabel(invoice.table?.number)}</strong>
          </div>
          <div>
            <span>Session started</span>
            <strong>{formatDateTime(invoice.sessionStartedAt)}</strong>
          </div>
          <div>
            <span>Bill generated</span>
            <strong>{formatDateTime(invoice.createdAt)}</strong>
          </div>
          <div>
            <span>Order references</span>
            <strong>{(invoice.orders || []).map((order) => `#${order.reference}`).join(', ') || '-'}</strong>
          </div>
        </div>

        <div className="pos-invoice__table-wrap">
          <table className="pos-invoice__table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Qty</th>
                <th>Rate</th>
                <th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {(invoice.items || []).map((item) => (
                <tr key={item.id}>
                  <td>
                    <strong>{item.name}</strong>
                    {item.variantName && <span>{item.variantName}</span>}
                    {(item.addOns || []).length > 0 && (
                      <small>Add-ons: {item.addOns.map((addOn) => addOn.name).join(', ')}</small>
                    )}
                    {item.instructions && <small>Note: {item.instructions}</small>}
                  </td>
                  <td>{item.quantity}</td>
                  <td>{formatINR(item.unitPrice, true)}</td>
                  <td>{formatINR(item.lineTotal, true)}</td>
                </tr>
              ))}
              {(invoice.items || []).length === 0 && (
                <tr>
                  <td colSpan={4} className="pos-invoice__empty">
                    No line items on this bill.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="pos-invoice__summary">
          <div>
            <span>Subtotal</span>
            <span>{formatINR(invoice.subtotal, true)}</span>
          </div>
          <div>
            <span>Tax ({invoice.taxPercent ?? 0}%)</span>
            <span>{formatINR(invoice.taxAmount, true)}</span>
          </div>
          {Number(invoice.discountAmount || 0) > 0 && (
            <div>
              <span>Discount</span>
              <span>- {formatINR(invoice.discountAmount, true)}</span>
            </div>
          )}
          <div className="pos-invoice__grand">
            <span>Total</span>
            <strong>{formatINR(invoice.total, true)}</strong>
          </div>
        </div>

        <footer className="pos-invoice__foot">
          <span>
            {invoice.status === 'PAID'
              ? `Paid by ${PAYMENT_METHOD_LABELS[payment?.method] || payment?.method || 'recorded payment'}${invoice.paidAt ? ` on ${formatDateTime(invoice.paidAt)}` : ''}`
              : invoice.status === 'VOID'
                ? `Voided${invoice.voidedAt ? ` on ${formatDateTime(invoice.voidedAt)}` : ''}`
                : 'Payment outstanding'}
          </span>
          {invoice.voidReason && <span>Reason: {invoice.voidReason}</span>}
        </footer>
      </article>
    </div>
  )
}
