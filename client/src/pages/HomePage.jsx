import { Link } from 'react-router-dom';

const DUMMY_ADVENTURES = [
  {
    id: 1,
    title: 'Patagonia End to End',
    description:
      'Three weeks through wind-scoured plains and glacial peaks — no itinerary, no guide, just a compass and stubbornness.',
    image: 'https://picsum.photos/seed/patagonia/400/250',
  },
  {
    id: 2,
    title: 'Moto Diaries: Baja 1000',
    description:
      'Riding the Baja Peninsula on a borrowed bike held together by zip ties, prayers, and Tecate.',
    image: 'https://picsum.photos/seed/baja/400/250',
  },
  {
    id: 3,
    title: 'Solo in the Dolomites',
    description:
      'Via ferrata at dawn, wild camping above the clouds, and a goat that stole my breakfast.',
    image: 'https://picsum.photos/seed/dolomites/400/250',
  },
];

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="hero-eyebrow">Adventure Magazine</p>
          <h1 className="hero-headline">Chase the Unknown</h1>
          <p className="hero-sub">
            Discover raw, unfiltered adventures from people who refuse to stay put.
            Document yours. Inspire the next wanderer.
          </p>
          <div className="hero-actions">
            <Link to="/adventures" className="btn btn-primary">
              Explore Adventures
            </Link>
            <Link to="/signup" className="btn btn-outline">
              Sign Up
            </Link>
            <Link to="/login" className="btn btn-ghost">
              Log In
            </Link>
          </div>
        </div>
        <div className="hero-scroll-hint">&#8595; Scroll</div>
      </section>

      <section className="latest-adventures">
        <div className="container">
          <div className="section-header">
            <span className="section-tag">Fresh Tracks</span>
            <h2 className="section-title">Latest Adventures</h2>
            <p className="section-sub">
              Stories from the road, the trail, and everywhere in between.
            </p>
          </div>
          <div className="cards-grid">
            {DUMMY_ADVENTURES.map((adv) => (
              <article key={adv.id} className="adventure-card">
                <div className="card-img-wrapper">
                  <img src={adv.image} alt={adv.title} className="card-img" />
                  <div className="card-img-overlay" />
                </div>
                <div className="card-body">
                  <h3 className="card-title">{adv.title}</h3>
                  <p className="card-desc">{adv.description}</p>
                  <Link to="/adventures" className="card-link">
                    Read More &rarr;
                  </Link>
                </div>
              </article>
            ))}
          </div>
          <div className="see-all-wrapper">
            <Link to="/adventures" className="btn btn-outline">
              See All Adventures
            </Link>
          </div>
        </div>
      </section>

      <section className="cta-strip">
        <div className="container cta-inner">
          <div>
            <h2 className="cta-heading">Got a story to tell?</h2>
            <p className="cta-text">Share your adventure with the pack.</p>
          </div>
          <Link to="/adventures/create" className="btn btn-primary">
            Create Adventure
          </Link>
        </div>
      </section>
    </>
  );
}
