import { Link } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { THALI_SLUGS, formatINR } from '../data/menu'
import { getDishImageStyle, handleDishImageError } from '../data/dishImages'

export default function DishCard({ dish, onAdd }) {
  const isThali = THALI_SLUGS.includes(dish.slug)
  return (
    <article className="dish-card">
      <Link
        to={`/menu/${dish.slug}`}
        className={`dish-card__media${isThali ? ' dish-card__media--thali' : ''}`}
        aria-label={`View ${dish.name}`}
      >
        <img
          src={dish.image}
          alt={dish.name}
          loading="lazy"
          style={getDishImageStyle(dish.slug)}
          onError={handleDishImageError}
        />
      </Link>
      <div className="dish-card__body">
        <span className="veg-label">
          <span className="veg-label__mark">
            <span className="veg-label__dot" />
          </span>
          Veg
        </span>
        <Link to={`/menu/${dish.slug}`} className="dish-card__title-link">
          <h3 className="dish-card__title">{dish.name}</h3>
        </Link>
        <p className="dish-card__desc">{dish.description}</p>
        <div className="dish-card__footer">
          <span className="dish-card__price">{formatINR(dish.price)}</span>
          <button type="button" className="btn btn--forest btn--sm dish-card__add" onClick={() => onAdd(dish)}>
            Add to cart <Plus size={12} />
          </button>
        </div>
      </div>
    </article>
  )
}
