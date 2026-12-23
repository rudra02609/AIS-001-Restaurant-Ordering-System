import { useCallback, useEffect, useMemo, useState } from 'react'
import { Plus, Search } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import {
  createCategory,
  createMenuItem,
  deleteCategory,
  deleteMenuItem,
  listAdminCategories,
  listAdminMenuItems,
  toggleItemAvailability,
  updateCategory,
  updateMenuItem,
} from '../api/admin'
import { useMenu } from '../context/MenuContext.jsx'
import { formatINR } from '../data/menu'

function makeBlankDraft(categories) {
  return {
    name: '',
    categoryId: categories[0]?.id || '',
    price: '',
    description: '',
    imageUrl: '',
    isAvailable: true,
    isPopular: false,
  }
}

function makeBlankCategoryDraft() {
  return {
    name: '',
    description: '',
    imageUrl: '',
    sortOrder: '0',
    isActive: true,
  }
}

function formatOptionsSummary(item) {
  const vCount = item.variants?.length || 0
  const aCount = item.addOns?.length || 0
  return `${vCount} ${vCount === 1 ? 'variant' : 'variants'} · ${aCount} ${aCount === 1 ? 'add-on' : 'add-ons'}`
}

export default function MenuManagement() {
  const { reload: reloadPublicMenu } = useMenu()
  const [items, setItems] = useState([])
  const [categories, setCategories] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('ALL')
  const [sort, setSort] = useState('name')

  const [addOpen, setAddOpen] = useState(false)
  const [draft, setDraft] = useState(() => makeBlankDraft([]))
  const [editItem, setEditItem] = useState(null)
  const [editDraft, setEditDraft] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')

  const [categoryOpen, setCategoryOpen] = useState(false)
  const [categoryDraft, setCategoryDraft] = useState(makeBlankCategoryDraft)
  const [editingCategoryId, setEditingCategoryId] = useState('')
  const [categoryFormError, setCategoryFormError] = useState('')
  const [categoryNotice, setCategoryNotice] = useState('')
  const [categorySaving, setCategorySaving] = useState(false)
  const [categoryDeleteTarget, setCategoryDeleteTarget] = useState(null)
  const [categoryDeleteError, setCategoryDeleteError] = useState('')

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true)
      setError('')
      const [cats, menuItems] = await Promise.all([
        listAdminCategories(),
        listAdminMenuItems({ limit: 100 }),
      ])
      setCategories(cats || [])
      setItems(menuItems || [])
    } catch (err) {
      setError(err.message || 'Failed to load menu.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadData()
  }, [loadData])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    let list = items.filter((item) => {
      const matchesSearch = !query || item.name.toLowerCase().includes(query)
      const matchesCategory = filter === 'ALL' || item.category?.id === filter
      return matchesSearch && matchesCategory
    })
    if (sort === 'name') list = [...list].sort((a, b) => a.name.localeCompare(b.name))
    if (sort === 'price-asc') list = [...list].sort((a, b) => a.price - b.price)
    if (sort === 'price-desc') list = [...list].sort((a, b) => b.price - a.price)
    return list
  }, [items, search, filter, sort])

  function openCategories() {
    setCategoryFormError('')
    setCategoryNotice('')
    setEditingCategoryId('')
    setCategoryDraft(makeBlankCategoryDraft())
    setCategoryOpen(true)
  }

  function resetCategoryForm() {
    setCategoryFormError('')
    setEditingCategoryId('')
    setCategoryDraft(makeBlankCategoryDraft())
  }

  function startEditCategory(category) {
    setCategoryFormError('')
    setCategoryNotice('')
    setEditingCategoryId(category.id)
    setCategoryDraft({
      name: category.name,
      description: category.description || '',
      imageUrl: category.imageUrl || '',
      sortOrder: String(category.sortOrder ?? 0),
      isActive: category.isActive !== false,
    })
  }

  async function refreshCategories() {
    const cats = (await listAdminCategories()) || []
    setCategories(cats)
    return cats
  }

  async function saveCategory(event) {
    event.preventDefault()
    setCategoryFormError('')
    setCategoryNotice('')
    const editingId = editingCategoryId
    const name = categoryDraft.name.trim()
    const description = categoryDraft.description.trim()
    const imageUrl = categoryDraft.imageUrl.trim()
    const sortOrder = Number(categoryDraft.sortOrder)
    if (name.length < 2) {
      setCategoryFormError('Category name must be at least 2 characters.')
      return
    }
    if (!Number.isInteger(sortOrder) || sortOrder < 0 || sortOrder > 999) {
      setCategoryFormError('Sort order must be a whole number between 0 and 999.')
      return
    }

    setCategorySaving(true)
    try {
      if (editingId) {
        await updateCategory(editingId, {
          name,
          description: description || null,
          imageUrl: imageUrl || null,
          sortOrder,
          isActive: categoryDraft.isActive,
        })
      } else {
        await createCategory({
          name,
          ...(description ? { description } : {}),
          ...(imageUrl ? { imageUrl } : {}),
          sortOrder,
          isActive: categoryDraft.isActive,
        })
      }
      const cats = await refreshCategories()
      if (editingId) {
        const updatedCategory = cats.find((category) => category.id === editingId)
        if (updatedCategory) {
          setItems((prev) =>
            prev.map((item) =>
              item.category?.id === updatedCategory.id
                ? {
                    ...item,
                    category: {
                      id: updatedCategory.id,
                      name: updatedCategory.name,
                      slug: updatedCategory.slug,
                    },
                  }
                : item,
            ),
          )
        }
      }
      setCategoryNotice(editingId ? `"${name}" has been updated.` : `"${name}" has been added.`)
      resetCategoryForm()
      reloadPublicMenu()
    } catch (err) {
      setCategoryFormError(err.message || 'Failed to save category.')
    } finally {
      setCategorySaving(false)
    }
  }

  async function confirmDeleteCategory() {
    if (!categoryDeleteTarget) return
    setCategoryDeleteError('')
    setCategorySaving(true)
    try {
      const deleted = categoryDeleteTarget
      await deleteCategory(deleted.id)
      await refreshCategories()
      setCategoryDeleteTarget(null)
      if (filter === deleted.id) setFilter('ALL')
      if (editingCategoryId === deleted.id) resetCategoryForm()
      setCategoryNotice(`"${deleted.name}" has been deleted.`)
      reloadPublicMenu()
    } catch (err) {
      setCategoryDeleteError(err.message || 'Failed to delete category.')
    } finally {
      setCategorySaving(false)
    }
  }

  function openAdd() {
    setFormError('')
    setDraft(makeBlankDraft(categories))
    setAddOpen(true)
  }

  async function saveDraft(event) {
    event.preventDefault()
    setFormError('')
    const name = draft.name.trim()
    const description = draft.description.trim()
    const price = Number(draft.price)
    if (name.length < 2) {
      setFormError('Item name must be at least 2 characters.')
      return
    }
    if (!draft.categoryId) {
      setFormError('Please select a category.')
      return
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Please enter a valid non-negative price.')
      return
    }
    if (!description) {
      setFormError('Description is required.')
      return
    }

    setIsSaving(true)
    try {
      const created = await createMenuItem({
        categoryId: draft.categoryId,
        name,
        description,
        price,
        ...(draft.imageUrl.trim() ? { imageUrl: draft.imageUrl.trim() } : {}),
        isAvailable: draft.isAvailable,
        isPopular: draft.isPopular,
      })
      setItems((prev) => [...prev, created])
      setAddOpen(false)
      setSavedMessage(`"${created.name}" has been added to the menu.`)
      reloadPublicMenu()
    } catch (err) {
      setFormError(err.message || 'Failed to create menu item.')
    } finally {
      setIsSaving(false)
    }
  }

  function openEdit(item) {
    setFormError('')
    setEditItem(item)
    setEditDraft({
      name: item.name,
      categoryId: item.category?.id || '',
      price: String(item.price),
      description: item.description || '',
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable !== false,
      isPopular: Boolean(item.isPopular),
      currentOptions: formatOptionsSummary(item),
    })
  }

  async function saveEdit(event) {
    event.preventDefault()
    if (!editDraft || !editItem) return
    setFormError('')
    const name = editDraft.name.trim()
    const description = editDraft.description.trim()
    const price = Number(editDraft.price)
    if (name.length < 2) {
      setFormError('Item name must be at least 2 characters.')
      return
    }
    if (!Number.isFinite(price) || price < 0) {
      setFormError('Please enter a valid non-negative price.')
      return
    }
    if (!description) {
      setFormError('Description is required.')
      return
    }

    setIsSaving(true)
    try {
      const updated = await updateMenuItem(editItem.id, {
        categoryId: editDraft.categoryId,
        name,
        description,
        price,
        imageUrl: editDraft.imageUrl.trim() || null,
        isAvailable: editDraft.isAvailable,
        isPopular: editDraft.isPopular,
      })
      setItems((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
      setEditItem(null)
      setEditDraft(null)
      setSavedMessage(`"${updated.name}" has been updated.`)
      reloadPublicMenu()
    } catch (err) {
      setFormError(err.message || 'Failed to update menu item.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleToggleAvailability(item) {
    try {
      setError('')
      const updated = await toggleItemAvailability(item.id, !item.isAvailable)
      setItems((prev) => prev.map((entry) => (entry.id === updated.id ? updated : entry)))
      reloadPublicMenu()
    } catch (err) {
      setError(err.message || 'Failed to update availability.')
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setFormError('')
    setIsSaving(true)
    try {
      await deleteMenuItem(deleteTarget.id)
      setItems((prev) => prev.filter((item) => item.id !== deleteTarget.id))
      const deletedName = deleteTarget.name
      setDeleteTarget(null)
      setSavedMessage(`"${deletedName}" was removed from the menu.`)
      reloadPublicMenu()
    } catch (err) {
      setFormError(err.message || 'Failed to delete item.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Menu management"
        subtitle="Manage dishes, prices and availability."
        action={
          <div className="admin-actions">
            <button type="button" className="admin-btn admin-btn--ghost" onClick={openCategories}>
              Manage categories
            </button>
            <button type="button" className="admin-btn admin-btn--primary" onClick={openAdd}>
              <Plus size={14} /> Add new item
            </button>
          </div>
        }
      />

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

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
          <button
            type="button"
            className={`admin-pill ${filter === 'ALL' ? 'admin-pill--active' : ''}`}
            onClick={() => setFilter('ALL')}
          >
            All items
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              className={`admin-pill ${filter === category.id ? 'admin-pill--active' : ''}`}
              onClick={() => setFilter(category.id)}
            >
              {category.name}
            </button>
          ))}
        </div>
      </section>

      <section className="admin-card">
        <div className="admin-card__head">
          <div>
            <h2>Menu items</h2>
            <p>
              {isLoading ? 'Loading…' : `${visible.length} dishes · ${categories.length} categories`}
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
          {!isLoading &&
            visible.map((item) => (
              <div className="admin-table__row admin-table__row--menu" key={item.id}>
                <div className="admin-item-cell">
                  <strong>{item.name}</strong>
                  <span>{item.category?.name || 'Uncategorized'}</span>
                </div>
                <span className="admin-strong">{formatINR(item.price)}</span>
                <span className="admin-muted">{formatOptionsSummary(item)}</span>
                <span>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--xs"
                    onClick={() => handleToggleAvailability(item)}
                    title="Click to toggle availability"
                  >
                    <AdminBadge tone={item.isAvailable ? 'green' : 'amber'} dot>
                      {item.isAvailable ? 'Available' : 'Hidden'}
                    </AdminBadge>
                  </button>
                </span>
                <span className="admin-actions">
                  <button type="button" className="admin-btn admin-btn--ghost admin-btn--xs" onClick={() => openEdit(item)}>
                    Edit
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger admin-btn--xs"
                    onClick={() => {
                      setFormError('')
                      setDeleteTarget(item)
                    }}
                  >
                    Delete
                  </button>
                </span>
              </div>
            ))}
          {!isLoading && visible.length === 0 && <div className="admin-empty">No dishes match this search.</div>}
        </div>
      </section>

      <AdminDialog
        open={categoryOpen}
        onClose={() => setCategoryOpen(false)}
        title="Manage categories"
        subtitle="Add, edit and organize the menu categories."
        drawer
      >
        {categoryNotice && <div className="admin-alert admin-alert--success">{categoryNotice}</div>}
        <form className="admin-form" onSubmit={saveCategory}>
          {categoryFormError && <div className="admin-alert admin-alert--error">{categoryFormError}</div>}
          <label className="admin-field">
            <span>{editingCategoryId ? 'Editing category' : 'New category'}</span>
            <input
              value={categoryDraft.name}
              onChange={(event) => setCategoryDraft({ ...categoryDraft, name: event.target.value })}
              placeholder="e.g. Gujarati Thali"
              disabled={categorySaving}
            />
          </label>
          <label className="admin-field">
            <span>Description (optional)</span>
            <textarea
              rows={2}
              value={categoryDraft.description}
              onChange={(event) => setCategoryDraft({ ...categoryDraft, description: event.target.value })}
              placeholder="Short category description"
              disabled={categorySaving}
            />
          </label>
          <label className="admin-field">
            <span>Image URL (optional)</span>
            <input
              value={categoryDraft.imageUrl}
              onChange={(event) => setCategoryDraft({ ...categoryDraft, imageUrl: event.target.value })}
              placeholder="/menu/category-image.jpg"
              disabled={categorySaving}
            />
          </label>
          <label className="admin-field">
            <span>Sort order</span>
            <input
              type="number"
              min="0"
              max="999"
              step="1"
              value={categoryDraft.sortOrder}
              onChange={(event) => setCategoryDraft({ ...categoryDraft, sortOrder: event.target.value })}
              disabled={categorySaving}
            />
          </label>
          <label className="admin-field">
            <span>Visibility</span>
            <select
              value={categoryDraft.isActive ? 'active' : 'hidden'}
              onChange={(event) => setCategoryDraft({ ...categoryDraft, isActive: event.target.value === 'active' })}
              disabled={categorySaving}
            >
              <option value="active">Active</option>
              <option value="hidden">Hidden</option>
            </select>
          </label>
          <div className="admin-dialog__actions">
            {editingCategoryId && (
              <button type="button" className="admin-btn admin-btn--ghost" onClick={resetCategoryForm} disabled={categorySaving}>
                Cancel edit
              </button>
            )}
            <button type="submit" className="admin-btn admin-btn--primary" disabled={categorySaving}>
              {categorySaving ? 'Saving…' : editingCategoryId ? 'Save category' : 'Add category'}
            </button>
          </div>
        </form>

        <hr className="admin-rule" />
        <h3 className="admin-subhead">Menu categories</h3>
        {categories.length === 0 ? (
          <div className="admin-empty">No categories yet.</div>
        ) : (
          <div className="admin-table admin-table--categories">
            {categories.map((category) => (
              <div className="admin-table__row admin-table__row--categories" key={category.id}>
                <div className="admin-item-cell">
                  <strong>{category.name}</strong>
                  <span>
                    {category.itemCount ?? 0} {category.itemCount === 1 ? 'item' : 'items'} · Sort {category.sortOrder ?? 0}
                  </span>
                </div>
                <AdminBadge tone={category.isActive ? 'green' : 'amber'} dot>
                  {category.isActive ? 'Active' : 'Hidden'}
                </AdminBadge>
                <span className="admin-actions">
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--xs"
                    onClick={() => startEditCategory(category)}
                    disabled={categorySaving}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger admin-btn--xs"
                    onClick={() => {
                      setCategoryDeleteError('')
                      setCategoryDeleteTarget(category)
                    }}
                    disabled={categorySaving}
                  >
                    Delete
                  </button>
                </span>
              </div>
            ))}
          </div>
        )}
      </AdminDialog>

      <AdminDialog
        open={Boolean(categoryDeleteTarget)}
        onClose={() => setCategoryDeleteTarget(null)}
        title={categoryDeleteTarget ? `Delete "${categoryDeleteTarget.name}"?` : 'Delete category?'}
        subtitle="Categories with menu items cannot be deleted until their items are moved or removed."
      >
        {categoryDeleteError && <div className="admin-alert admin-alert--error">{categoryDeleteError}</div>}
        <label className="admin-field">
          <span>Selected category</span>
          <input value={categoryDeleteTarget?.name || ''} readOnly />
        </label>
        <div className="admin-dialog__actions">
          <button
            type="button"
            className="admin-btn admin-btn--ghost"
            onClick={() => setCategoryDeleteTarget(null)}
            disabled={categorySaving}
          >
            Keep category
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={confirmDeleteCategory} disabled={categorySaving}>
            {categorySaving ? 'Deleting…' : 'Delete category'}
          </button>
        </div>
      </AdminDialog>

      <AdminDialog
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add new item"
        subtitle="Create a new dish in the restaurant menu."
        drawer
      >
        <form className="admin-form" onSubmit={saveDraft}>
          {formError && <div className="admin-alert admin-alert--error">{formError}</div>}
          <label className="admin-field">
            <span>Item name</span>
            <input
              value={draft.name}
              onChange={(event) => setDraft({ ...draft, name: event.target.value })}
              placeholder="e.g. Seasonal Gujarati Thali"
              disabled={isSaving}
            />
          </label>
          <label className="admin-field">
            <span>Category</span>
            <select
              value={draft.categoryId}
              onChange={(event) => setDraft({ ...draft, categoryId: event.target.value })}
              disabled={isSaving}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
          <label className="admin-field">
            <span>Price in INR</span>
            <input
              type="number"
              min="0"
              step="1"
              value={draft.price}
              onChange={(event) => setDraft({ ...draft, price: event.target.value })}
              placeholder="250"
              disabled={isSaving}
            />
          </label>
          <label className="admin-field">
            <span>Description</span>
            <textarea
              rows={2}
              value={draft.description}
              onChange={(event) => setDraft({ ...draft, description: event.target.value })}
              placeholder="Rotli, seasonal shaak, dal, rice and sweet"
              disabled={isSaving}
            />
          </label>
          <label className="admin-field">
            <span>Image URL (optional)</span>
            <input
              value={draft.imageUrl}
              onChange={(event) => setDraft({ ...draft, imageUrl: event.target.value })}
              placeholder="/images/dish-gujarati-thali.jpg"
              disabled={isSaving}
            />
          </label>
          <label className="admin-field">
            <span>Availability</span>
            <select
              value={draft.isAvailable ? 'available' : 'hidden'}
              onChange={(event) => setDraft({ ...draft, isAvailable: event.target.value === 'available' })}
              disabled={isSaving}
            >
              <option value="available">Available</option>
              <option value="hidden">Hidden</option>
            </select>
          </label>
          <button type="submit" className="admin-btn admin-btn--primary admin-form__submit" disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save item'}
          </button>
        </form>
      </AdminDialog>

      <AdminDialog
        open={Boolean(editItem)}
        onClose={() => {
          setEditItem(null)
          setEditDraft(null)
        }}
        title="Edit item"
        subtitle="Update item details, pricing and availability."
        drawer
      >
        {editDraft && (
          <form className="admin-form" onSubmit={saveEdit}>
            {formError && <div className="admin-alert admin-alert--error">{formError}</div>}
            <label className="admin-field">
              <span>Item name</span>
              <input
                value={editDraft.name}
                onChange={(event) => setEditDraft({ ...editDraft, name: event.target.value })}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Category</span>
              <select
                value={editDraft.categoryId}
                onChange={(event) => setEditDraft({ ...editDraft, categoryId: event.target.value })}
                disabled={isSaving}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="admin-field">
              <span>Price in INR</span>
              <input
                type="number"
                min="0"
                step="1"
                value={editDraft.price}
                onChange={(event) => setEditDraft({ ...editDraft, price: event.target.value })}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Description</span>
              <textarea
                rows={2}
                value={editDraft.description}
                onChange={(event) => setEditDraft({ ...editDraft, description: event.target.value })}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Current options</span>
              <input value={editDraft.currentOptions} readOnly />
            </label>
            <label className="admin-field">
              <span>Availability</span>
              <select
                value={editDraft.isAvailable ? 'available' : 'hidden'}
                onChange={(event) => setEditDraft({ ...editDraft, isAvailable: event.target.value === 'available' })}
                disabled={isSaving}
              >
                <option value="available">Available</option>
                <option value="hidden">Hidden</option>
              </select>
            </label>
            <button type="submit" className="admin-btn admin-btn--primary admin-form__submit" disabled={isSaving}>
              {isSaving ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        )}
      </AdminDialog>

      <AdminDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Delete item?"
        subtitle="Deleting removes the item from the published menu. Review the selected dish before confirming."
      >
        {formError && <div className="admin-alert admin-alert--error">{formError}</div>}
        <label className="admin-field">
          <span>Selected item</span>
          <input value={deleteTarget?.name || ''} readOnly />
        </label>
        <div className="admin-dialog__actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setDeleteTarget(null)} disabled={isSaving}>
            Keep item
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={confirmDelete} disabled={isSaving}>
            {isSaving ? 'Deleting…' : 'Delete item'}
          </button>
        </div>
      </AdminDialog>

      <AdminDialog
        open={Boolean(savedMessage)}
        onClose={() => setSavedMessage('')}
        title="Changes saved"
        subtitle={savedMessage}
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedMessage('')}>
          Done
        </button>
      </AdminDialog>
    </div>
  )
}
