import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { RefreshCw, Search } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import {
  closeTableSession,
  getAdminInvoice,
  listAdminInvoices,
  recordAdminInvoicePayment,
  voidAdminInvoice,
} from '../api/admin.js'
import { formatINR } from '../data/menu.js'
import InvoicePreview from './pos/InvoicePreview.jsx'
import { useAdminPolling } from './pos/useAdminPolling.js'
import {
  INVOICE_STATUS_LABELS,
  INVOICE_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  formatDateTime,
} from './pos/format.js'

const statusFilters = ['ALL', 'UNPAID', 'PAID', 'VOID']
const paymentMethods = ['CASH', 'UPI', 'CARD']

export default function Billing() {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [paymentMethod, setPaymentMethod] = useState('CASH')
  const [payOpen, setPayOpen] = useState(false)
  const [voidOpen, setVoidOpen] = useState(false)
  const [voidReason, setVoidReason] = useState('')
  const [closeOpen, setCloseOpen] = useState(false)
  const [busy, setBusy] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const filterKey = useMemo(() => [search, statusFilter].join('|'), [search, statusFilter])
  const invoicesPoll = useAdminPolling(
    () =>
      listAdminInvoices({
        limit: 100,
        search: search.trim() || undefined,
        status: statusFilter === 'ALL' ? undefined : statusFilter,
      }),
    { interval: 5000, reloadKey: filterKey },
  )

  const invoices = useMemo(
    () => invoicesPoll.data?.invoices || (Array.isArray(invoicesPoll.data) ? invoicesPoll.data : []),
    [invoicesPoll.data],
  )
  const queryInvoiceId = searchParams.get('invoiceId') || ''
  const activeInvoiceId = queryInvoiceId || invoices[0]?.id || ''

  const detailPoll = useAdminPolling(() => getAdminInvoice(activeInvoiceId), {
    interval: 5000,
    enabled: Boolean(activeInvoiceId),
    reloadKey: activeInvoiceId,
  })

  const invoice = detailPoll.data?.id === activeInvoiceId ? detailPoll.data : null
  const displayError = error || detailPoll.error

  function selectInvoice(invoiceId) {
    setError('')
    setNotice('')
    setSearchParams({ invoiceId }, { replace: true })
  }

  async function refreshAll() {
    await Promise.all([
      invoicesPoll.refresh(),
      activeInvoiceId ? detailPoll.refresh() : Promise.resolve(),
    ])
  }

  async function recordPayment() {
    if (!invoice) return
    setError('')
    setNotice('')
    setBusy('pay')
    try {
      const updated = await recordAdminInvoicePayment(invoice.id, {
        method: paymentMethod,
        amount: invoice.total,
      })
      detailPoll.setData(updated)
      setPayOpen(false)
      setNotice(`${updated.invoiceNumber} paid by ${PAYMENT_METHOD_LABELS[paymentMethod] || paymentMethod}.`)
      await invoicesPoll.refresh()
    } catch (err) {
      setError(err.message || 'Unable to record the payment.')
      setPayOpen(false)
    } finally {
      setBusy('')
    }
  }

  async function voidBill() {
    if (!invoice) return
    setError('')
    setNotice('')
    setBusy('void')
    try {
      const updated = await voidAdminInvoice(invoice.id, voidReason.trim())
      detailPoll.setData(updated)
      setVoidOpen(false)
      setVoidReason('')
      setNotice(`${updated.invoiceNumber} voided. The session is open for re-billing.`)
      await invoicesPoll.refresh()
    } catch (err) {
      setError(err.message || 'Unable to void the invoice.')
      setVoidOpen(false)
    } finally {
      setBusy('')
    }
  }

  async function closeSession() {
    if (!invoice) return
    setError('')
    setNotice('')
    setBusy('close')
    try {
      await closeTableSession(invoice.sessionId)
      setCloseOpen(false)
      setNotice(`Table session for ${invoice.invoiceNumber} closed and marked available.`)
      await refreshAll()
    } catch (err) {
      setError(err.message || 'Unable to close the table session.')
      setCloseOpen(false)
    } finally {
      setBusy('')
    }
  }

  const unpaidCount = invoices.filter((entry) => entry.status === 'UNPAID').length
  const paidCount = invoices.filter((entry) => entry.status === 'PAID').length
  const voidCount = invoices.filter((entry) => entry.status === 'VOID').length
  const canPay = invoice?.status === 'UNPAID'
  const canClose = invoice?.status === 'PAID' && invoice?.sessionStatus !== 'CLOSED'

  return (
    <div className="admin-page">
      <AdminHeader
        title="Billing"
        subtitle="Review table bills, record full payments and close dining sessions."
        action={
          <div className="pos-header-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={refreshAll}
              disabled={invoicesPoll.isRefreshing}
            >
              <RefreshCw size={14} /> {invoicesPoll.isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate('/admin/tables')}>
              Open tables
            </button>
          </div>
        }
      />

      {(invoicesPoll.error || displayError) && (
        <div className="admin-alert admin-alert--error">{displayError || invoicesPoll.error}</div>
      )}
      {notice && <div className="admin-alert admin-alert--success">{notice}</div>}

      <div className="pos-billing-summary">
        <div>
          <span>Unpaid</span>
          <strong>{unpaidCount}</strong>
        </div>
        <div>
          <span>Paid</span>
          <strong>{paidCount}</strong>
        </div>
        <div>
          <span>Void</span>
          <strong>{voidCount}</strong>
        </div>
        <p>Payments are recorded manually against the full outstanding bill.</p>
      </div>

      <div className="pos-billing-layout">
        <section className="admin-card pos-billing-list">
          <div className="admin-card__head">
            <div>
              <h2>Invoices</h2>
              <p>{invoicesPoll.isLoading ? 'Loading bills...' : `${invoices.length} bill${invoices.length === 1 ? '' : 's'}`}</p>
            </div>
          </div>
          <div className="pos-billing-filters">
            <label className="admin-field">
              <span>Search invoices</span>
              <div className="admin-search">
                <Search size={15} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Invoice, table or order"
                  aria-label="Search invoices"
                />
              </div>
            </label>
            <div className="admin-pills">
              {statusFilters.map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`admin-pill ${statusFilter === status ? 'admin-pill--active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'ALL' ? 'All' : INVOICE_STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </div>
          <div className="pos-invoice-list">
            {!invoicesPoll.isLoading &&
              invoices.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className={`pos-invoice-list__row ${activeInvoiceId === entry.id ? 'is-selected' : ''}`}
                  onClick={() => selectInvoice(entry.id)}
                >
                  <div>
                    <strong>{entry.invoiceNumber}</strong>
                    <span>
                      Table {entry.table?.number || '-'} / {formatDateTime(entry.createdAt)}
                    </span>
                  </div>
                  <div>
                    <AdminBadge tone={INVOICE_STATUS_TONES[entry.status] || 'amber'}>
                      {INVOICE_STATUS_LABELS[entry.status] || entry.status}
                    </AdminBadge>
                    <strong>{formatINR(entry.total, true)}</strong>
                  </div>
                </button>
              ))}
            {!invoicesPoll.isLoading && invoices.length === 0 && (
              <div className="admin-empty">No bills match this view.</div>
            )}
          </div>
        </section>

        <section className="admin-card pos-billing-detail">
          {!activeInvoiceId ? (
            <div className="admin-empty">Generate a bill from a table to see it here.</div>
          ) : detailPoll.isLoading && !invoice ? (
            <div className="admin-empty">Loading bill...</div>
          ) : !invoice ? (
            <div className="admin-empty">Select an invoice to preview it.</div>
          ) : (
            <>
              <div className="pos-billing-detail__head">
                <div>
                  <h2>{invoice.invoiceNumber}</h2>
                  <p>
                    Table {invoice.table?.number || '-'} / Session {invoice.sessionStatus?.toLowerCase() || '-'}
                  </p>
                </div>
                <div className="pos-billing-detail__actions">
                  {canPay && (
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--xs"
                      onClick={() => {
                        setError('')
                        setPaymentMethod('CASH')
                        setPayOpen(true)
                      }}
                    >
                      Record payment
                    </button>
                  )}
                  {canPay && (
                    <button
                      type="button"
                      className="admin-btn admin-btn--danger admin-btn--xs"
                      onClick={() => {
                        setError('')
                        setVoidReason('')
                        setVoidOpen(true)
                      }}
                    >
                      Void bill
                    </button>
                  )}
                  {canClose && (
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--xs"
                      onClick={() => setCloseOpen(true)}
                    >
                      Close session
                    </button>
                  )}
                  {invoice.sessionStatus === 'CLOSED' && <AdminBadge tone="green">Session closed</AdminBadge>}
                </div>
              </div>
              <InvoicePreview invoice={invoice} />
            </>
          )}
        </section>
      </div>

      <AdminDialog
        open={payOpen}
        onClose={() => setPayOpen(false)}
        title="Record full payment"
        subtitle={invoice ? `Settle ${invoice.invoiceNumber} for Table ${invoice.table?.number || '-'}.` : ''}
      >
        {invoice && (
          <div className="admin-form">
            <div className="pos-pay-amount">
              <span>Amount payable</span>
              <strong>{formatINR(invoice.total, true)}</strong>
            </div>
            <span className="admin-label">Payment method</span>
            <div className="pos-pay-methods">
              {paymentMethods.map((method) => (
                <button
                  key={method}
                  type="button"
                  className={`pos-choice ${paymentMethod === method ? 'is-selected' : ''}`}
                  onClick={() => setPaymentMethod(method)}
                >
                  {PAYMENT_METHOD_LABELS[method] || method}
                </button>
              ))}
            </div>
            <p className="admin-hint">Manual payment must match the full bill amount. Paid bills cannot be voided.</p>
            <div className="admin-dialog__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setPayOpen(false)} disabled={busy === 'pay'}>
                Cancel
              </button>
              <button type="button" className="admin-btn admin-btn--primary" onClick={recordPayment} disabled={busy === 'pay'}>
                {busy === 'pay' ? 'Recording...' : `Record ${PAYMENT_METHOD_LABELS[paymentMethod]} payment`}
              </button>
            </div>
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={voidOpen}
        onClose={() => setVoidOpen(false)}
        title="Void this invoice?"
        subtitle="The bill is cancelled, its orders are unlinked and the session returns to active so it can be re-billed."
      >
        {invoice && (
          <div className="admin-form">
            <label className="admin-field">
              <span>Reason (optional)</span>
              <input
                value={voidReason}
                onChange={(event) => setVoidReason(event.target.value)}
                placeholder="Incorrect items, guest request..."
                maxLength={300}
              />
            </label>
            <div className="admin-dialog__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setVoidOpen(false)} disabled={busy === 'void'}>
                Keep bill
              </button>
              <button type="button" className="admin-btn admin-btn--danger" onClick={voidBill} disabled={busy === 'void'}>
                {busy === 'void' ? 'Voiding...' : 'Void invoice'}
              </button>
            </div>
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={closeOpen}
        onClose={() => setCloseOpen(false)}
        title="Close table session?"
        subtitle="All orders must be completed or cancelled and the bill must be paid before the table can be released."
      >
        {invoice && (
          <div className="admin-form">
            <div className="pos-pay-amount">
              <span>Table {invoice.table?.number || '-'}</span>
              <strong>{formatINR(invoice.total, true)} paid</strong>
            </div>
            <div className="admin-dialog__actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setCloseOpen(false)} disabled={busy === 'close'}>
                Keep table open
              </button>
              <button type="button" className="admin-btn admin-btn--primary" onClick={closeSession} disabled={busy === 'close'}>
                {busy === 'close' ? 'Closing...' : 'Close and release table'}
              </button>
            </div>
          </div>
        )}
      </AdminDialog>
    </div>
  )
}
