import { Link } from 'react-router-dom'
import { ArrowUpRight, Flame, Heart, Plus, Sparkle, Star } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SiteFooter } from '../components/Footer.jsx'
import TestimonialCarousel from '../components/TestimonialCarousel.jsx'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR, guestNotes, homeCategories, homeFavorites, getDish } from '../data/menu'
import { handleDishImageError } from '../data/dishImages'

const favoriteImageStyles = {
  'gujarati-thali': { objectFit: 'cover', objectPosition: 'center top' },
  khandvi: { objectFit: 'cover', objectPosition: 'center 52%' },
  'fafda-jalebi': { objectFit: 'cover', objectPosition: 'center top' },
}

const favoriteBadges = {
  'gujarati-thali': { label: 'Bestseller', icon: Star, tone: 'gold' },
  khandvi: { label: 'Popular', icon: Flame, tone: 'flame' },
  'fafda-jalebi': { label: 'Morning Classic', icon: Heart, tone: 'heart' },
}

const categoryImageStyles = {
  'gujarati-nasta': { objectFit: 'cover', objectPosition: 'center 50%' },
  breakfast: { objectFit: 'cover', objectPosition: 'center 48%' },
  snacks: { objectFit: 'cover', objectPosition: 'center 52%' },
  meals: { objectFit: 'cover', objectPosition: 'center 72%' },
  drinks: { objectFit: 'cover', objectPosition: 'center 45%' },
  sweets: { objectFit: 'cover', objectPosition: 'center 52%' },
}

function EyebrowMark() {
  return (
    <svg className="hf-mark" viewBox="0 0 46 12" aria-hidden="true" focusable="false">
      <path
        d="M23 1l2.5 3.7L29.5 6l-4 1.3L23 11l-2.5-3.7L16.5 6l4-1.3Z"
        fill="currentColor"
      />
      <path
        d="M10.5 6L13 3.6L15.5 6L13 8.4ZM35.5 6L33 3.6L30.5 6L33 8.4Z"
        fill="currentColor"
        opacity=".7"
      />
      <path d="M1 6h6M39 6h6" stroke="currentColor" strokeWidth="1" strokeLinecap="round" />
    </svg>
  )
}

function CategoryGem() {
  return (
    <svg className="hf-cat__gem" viewBox="0 0 18 18" aria-hidden="true" focusable="false">
      <path d="M9 1.5C10.3 5 10.3 5.5 9 7.6C7.7 5.5 7.7 5 9 1.5Z" fill="currentColor" />
      <path d="M16.5 9C13 10.3 12.5 10.3 10.4 9C12.5 7.7 13 7.7 16.5 9Z" fill="currentColor" />
      <path d="M9 16.5C7.7 13 7.7 12.5 9 10.4C10.3 12.5 10.3 13 9 16.5Z" fill="currentColor" />
      <path d="M1.5 9C5 7.7 5.5 7.7 7.6 9C5.5 10.3 5 10.3 1.5 9Z" fill="currentColor" />
      <circle cx="9" cy="9" r="1.2" fill="currentColor" />
    </svg>
  )
}

