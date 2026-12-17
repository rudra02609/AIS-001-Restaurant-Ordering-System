import { useNavigate } from 'react-router-dom'
import { ArrowUpRight, X } from 'lucide-react'
import Modal from './Modal.jsx'

const sampleDishes = [
  { slug: 'gujarati-thali', name: 'Gujarati Thali' },
  { slug: 'khandvi', name: 'Khandvi' },
  { slug: 'masala-chaas', name: 'Masala Chaas' },
]

export function SearchPanel({ open, onClose }) {
  const navigate = useNavigate()

  function goToDish(slug) {
    onClose()
    navigate(`/menu/${slug}`)
  }

  return (
    <Modal open={open} onClose={onClose} className="popover" overlayClassName="modal-overlay--popover">
      <div className="popover__head">
        <span className="eyebrow">Menu / Search</span>
        <button type="button" className="icon-btn icon-btn--box" aria-label="Close search" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <h3 className="popover__title">Find a dish.</h3>
      <p className="popover__text">Try a sample search. Free typing is not part of this demo.</p>
      <div className="popover__list">
        {sampleDishes.map((dish) => (
          <button key={dish.slug} type="button" className="popover__option" onClick={() => goToDish(dish.slug)}>
            <span>{dish.name}</span>
            <ArrowUpRight size={15} />
          </button>
        ))}
        <button type="button" className="popover__option" onClick={onClose}>
          <span>Try “pizza”</span>
        </button>
      </div>
    </Modal>
  )
}

const sortOptions = [
  { id: 'house', label: 'House order' },
  { id: 'price-asc', label: 'Price: low to high' },
  { id: 'price-desc', label: 'Price: high to low' },
]

export function SortPanel({ open, onClose, value, onChange }) {
  return (
    <Modal open={open} onClose={onClose} className="popover" overlayClassName="modal-overlay--popover">
      <div className="popover__head">
        <span className="eyebrow">Menu / Sort</span>
        <button type="button" className="icon-btn icon-btn--box" aria-label="Close sort" onClick={onClose}>
          <X size={16} />
        </button>
      </div>
      <h3 className="popover__title">Sort the menu.</h3>
      <p className="popover__text">Pick how to display dishes.</p>
      <div className="popover__list">
        {sortOptions.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`popover__option ${value === option.id ? 'popover__option--active' : ''}`}
            onClick={() => {
              onChange(option.id)
              onClose()
            }}
          >
            <span>{option.label}</span>
          </button>
        ))}
      </div>
    </Modal>
  )
}
