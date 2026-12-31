import { useCallback, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, Clock, Plus, Receipt, RefreshCw, Search, Users, X } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import {
  cancelOrder,
  generateSessionInvoice,
  getAdminTable,
  listAdminTables,
  setAdminTableStatus,
  startTableSession,
  updateOrderStatus,
} from '../api/admin.js'
import { formatINR } from '../data/menu.js'
import OrderBuilder from './pos/OrderBuilder.jsx'
import { useAdminPolling } from './pos/useAdminPolling.js'
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  TABLE_STATUS_LABELS,
  TABLE_STATUS_TONES,
  formatOccupantTime,
  formatTime,
  tableLabel,
} from './pos/format.js'

const filters = ['ALL', 'AVAILABLE', 'OCCUPIED', 'BILL_PENDING', 'UNAVAILABLE']

export default function Tables() {
  const navigate = useNavigate()
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState('')
  const [builderOpen, setBuilderOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyAction, setBusyAction] = useState('')
  const [rejectTarget, setRejectTarget] = useState(null)
  const [rejectReason, setRejectReason] = useState('')

  const tablesPoll = useAdminPolling(() => listAdminTables(), { interval: 4000 })
  const detailPoll = useAdminPolling(
    () => getAdminTable(selectedId),
    { interval: 4000, enabled: Boolean(selectedId), reloadKey: selectedId },
  )

  const tables = useMemo(() => tablesPoll.data || [], [tablesPoll.data])
  const selectedTable = detailPoll.data?.id === selectedId ? detailPoll.data : null
  const builderTable = selectedTable || tables.find((table) => table.id === selectedId) || null
  const detailError = selectedId ? detailPoll.error : ''

  const visibleTables = useMemo(() => {
    const query = search.trim().toLowerCase()
    return tables.filter((table) => {
      const matchesStatus = statusFilter === 'ALL' || table.status === statusFilter
      const matchesSearch = !query || String(table.number).toLowerCase().includes(query)
      return matchesStatus && matchesSearch
    })
  }, [tables, statusFilter, search])

  const counts = useMemo(() => {
    const base = { ALL: tables.length, AVAILABLE: 0, OCCUPIED: 0, BILL_PENDING: 0, UNAVAILABLE: 0 }
    tables.forEach((table) => {
      if (base[table.status] !== undefined) base[table.status] += 1
    })
    return base
  }, [tables])

  const refreshAll = useCallback(async () => {
    await Promise.all([
      tablesPoll.refresh(),
      selectedId ? detailPoll.refresh() : Promise.resolve(),
    ])
  }, [tablesPoll, detailPoll, selectedId])

  function selectTable(tableId) {
    setSelectedId(tableId)
    setActionError('')
    setNotice('')
  }

  async function runAction(key, fn, successMessage) {
    setActionError('')
    setNotice('')
    setBusyAction(key)
    try {
      await fn()
      if (successMessage) setNotice(successMessage)
      await refreshAll()
      return true
    } catch (err) {
      setActionError(err.message || 'The table action could not be completed.')
      return false
    } finally {
      setBusyAction('')
    }
  }

  async function handleStartSession(table) {
    const started = await runAction(
      `start-${table.id}`,
      () => startTableSession(table.id),
      `Table ${table.number} session started.`,
    )
    if (started) selectTable(table.id)
  }

  async function handleAcceptOrder(order) {
    await runAction(
      `accept-${order.id}`,
      () => updateOrderStatus(order.id, 'CONFIRMED', 'Accepted by staff after guest confirmation'),
      `Order #${order.reference} accepted and sent to the kitchen queue.`,
    )
  }

  async function handleConfirmReject() {
    if (!rejectTarget) return
    await runAction(
      `reject-${rejectTarget.id}`,
      async () => {
        await cancelOrder(rejectTarget.id, rejectReason.trim() || 'Order rejected by staff')
        setRejectTarget(null)
        setRejectReason('')
      },
      `Order #${rejectTarget.reference} rejected.`,
    )
  }

  async function handleGenerateBill(sessionId) {
    setActionError('')
    setNotice('')
    setBusyAction('bill')
    try {
      const invoice = await generateSessionInvoice(sessionId)
      await refreshAll()
      navigate(`/admin/billing?invoiceId=${invoice.id}`)
    } catch (err) {
      setActionError(err.message || 'Unable to generate the bill.')
    } finally {
      setBusyAction('')
    }
  }

  async function handleAvailability(table, nextStatus) {
    await runAction(
      `status-${table.id}`,
      () => setAdminTableStatus(table.id, nextStatus),
      `Table ${table.number} is now ${TABLE_STATUS_LABELS[nextStatus].toLowerCase()}.`,
    )
  }

  const session = selectedTable?.activeSession || null
  const openInvoice = session?.invoices?.find((invoice) => invoice.status === 'UNPAID') || null

  return (
    <div className="admin-page">
      <AdminHeader
        title="Tables"
        subtitle="Manage dining sessions, add orders and generate bills."
        action={
          <div className="pos-header-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={refreshAll}
              disabled={tablesPoll.isRefreshing}
            >
              <RefreshCw size={14} /> {tablesPoll.isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => navigate('/admin/settings')}>
              Manage tables
            </button>
          </div>
        }
      />

      {(tablesPoll.error || actionError) && (
        <div className="admin-alert admin-alert--error">{actionError || tablesPoll.error}</div>
      )}
      {notice && <div className="admin-alert admin-alert--success">{notice}</div>}

      <div className="pos-stat-strip">
        <div>
          <span>Available</span>
          <strong>{counts.AVAILABLE}</strong>
        </div>
        <div>
          <span>Occupied</span>
          <strong>{counts.OCCUPIED}</strong>
        </div>
        <div>
          <span>Bill pending</span>
          <strong>{counts.BILL_PENDING}</strong>
        </div>
        <div>
          <span>Unavailable</span>
          <strong>{counts.UNAVAILABLE}</strong>
        </div>
      </div>

      <section className="admin-card admin-filter-card">
        <label className="admin-field">
          <span>Search tables</span>
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Table number"
              aria-label="Search tables"
            />
          </div>
        </label>
        <div className="admin-pills">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              className={`admin-pill ${statusFilter === filter ? 'admin-pill--active' : ''}`}
              onClick={() => setStatusFilter(filter)}
            >
              {filter === 'ALL' ? 'All tables' : TABLE_STATUS_LABELS[filter]} ({counts[filter]})
            </button>
          ))}
        </div>
      </section>

      <div className="pos-tables-layout">
        <section>
          {tablesPoll.isLoading && tables.length === 0 ? (
            <div className="admin-card admin-empty">Loading tables...</div>
          ) : visibleTables.length === 0 ? (
            <div className="admin-card admin-empty">
              No tables match this view. Add or restore tables from Settings.
            </div>
          ) : (
            <div className="pos-table-grid">
              {visibleTables.map((table) => {
                const active = table.activeSession
                const isSelected = selectedId === table.id
                return (
                  <article
                    key={table.id}
                    className={`pos-table-card pos-table-card--${table.status.toLowerCase()} ${isSelected ? 'is-selected' : ''}`}
                  >
                    <button
                      type="button"
                      className="pos-table-card__main"
                      onClick={() => selectTable(table.id)}
                    >
                      <div className="pos-table-card__top">
                        <strong>{tableLabel(table.number)}</strong>
                        <AdminBadge tone={TABLE_STATUS_TONES[table.status] || 'amber'}>
                          {TABLE_STATUS_LABELS[table.status] || table.status}
                        </AdminBadge>
                      </div>
                      <span className="pos-table-card__capacity">
                        <Users size={13} /> {table.capacity} seats
                      </span>
                      {active ? (
                        <div className="pos-table-card__session">
                          <span>
                            <Clock size={12} /> {formatOccupantTime(active.startedAt, active.occupantMinutes)}
                          </span>
                          <span>{active.acceptedOrderCount ?? active.orderCount} accepted / {formatINR(active.subtotal, true)}</span>
                          {(active.pendingApprovalCount || 0) > 0 && (
                            <span className="pos-table-card__invoice">
                              {active.pendingApprovalCount} awaiting approval
                            </span>
                          )}
                          {active.openInvoice && (
                            <span className="pos-table-card__invoice">Bill {active.openInvoice.invoiceNumber} pending</span>
                          )}
                        </div>
                      ) : (
                        <p className="pos-table-card__empty">
                          {table.status === 'UNAVAILABLE' ? 'Marked unavailable for service.' : 'Ready for a new guest session.'}
                        </p>
                      )}
                    </button>

                    <div className="pos-table-card__actions">
                      {table.status === 'AVAILABLE' && (
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--xs"
                          disabled={busyAction === `start-${table.id}`}
                          onClick={() => handleStartSession(table)}
                        >
                          <Plus size={13} /> {busyAction === `start-${table.id}` ? 'Starting...' : 'Start session'}
                        </button>
                      )}
                      {table.status === 'OCCUPIED' && (
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--xs"
                          onClick={() => {
                            selectTable(table.id)
                            setBuilderOpen(true)
                          }}
                        >
                          <Plus size={13} /> Add order
                        </button>
                      )}
                      {table.status === 'BILL_PENDING' && active?.openInvoice && (
                        <button
                          type="button"
                          className="admin-btn admin-btn--primary admin-btn--xs"
                          onClick={() => navigate(`/admin/billing?invoiceId=${active.openInvoice.id}`)}
                        >
                          <Receipt size={13} /> Open bill
                        </button>
                      )}
                      <button
                        type="button"
                        className="admin-btn admin-btn--ghost admin-btn--xs"
                        onClick={() => selectTable(table.id)}
                      >
                        Details
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        <aside className="admin-card pos-table-detail">
          {!selectedId ? (
            <div className="admin-empty">Select a table to view its session and orders.</div>
          ) : detailError && !selectedTable ? (
            <div className="admin-alert admin-alert--error">{detailError}</div>
          ) : !selectedTable ? (
            <div className="admin-empty">Loading table...</div>
          ) : (
            <>
              <div className="pos-table-detail__head">
                <div>
                  <h2>Table {selectedTable.number}</h2>
                  <p>{selectedTable.capacity} seats / {selectedTable.isActive ? 'Active table' : 'Archived table'}</p>
                </div>
                <AdminBadge tone={TABLE_STATUS_TONES[selectedTable.status] || 'amber'}>
                  {TABLE_STATUS_LABELS[selectedTable.status] || selectedTable.status}
                </AdminBadge>
              </div>
              {detailError && <div className="admin-alert admin-alert--error">{detailError}</div>}
              <hr className="admin-rule" />

              {!session ? (
                <div className="pos-table-detail__empty">
                  <p>No active dining session on this table.</p>
                  <div className="pos-table-detail__actions">
                    {selectedTable.status === 'AVAILABLE' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary"
                        disabled={busyAction === `start-${selectedTable.id}`}
                        onClick={() => handleStartSession(selectedTable)}
                      >
                        <Plus size={14} /> Start session
                      </button>
                    )}
                    {selectedTable.status === 'UNAVAILABLE' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary"
                        disabled={busyAction === `status-${selectedTable.id}`}
                        onClick={() => handleAvailability(selectedTable, 'AVAILABLE')}
                      >
                        Mark available
                      </button>
                    )}
                    {selectedTable.status === 'AVAILABLE' && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--ghost"
                        disabled={busyAction === `status-${selectedTable.id}`}
                        onClick={() => handleAvailability(selectedTable, 'UNAVAILABLE')}
                      >
                        Mark unavailable
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <>
                  <div className="pos-session-meta">
                    <div>
                      <span>Session time</span>
                      <strong>{formatOccupantTime(session.startedAt, session.occupantMinutes)}</strong>
                    </div>
                    <div>
                      <span>Orders</span>
                      <strong>{session.orderCount}</strong>
                    </div>
                    <div>
                      <span>Active</span>
                      <strong>{session.activeOrderCount}</strong>
                    </div>
                    <div>
                      <span>Subtotal</span>
                      <strong>{formatINR(session.subtotal, true)}</strong>
                    </div>
                  </div>

                  <div className="pos-table-detail__actions">
                    {selectedTable.status === 'OCCUPIED' && !openInvoice && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary"
                        onClick={() => setBuilderOpen(true)}
                      >
                        <Plus size={14} /> Add order
                      </button>
                    )}
                    {selectedTable.status === 'OCCUPIED' && !openInvoice && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--ghost"
                        disabled={
                          busyAction === 'bill' ||
                          session.orderCount === 0 ||
                          (session.pendingApprovalCount || 0) > 0
                        }
                        onClick={() => handleGenerateBill(session.id)}
                      >
                        <Receipt size={14} /> {busyAction === 'bill' ? 'Generating...' : 'Generate bill'}
                      </button>
                    )}
                    {openInvoice && (
                      <button
                        type="button"
                        className="admin-btn admin-btn--primary"
                        onClick={() => navigate(`/admin/billing?invoiceId=${openInvoice.id}`)}
                      >
                        <Receipt size={14} /> Review & settle bill
                      </button>
                    )}
                  </div>

                  {(() => {
                    const allOrders = session.orders || []
                    const pendingOrders = allOrders.filter(
                      (o) => o.awaitingApproval || (o.orderType === 'DINE_IN' && o.status === 'PLACED' && o.source === 'CUSTOMER'),
                    )
                    const activeOrders = allOrders.filter(
                      (o) => !pendingOrders.includes(o) && !['COMPLETED', 'CANCELLED'].includes(o.status),
                    )
                    const servedOrders = allOrders.filter((o) => o.status === 'COMPLETED')
                    return (
                      <>
                        {pendingOrders.length > 0 && (
                          <>
                            <h3 className="admin-subhead pos-detail-heading">
                              Pending Customer Orders ({pendingOrders.length})
                            </h3>
                            <ul className="pos-detail-orders">
                              {pendingOrders.map((order) => (
                                <li key={order.id}>
                                  <div>
                                    <strong>#{order.reference}</strong>
                                    <span>
                                      {order.customer?.name} · {formatTime(order.createdAt)} · {(order.items || []).length} item{(order.items || []).length === 1 ? '' : 's'}
                                    </span>
                                  </div>
                                  <div className="pos-detail-orders__end" style={{ flexWrap: 'wrap', gap: 6 }}>
                                    <AdminBadge tone="amber">Awaiting Approval</AdminBadge>
                                    <strong>{formatINR(order.total, true)}</strong>
                                    <button
                                      type="button"
                                      className="admin-btn admin-btn--primary admin-btn--xs"
                                      disabled={busyAction === `accept-${order.id}`}
                                      onClick={() => handleAcceptOrder(order)}
                                    >
                                      <Check size={12} /> Accept
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-btn admin-btn--ghost admin-btn--xs"
                                      disabled={busyAction === `reject-${order.id}`}
                                      onClick={() => {
                                        setRejectTarget(order)
                                        setRejectReason('')
                                      }}
                                    >
                                      <X size={12} /> Reject
                                    </button>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </>
                        )}

                        <h3 className="admin-subhead pos-detail-heading">
                          Accepted / Active Orders ({activeOrders.length})
                        </h3>
                        {activeOrders.length === 0 ? (
                          <div className="admin-empty">No active accepted orders.</div>
                        ) : (
                          <ul className="pos-detail-orders">
                            {activeOrders.map((order) => (
                              <li key={order.id}>
                                <div>
                                  <strong>#{order.reference}</strong>
                                  <span>
                                    {formatTime(order.createdAt)} / {(order.items || []).length} item{(order.items || []).length === 1 ? '' : 's'}
                                  </span>
                                </div>
                                <div className="pos-detail-orders__end">
                                  <AdminBadge tone={ORDER_STATUS_TONES[order.status] || 'amber'}>
                                    {ORDER_STATUS_LABELS[order.status] || order.status}
                                  </AdminBadge>
                                  <strong>{formatINR(order.total, true)}</strong>
                                </div>
                              </li>
                            ))}
                          </ul>
                        )}

                        {servedOrders.length > 0 && (
                          <>
                            <h3 className="admin-subhead pos-detail-heading">
                              Served Orders ({servedOrders.length})
                            </h3>
                            <ul className="pos-detail-orders">
                              {servedOrders.map((order) => (
                                <li key={order.id}>
                                  <div>
                                    <strong>#{order.reference}</strong>
                                    <span>
                                      {formatTime(order.createdAt)} / {(order.items || []).length} item{(order.items || []).length === 1 ? '' : 's'}
                                    </span>
                                  </div>
                                  <div className="pos-detail-orders__end">
                                    <AdminBadge tone="green">Served</AdminBadge>
                                    <strong>{formatINR(order.total, true)}</strong>
                                  </div>
                                </li>
                              ))}
                            </ul>
                          </>
                        )}
                      </>
                    )
                  })()}

                  <h3 className="admin-subhead pos-detail-heading">Bills</h3>
                  {session.invoices.length === 0 ? (
                    <p className="admin-hint">No bill generated for this session yet.</p>
                  ) : (
                    <ul className="pos-detail-orders">
                      {session.invoices.map((invoice) => (
                        <li key={invoice.id}>
                          <div>
                            <strong>{invoice.invoiceNumber}</strong>
                            <span>{formatTime(invoice.createdAt)}</span>
                          </div>
                          <div className="pos-detail-orders__end">
                            <AdminBadge tone={invoice.status === 'PAID' ? 'green' : invoice.status === 'VOID' ? 'red' : 'amber'}>
                              {invoice.status}
                            </AdminBadge>
                            <strong>{formatINR(invoice.total, true)}</strong>
                            <button
                              type="button"
                              className="admin-link"
                              onClick={() => navigate(`/admin/billing?invoiceId=${invoice.id}`)}
                            >
                              View
                            </button>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </>
              )}
            </>
          )}
        </aside>
      </div>

      {builderOpen && builderTable && (
        <OrderBuilder
          open
          table={builderTable}
          onClose={() => setBuilderOpen(false)}
          onCreated={async (order) => {
            setBuilderOpen(false)
            setNotice(`Order #${order.reference} added to Table ${builderTable?.number || ''}.`)
            await refreshAll()
          }}
        />
      )}

      <AdminDialog
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title="Reject Customer Order"
        subtitle={rejectTarget ? `Order #${rejectTarget.reference}` : ''}
        width="440px"
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, width: '100%' }}>
            <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setRejectTarget(null)}>
              Cancel
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--primary"
              disabled={rejectTarget && busyAction === `reject-${rejectTarget.id}`}
              onClick={handleConfirmReject}
            >
              Reject Order
            </button>
          </div>
        }
      >
        <label className="admin-field">
          <span>Rejection reason (optional)</span>
          <textarea
            className="admin-input"
            rows={3}
            placeholder="e.g. Guest did not confirm order at table"
            value={rejectReason}
            onChange={(event) => setRejectReason(event.target.value)}
          />
        </label>
      </AdminDialog>
    </div>
  )
}