export default function Home() {
  const { addItem } = useShop()

  function handleAdd(slug) {
    const dish = getDish(slug)
    if (dish) addItem(dish)
  }

  return (
    <div className="page page--home">
      <Navbar />
      <main>
        <section className="hero">
          <div className="hero__media">
            <img src="/images/homefinal.png" alt="A generous Gujarati thali spread on a brass platter" />
          </div>
          <div className="hero__blur" aria-hidden="true" />
          <div className="hero__scrim" aria-hidden="true" />
          <div className="hero__content container">
            <span className="eyebrow eyebrow--gold hero__eyebrow">
              <Sparkle size={11} /> From Gujarat, with love
            </span>
            <h1 className="hero__title">
              <span>Good food</span>
              <span>has a</span>
              <span>
                <em className="gold-italic">home.</em>
              </span>
            </h1>
            <p className="hero__text">
              Gujarati comfort food, from the first crisp bite of fafda to the last spoonful of dal. Pull up a
              chair.
            </p>
            <div className="hero__actions">
              <Link to="/menu" className="btn btn--gold btn--lg">
                Order Now <ArrowUpRight size={14} />
              </Link>
              <Link to="/menu" className="btn btn--outline btn--lg">
                Explore Menu
              </Link>
            </div>
          </div>
        </section>

        <div className="home-canvas">
          <img className="home-canvas__wave" src="/sections/top-wave.svg" alt="" aria-hidden="true" />

          <section className="hf-favorites" aria-labelledby="hf-favorites-title">
            <img
              className="hf-favorites__palace hf-favorites__palace--left"
              src="/sections/palace-left.svg"
              alt=""
              aria-hidden="true"
            />
            <img
              className="hf-favorites__palace hf-favorites__palace--right"
              src="/sections/palace-right.svg"
              alt=""
              aria-hidden="true"
            />
            <div className="hf-wrap hf-favorites__wrap">
              <header className="hf-head hf-head--center">
                <span className="hf-eyebrow">
                  <EyebrowMark />
                  <span>Chef&rsquo;s Signature Collection</span>
                  <EyebrowMark />
                </span>
                <h2 id="hf-favorites-title" className="hf-title">
                  The usual favorites.
                </h2>
                <p className="hf-sub">Handpicked Gujarati delights that our guests love the most.</p>
              </header>
              <Link to="/menu" className="hf-viewall">
                View Full Menu <ArrowUpRight size={14} aria-hidden="true" />
              </Link>

              <div className="hf-fav-grid">
                {homeFavorites.map((item) => {
                  const badge = favoriteBadges[item.slug]
                  const BadgeIcon = badge ? badge.icon : null
                  return (
                    <article className="hf-fav" key={item.slug}>
                      <div className="hf-fav__media">
                        <img
                          src={item.image}
                          alt={item.name}
                          style={favoriteImageStyles[item.slug]}
                          loading="lazy"
                          onError={handleDishImageError}
                        />
                        {badge ? (
                          <span className={`hf-badge hf-badge--${badge.tone}`}>
                            {BadgeIcon ? <BadgeIcon size={11} aria-hidden="true" /> : null}
                            {badge.label}
                          </span>
                        ) : null}
                      </div>
                      <div className="hf-fav__body">
                        <h3 className="hf-fav__title">{item.name}</h3>
                        <p className="hf-fav__desc">{item.description}</p>
                        <div className="hf-fav__footer">
                          <span className="hf-fav__price">{formatINR(item.price)}</span>
                          <button
                            type="button"
                            className="hf-addbtn"
                            onClick={() => handleAdd(item.slug)}
                            aria-label={`Add ${item.name} to cart`}
                          >
                            Add to Cart <Plus size={13} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>

          <section className="hf-cats" aria-labelledby="hf-cats-title">
            <div className="hf-wrap hf-wrap--cats">
              <header className="hf-head hf-head--center">
                <span className="hf-eyebrow">
                  <EyebrowMark />
                  <span>Browse by Craving</span>
                  <EyebrowMark />
                </span>
                <h2 id="hf-cats-title" className="hf-title">
                  Find your kind of <em className="hf-em">hungry</em>.
                </h2>
              </header>

              <ul className="hf-cat-grid">
                {homeCategories.map((category, index) => (
                  <li className="hf-cat-cell" key={category.slug}>
                    <Link
                      to={`/menu?category=${category.slug}`}
                      className="hf-cat"
                      aria-label={`${category.name} — ${category.count} items`}
                    >
                      <span className="hf-cat__bg" aria-hidden="true" />
                      <span className="hf-cat__inner">
                        <span className="hf-cat__media">
                          <img
                            src={category.image}
                            alt=""
                            style={categoryImageStyles[category.slug]}
                            loading="lazy"
                            onError={handleDishImageError}
                          />
                        </span>
                        <span className="hf-cat__label">
                          <span className="hf-cat__name">{category.name}</span>
                          <CategoryGem />
                          <span className="hf-sr">{category.count} items</span>
                        </span>
                      </span>
                    </Link>
                    {index < homeCategories.length - 1 ? (
                      <svg className="hf-cat-cell__spark" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
                        <path
                          d="M8 1l1.7 5.3L15 8l-5.3 1.7L8 15l-1.7-5.3L1 8l5.3-1.7Z"
                          fill="currentColor"
                          opacity=".55"
                        />
                      </svg>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="hf-feast" aria-labelledby="hf-feast-title">
            <div className="hf-wrap hf-wrap--wide">
              <div className="hf-feast__banner">
                <img
                  className="hf-feast__mandala hf-feast__mandala--tl"
                  src="/sections/feast-mandala.svg"
                  alt=""
                  aria-hidden="true"
                />
                <img
                  className="hf-feast__mandala hf-feast__mandala--bl"
                  src="/sections/feast-mandala.svg"
                  alt=""
                  aria-hidden="true"
                />
                <img
                  className="hf-feast__mandala hf-feast__mandala--tr"
                  src="/sections/feast-mandala.svg"
                  alt=""
                  aria-hidden="true"
                />
                <img
                  className="hf-feast__mandala hf-feast__mandala--br"
                  src="/sections/feast-mandala.svg"
                  alt=""
                  aria-hidden="true"
                />

                <div className="hf-feast__content">
                  <span className="hf-eyebrow hf-eyebrow--left">
                    <Sparkle size={10} aria-hidden="true" />
                    <span>Aangan Special</span>
                  </span>
                  <h2 id="hf-feast-title" className="hf-feast__title">
                    A Feast Worth <em className="hf-em">Sharing.</em>
                  </h2>
                  <p className="hf-feast__text">
                    Experience our signature Gujarati Thali, filled with authentic flavours and the warmth of
                    Gujarat.
                  </p>
                  <Link to="/menu/gujarati-thali" className="hf-feast__btn">
                    Order Gujarati Thali <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>

                <div className="hf-feast__media">
                  <div className="hf-feast__photo">
                    <img
                      src="/images/feast-thali.jpg"
                      alt="A brass Gujarati thali with rotli, rice and shaak"
                      loading="lazy"
                      onError={handleDishImageError}
                    />
                  </div>
                  <svg
                    className="hf-feast__seam"
                    viewBox="0 0 400 300"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <defs>
                      <linearGradient id="hfFeastSeam" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0" stopColor="#F6E6BE" />
                        <stop offset=".45" stopColor="#D4AF67" />
                        <stop offset="1" stopColor="#B88A36" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M134 0C114 20 96 44 80 74C66 100 40 126 40 150C40 174 66 200 80 226C96 256 114 280 134 300"
                      fill="none"
                      stroke="url(#hfFeastSeam)"
                      strokeWidth="2.4"
                      vectorEffect="non-scaling-stroke"
                    />
                    <path
                      d="M128 0C108 20 90 44 74 74C60 100 34 126 34 150C34 174 60 200 74 226C90 256 108 280 128 300"
                      fill="none"
                      stroke="#D4AF67"
                      strokeOpacity=".45"
                      strokeWidth="1"
                      vectorEffect="non-scaling-stroke"
                    />
                  </svg>
                </div>
              </div>
            </div>
          </section>

          <section className="hf-heritage" id="story" aria-labelledby="hf-heritage-title">
            <div className="hf-wrap hf-wrap--wide">
              <div className="hf-heritage__card">
                <div className="hf-heritage__media">
                  <img
                    src="/images/heritage-hands.jpg"
                    alt="Hands rolling fresh rotli dough in a traditional kitchen"
                    loading="lazy"
                  />
                </div>
                <div className="hf-heritage__body">
                  <img
                    className="hf-heritage__palace"
                    src="/sections/heritage-palace.svg"
                    alt=""
                    aria-hidden="true"
                  />
                  <span className="hf-eyebrow hf-eyebrow--left">
                    <Sparkle size={10} aria-hidden="true" />
                    <span>Our Heritage</span>
                  </span>
                  <h2 id="hf-heritage-title" className="hf-heritage__title">
                    A Tradition Served <em className="hf-em">With Love.</em>
                  </h2>
                  <p className="hf-heritage__text">
                    Inspired by Gujarat&rsquo;s rich food culture, AANGAN brings traditional recipes, familiar
                    flavours and heartfelt hospitality to every table.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="hf-notes" aria-labelledby="hf-notes-title">
            <div className="hf-wrap hf-wrap--notes">
              <header className="hf-head hf-head--center">
                <span className="hf-eyebrow">
                  <EyebrowMark />
                  <span>Guest Experiences</span>
                  <EyebrowMark />
                </span>
                <h2 id="hf-notes-title" className="hf-title">
                  Around the table.
                </h2>
                <p className="hf-sub">Illustrative testimonials, not real customer reviews.</p>
              </header>
              <TestimonialCarousel notes={guestNotes} />
            </div>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  )
}
