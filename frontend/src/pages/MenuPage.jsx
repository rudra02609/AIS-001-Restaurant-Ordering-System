import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { MenuFooter } from '../components/Footer.jsx'
import DishCard from '../components/DishCard.jsx'
import { SearchPanel, SortPanel } from '../components/Panels.jsx'
import { useMenu } from '../context/MenuContext.jsx'
import { useShop } from '../context/ShopContext.jsx'

const sortLabels = {
  house: 'House order',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
}

export default function MenuPage() {
  const { addItem } = useShop()
  const { categories, isLoading, isError, error, reload } = useMenu()
  const [searchParams] = useSearchParams()
  const paramCategory = searchParams.get('category') || 'all'
  const [activeCategory, setActiveCategory] = useState(
    categories.some((category) => category.slug === paramCategory) ? paramCategory : 'all',
  )
  const [sort, setSort] = useState('house')
  const [searchOpen, setSearchOpen] = useState(false)
  const [sortOpen, setSortOpen] = useState(false)

  useEffect(() => {
    setActiveCategory(
      categories.some((category) => category.slug === paramCategory) ? paramCategory : 'all',
    )
  }, [paramCategory, categories])

  const visibleCategories = useMemo(() => {
    const list = activeCategory === 'all' ? categories : categories.filter((category) => category.slug === activeCategory)
    if (sort === 'house') return list
    return list.map((category) => {
      const items = [...category.items].sort((a, b) =>
        sort === 'price-asc' ? a.price - b.price : b.price - a.price,
      )
      return { ...category, items }
    })
  }, [activeCategory, sort, categories])

  function handleAdd(dish) {
    addItem(dish, 1, { quick: false })
  }

  return (
    <div className="page page--menu">
      <Navbar />
      <main>
        <div className="menu-heritage-stage">
          <div className="menu-heritage-bg" aria-hidden="true">
            <img
              src="/menu/menubackground.png"
              alt=""
              className="menu-heritage-bg__img"
            />
            <div className="menu-heritage-bg__veil" />
          </div>

          <div className="container menu-toolbar">
          <div className="menu-searchbar">
            <button
              type="button"
              className="menu-searchbar__main"
              onClick={() => setSearchOpen(true)}
              aria-label="Open dish search"
            >
              <Search size={17} />
              <span className="menu-searchbar__placeholder">Search dishes, ingredients or categories</span>
            </button>
            <button type="button" className="menu-searchbar__sort" onClick={() => setSortOpen(true)}>
              {sortLabels[sort]} <ChevronDown size={14} />
            </button>
          </div>
          <div className="menu-filters" role="tablist" aria-label="Menu categories">
            <button
              type="button"
              className={`menu-filter ${activeCategory === 'all' ? 'menu-filter--active' : ''}`}
              onClick={() => setActiveCategory('all')}
            >
              All items
            </button>
            {categories.map((category) => (
              <button
                key={category.slug}
                type="button"
                className={`menu-filter ${activeCategory === category.slug ? 'menu-filter--active' : ''}`}
                onClick={() => setActiveCategory(category.slug)}
              >
                {category.name}
              </button>
            ))}
          </div>
        </div>

        <div className="container menu-body">
          {isLoading && (
            <div className="menu-empty">
              <span className="eyebrow">Loading</span>
              <h2>Setting the table…</h2>
              <p>Fetching the latest menu from the kitchen.</p>
            </div>
          )}
          {isError && (
            <div className="menu-empty">
              <span className="eyebrow">Menu unavailable</span>
              <h2>We couldn’t reach the kitchen.</h2>
              <p>{error}</p>
              <button type="button" className="btn btn--forest" onClick={reload}>
                Try again
              </button>
            </div>
          )}
          {!isLoading &&
            !isError &&
            visibleCategories.map((category) => {
              const categoryIndex = categories.findIndex((entry) => entry.slug === category.slug) + 1
              return (
                <section className="menu-category" id={category.slug} key={category.slug}>
                  <div className="menu-category__head">
                    <span className="eyebrow">
                      {String(categoryIndex).padStart(2, '0')} / {category.items.length} dishes
                    </span>
                    <h2 className="menu-category__title">{category.name}</h2>
                    <p className="menu-category__sub">{category.tagline}</p>
                  </div>
                  <div className="dish-grid">
                    {category.items.map((dish) => (
                      <DishCard key={dish.slug} dish={dish} onAdd={handleAdd} />
                    ))}
                  </div>
                </section>
              )
            })}
          {!isLoading && !isError && visibleCategories.length === 0 && (
            <div className="menu-empty">
              <span className="eyebrow">Nothing here yet</span>
              <h2>This section is still warming up.</h2>
              <p>Try another category — the kitchen has plenty more to share.</p>
            </div>
          )}
          <p className="menu-note">AIS-001 / Fictional restaurant demo · Prices in INR, incl. 5% tax at checkout.</p>
          </div>
        </div>
      </main>
      <MenuFooter />
      <SearchPanel open={searchOpen} onClose={() => setSearchOpen(false)} />
      <SortPanel open={sortOpen} onClose={() => setSortOpen(false)} value={sort} onChange={setSort} />
    </div>
  )
}
