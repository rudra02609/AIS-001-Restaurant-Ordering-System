import { useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { adminCategories, formatINR, menuAdminItems } from '../data/menu'

const filters = ['All items', ...adminCategories]

const blankDraft = {
  name: 'Seasonal Gujarati Thali',
  category: 'Meals',
  price: '349',
  description: 'Rotli, seasonal shaak, dal, rice and sweet',
  variants: 'Regular · Family (+₹120)',
  addOns: 'Extra rotli (+₹20)',
  available: true,
}

export default function MenuManagement() {
  const [items, setItems] = useState(menuAdminItems)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All items')
  const [sort, setSort] = useState('name')
  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState(blankDraft)
  const [editItem, setEditItem] = useState(null)
  const [editDraft, setEditDraft] = useState(null)
  const [deleteItem, setDeleteItem] = useState(null)
  const [savedOpen, setSavedOpen] = useState(false)

  const visible = useMemo(() => {
    let list = items.filter((item) => item.name.toLowerCase().includes(search.trim().toLowerCase()))
    if (filter !== 'All items') list = list.filter((item) => item.category === filter)
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [items, search, filter, sort])

  function openAdd() {
    setDraft(blankDraft)
    setAddOpen(true)
  }

  function saveDraft() {
    setItems((prev) => [
      ...prev,
      {
        id: `m-${Date.now()}`,
        name: draft.name || 'Untitled dish',
        category: draft.category,
        price: Number(draft.price) || 0,
        options: '1 variant · 0 add-ons',
        available: draft.available,
      },
    ])
    setAddOpen(false)
    setSavedOpen(true)
  }

  function openEdit(item) {
    setEditItem(item)
    setEditDraft({
      ...item,
      price: String(item.price),
      currentOptions: item.options,
      variants: 'View or set size and price modifiers',
      addOns: 'View or set add-on prices',
    })
  }

  function saveEdit() {
    if (!editDraft) return
    setItems((prev) =>
      prev.map((item) =>
        item.id === editItem.id
          ? {
              ...item,
              name: editDraft.name || item.name,
              category: editDraft.category,
              price: Number(editDraft.price) || 0,
            }
          : item,
      ),
    )
    setEditItem(null)
    setEditDraft(null)
    setSavedOpen(true)
  }

  function confirmDelete() {
    if (!deleteItem) return
    setItems((prev) => prev.filter((item) => item.id !== deleteItem.id))
    setDeleteItem(null)
    setSavedOpen(true)
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Menu management"
        subtitle="Manage dishes, prices and availability."
        action={
          <button type="button" className="admin-btn admin-btn--primary" onClick={openAdd}>
            <Plus size={14} /> Add new item
          </button>
        }
      />

      <section className="admin-card admin-filter-card">
        <label className="admin-field admin-field--search">
          <span>Search</span>
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search dishes"
              aria-label="Search dishes"
            />
          </div>
        </label>
        <label className="admin-field admin-field--sort">
          <span className="admin-sr">Sort</span>
          <div className="admin-sort">
            Sort:
            <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort dishes">
              <option value="name">Name</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
            </select>
          </div>
        </label>
        <div className="admin-pills">
          {filters.map((entry) => (
            <button
              key={entry}
              type="button"
              className={`admin-pill ${filter === entry ? 'admin-pill--active' : ''}`}
              onClick={() => setFilter(entry)}
            >
              {entry}
            </button>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Menu items</h2>
            <p>
              {visible.length} featured rows · {adminCategories.length} categories
            </p>
          </div>
        </div>
        <div className="admin-table admin-table--menu">
          <div className="admin-table__head admin-table__row--menu">
            <span>Item</span>
            <span>Price</span>
            <span>Options</span>
            <span>Availability</span>
            <span>Actions</span>
          </div>
          {visible.map((item) => (
            <div className="admin-table__row admin-table__row--menu" key={item.id}>
              <div className="admin-item-cell">
                <strong>{item.name}</strong>
                <span>{item.category}</span>
              </div>
              <span className="admin-strong">{formatINR(item.price)}</span>
              <span className="admin-muted">{item.options}</span>
              <span>
                <AdminBadge tone={item.available ? 'green' : 'amber'} dot>
                  {item.available ? 'Available' : 'Hidden'}
                </AdminBadge>
              </span>
              <span className="admin-actions">
                <button type="button" className="admin-btn admin-btn--ghost admin-btn--xs" onClick={() => openEdit(item)}>
                  Edit
                </button>
                <button type="button" className="admin-btn admin-btn--danger admin-btn--xs" onClick={() => setDeleteItem(item)}>
                  Delete
                </button>
              </span>
            </div>
          ))}
          {visible.length === 0 && <div className="admin-empty">No dishes match this search.</div>}
        </div>
      </section>

      <AdminDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add new item"
        subtitle="Create a draft dish for the menu. The values below are prototype examples."
        drawer
      >
        <div className="admin-form">
          <label className="admin-field">
            <span>Item name</span>
            <input value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
          </label>
          <label className="admin-field">
            <span>Category</span>
            <select value={draft.category} onChange={(event) => setDraft({ ...draft, category: event.target.value })}>
              {adminCategories.map((category) => (
                <option key={category}>{category}</option>
              ))}
            </select>
          </label>
          <label className="admin-field">
            <span>Price in INR</span>
            <input value={draft.price} onChange={(event) => setDraft({ ...draft, price: event.target.value })} />
          </label>
          <label className="admin-field">
            <span>Description</span>
            <textarea rows={2} value={draft.description} onChange={(event) => setDraft({ ...draft, description: event.target.value })} />
          </label>
          <label className="admin-field">
            <span>Variants</span>
            <input value={draft.variants} onChange={(event) => setDraft({ ...draft, variants: event.target.value })} />
          </label>
          <label className="admin-field">
            <span>Add-ons</span>
            <input value={draft.addOns} onChange={(event) => setDraft({ ...draft, addOns: event.target.value })} />
          </label>
          <label className="admin-field">
            <span>Availability</span>
            <select
              value={draft.available ? 'available' : 'hidden'}
              onChange={(event) => setDraft({ ...draft, available: event.target.value === 'available' })}
            >
              <option value="available">Available</option>
              <option value="hidden">Hidden</option>
            </select>
          </label>
          <button type="button" className="admin-btn admin-btn--primary admin-form__submit" onClick={saveDraft}>
            Save draft
          </button>
        </div>
      </AdminDialog>

      <AdminDialog
        open={Boolean(editItem)}
        onClose={() => {
          setEditItem(null)
          setEditDraft(null)
        }}
        title="Edit item"
        subtitle="Review item details, pricing and options."
        drawer
      >
        {editDraft && (
          <div className="admin-form">
            <label className="admin-field">
              <span>Item name</span>
              <input value={editDraft.name} onChange={(event) => setEditDraft({ ...editDraft, name: event.target.value })} />
            </label>
            <label className="admin-field">
              <span>Category</span>
              <input value={editDraft.category} onChange={(event) => setEditDraft({ ...editDraft, category: event.target.value })} />
            </label>
            <label className="admin-field">
              <span>Price in INR</span>
              <input value={editDraft.price} onChange={(event) => setEditDraft({ ...editDraft, price: event.target.value })} />
            </label>
            <label className="admin-field">
              <span>Current options</span>
              <input value={editDraft.currentOptions} readOnly />
            </label>
            <label className="admin-field">
              <span>Variants</span>
              <input value={editDraft.variants} onChange={(event) => setEditDraft({ ...editDraft, variants: event.target.value })} />
            </label>
            <label className="admin-field">
              <span>Add-ons</span>
              <input value={editDraft.addOns} onChange={(event) => setEditDraft({ ...editDraft, addOns: event.target.value })} />
            </label>
            <button type="button" className="admin-btn admin-btn--primary admin-form__submit" onClick={saveEdit}>
              Save changes
            </button>
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={Boolean(deleteItem)}
        onClose={() => setDeleteItem(null)}
        title="Delete item?"
        subtitle="Deleting removes the item from the published menu. Review the selected dish before confirming."
      >
        <label className="admin-field">
          <span>Selected item</span>
          <input value={deleteItem?.name || ''} readOnly />
        </label>
        <div className="admin-dialog__actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setDeleteItem(null)}>
            Keep item
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={confirmDelete}>
            Delete in demo
          </button>
        </div>
      </AdminDialog>

      <AdminDialog
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        title="Changes saved"
        subtitle="Your updates were accepted in this demo. No restaurant records or payments were changed."
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedOpen(false)}>
          Done
        </button>
      </AdminDialog>
    </div>
  )
}
