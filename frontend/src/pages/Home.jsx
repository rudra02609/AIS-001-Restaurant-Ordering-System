import { Link } from 'react-router-dom'
import { ArrowRight, ArrowUpRight, Plus, Sparkle } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SiteFooter } from '../components/Footer.jsx'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR, guestNotes, homeCategories, homeFavorites, getDish } from '../data/menu'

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
            <img src="/images/hero-thali.jpg" alt="A generous Gujarati thali spread on a brass platter" />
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

        <div className="info-strip">
          <div className="container info-strip__inner">
            <span className="info-strip__item">
              <Sparkle size={10} /> All vegetarian <em>Gujarati classics</em>
            </span>
            <span className="info-strip__item">
              <Sparkle size={10} /> Your way <em>Delivery or pickup</em>
            </span>
            <span className="info-strip__item">
              <Sparkle size={10} /> Ahmedabad <em>Fictional kitchen demo</em>
            </span>
          </div>
        </div>

        <section className="section section--beige favorites">
          <div className="container">
            <div className="section-head">
              <div>
                <span className="eyebrow">01 / From the kitchen</span>
                <h2 className="section-title">The usual favorites.</h2>
                <p className="section-sub">The dishes we always make room for.</p>
              </div>
              <Link to="/menu" className="btn btn--ghost-dark btn--small section-head__action">
                See the full menu <ArrowUpRight size={14} />
              </Link>
            </div>
            <div className="favorites__grid">
              {homeFavorites.map((item) => (
                <article className="fav-card" key={item.slug}>
                  <div className="fav-card__media">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="fav-card__body">
                    <h3 className="fav-card__title">{item.name}</h3>
                    <p className="fav-card__desc">{item.description}</p>
                    <div className="fav-card__footer">
                      <span className="price">{formatINR(item.price)}</span>
                      <button type="button" className="btn btn--forest btn--sm" onClick={() => handleAdd(item.slug)}>
                        Add <Plus size={13} />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--beige browse">
          <div className="container">
            <div className="section-head section-head--stack">
              <div>
                <span className="eyebrow">02 / Browse the menu</span>
                <h2 className="section-title">
                  Find your kind of <em className="gold-italic">hungry</em>.
                </h2>
              </div>
            </div>
            <div className="cat-grid">
              {homeCategories.map((category, index) => (
                <Link key={category.slug} to={`/menu?category=${category.slug}`} className="cat-tile">
                  <div className="cat-tile__media">
                    <img src={category.image} alt="" />
                  </div>
                  <div className="cat-tile__meta">
                    <span>
                      {String(index + 1).padStart(2, '0')} / {category.count} items
                    </span>
                    <span className="cat-tile__arrow">
                      <ArrowRight size={12} />
                    </span>
                  </div>
                  <span className="cat-tile__name">{category.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="section section--beige feast-wrap">
          <div className="container">
            <div className="feast">
              <div className="feast__content">
                <span className="eyebrow eyebrow--gold feast__eyebrow">
                  <Sparkle size={10} /> AANGAN special
                </span>
                <h2 className="feast__title">
                  A Feast Worth <em className="gold-italic">Sharing.</em>
                </h2>
                <p className="feast__text">
                  Discover our signature Gujarati Thali, filled with authentic flavours and the warmth of
                  Gujarat.
                </p>
                <p className="feast__note">Every meal feels like a celebration.</p>
                <Link to="/menu/gujarati-thali" className="btn btn--gold btn--small feast__btn">
                  Explore signature thali <ArrowRight size={12} aria-hidden="true" />
                </Link>
              </div>
              <div className="feast__media">
                <img src="/images/feast-thali.jpg" alt="A brass Gujarati thali with rotli, rice and shaak" />
              </div>
            </div>
          </div>
        </section>

        <section className="section section--beige heritage" id="story">
          <div className="container heritage__grid">
            <div className="heritage__media">
              <img src="/images/heritage-hands.jpg" alt="Hands rolling fresh rotli dough in a traditional kitchen" />
            </div>
            <div className="heritage__card">
              <span className="eyebrow eyebrow--gold">
                <Sparkle size={10} /> Our heritage
              </span>
              <h2 className="heritage__title">
                A Tradition Served <em className="gold-italic">With Love.</em>
              </h2>
              <p className="heritage__text">
                Inspired by Gujarat’s rich food culture, AANGAN brings traditional recipes, familiar flavours and
                heartfelt hospitality to every table.
              </p>
              <div className="heritage__rule">
                <span />
                <Sparkle size={10} />
                <span />
              </div>
              <p className="heritage__signature">Thodu vadhu lo.</p>
              <p className="heritage__signature-note">Because there is always room for one more bite.</p>
            </div>
          </div>
        </section>

        <section className="section section--beige notes">
          <div className="container">
            <div className="section-head section-head--stack">
              <div>
                <span className="eyebrow">03 / Guest notes · Demo</span>
                <h2 className="section-title">Around the table.</h2>
                <p className="section-sub">Illustrative testimonials, not real customer reviews.</p>
              </div>
            </div>
            <div className="notes__grid">
              {guestNotes.map((note) => (
                <figure className={`note-card ${note.className}`} key={note.author}>
                  <blockquote>“{note.quote}”</blockquote>
                  <figcaption>{note.author}</figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <section className="visit" id="visit">
          <div className="container visit__grid">
            <div>
              <span className="eyebrow">04 / Come find us</span>
              <h2 className="visit__title">See you in Ahmedabad.</h2>
              <p className="visit__sub">Illustrative location and opening hours for this demo.</p>
            </div>
            <div className="visit__details">
              <span className="visit__label">Visit &amp; contact</span>
              <p>Navrangpura, Ahmedabad, Gujarat</p>
              <p>Tue–Sun · 8:00 AM–9:30 PM</p>
              <p className="visit__muted">Mon · Closed</p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
