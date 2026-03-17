import { useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import './HomePage.css';

const features = [
  { icon: 'Coffee', title: 'Premium Brews', description: 'Single-origin selections and house blends crafted for depth, clarity, and aroma.' },
  { icon: 'Food', title: 'Artisan Food', description: 'Freshly prepared comfort food and pastries made with premium ingredients.' },
  { icon: 'Stay', title: 'A Space to Stay', description: 'Cozy corners, warm light, and thoughtful interiors designed to slow the day down.' },
  { icon: 'Order', title: 'Order Anywhere', description: 'Seamless dine-in, pickup, and kiosk ordering for your preferred flow.' },
  { icon: 'Fresh', title: 'Always Fresh', description: 'Prepared daily with strict quality checks from first brew to final plate.' },
  { icon: 'Care', title: 'Real Hospitality', description: 'A service culture built on warmth, speed, and genuine care for every guest.' },
];

const fallbackGalleryItems = [
  { label: 'The Interior', bg: 'linear-gradient(160deg,#2a1a10,#1a0f0a)' },
  { label: 'Signature Plates', bg: 'linear-gradient(160deg,#1a0f0a,#3a2010)' },
  { label: 'Cold Drinks', bg: 'linear-gradient(160deg,#2d1a0e,#1a0f0a)' },
  { label: 'Valco Coffee', bg: 'linear-gradient(160deg,#1a0f0a,#2a1a10)' },
  { label: 'Fresh Pastries', bg: 'linear-gradient(160deg,#3a2010,#1a0f0a)' },
  { label: 'Seasonal Favorites', bg: 'linear-gradient(160deg,#1a0f0a,#2d1a0e)' },
];

const marqueeWords = [
  'Handcrafted Coffee', 'Luxury Cafe Experience', 'Fresh Pastries',
  'Warm Hospitality', 'Signature Drinks', 'Crafted Daily', 'ValcoCafe',
];

const roleClassMap = {
  admin: 'role-admin',
  cashier: 'role-cashier',
  barista: 'role-barista',
  customer: 'role-customer',
};

function parseJSON(value, fallback) {
  try {
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function getRoleSlug(user) {
  if (!user) return 'customer';
  if (typeof user.role === 'string') return user.role.toLowerCase();
  if (user.role && typeof user.role.slug === 'string') return user.role.slug.toLowerCase();
  return 'customer';
}

function getInitials(name) {
  if (!name) return 'VC';
  const parts = name.trim().split(/\s+/).slice(0, 2);
  return parts.map((part) => part[0]?.toUpperCase() || '').join('');
}

function getCartCount(cartValue) {
  const parsed = parseJSON(cartValue, []);
  if (Array.isArray(parsed)) return parsed.reduce((sum, item) => sum + Number(item.quantity || item.qty || 1), 0);
  if (parsed && Array.isArray(parsed.items)) return parsed.items.reduce((sum, item) => sum + Number(item.quantity || item.qty || 1), 0);
  return 0;
}

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function MenuPreviewCard({ item, featured }) {
  return (
    <article className={`hp-menu-card ${featured ? 'featured' : ''}`}>
      <div className="media" style={{ background: '#1e1a15' }}>
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.name}
            style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
          />
        ) : (
          <div
            style={{
              width: '100%',
              height: '100%',
              display: 'grid',
              placeItems: 'center',
              background: '#1e1a15',
              color: '#c9922a',
              fontSize: 48,
              fontFamily: "'Cormorant Garamond', serif",
            }}
          >
            {item.name?.charAt(0)?.toUpperCase() || 'V'}
          </div>
        )}
      </div>
      <div className="overlay" style={{ opacity: 1, transform: 'translateY(0)' }}>
        <small>{item.category?.name || 'Menu Item'}</small>
        <h3>{item.name}</h3>
        <p>{formatCurrency(item.price)}</p>
      </div>
    </article>
  );
}

export default function HomePage() {
  const revealRefs = useRef([]);
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [staffOpen, setStaffOpen] = useState(false);
  const [menuItems, setMenuItems] = useState([]);
  const [menuLoading, setMenuLoading] = useState(true);
  const [galleryItems, setGalleryItems] = useState([]);

  const [session, setSession] = useState(() => {
    const token = localStorage.getItem('valcocafe_token') || '';
    const user = parseJSON(localStorage.getItem('valcocafe_user'), null);
    const cartCount = getCartCount(localStorage.getItem('valcocafe_cart'));
    return { token, user, cartCount };
  });

  const isLoggedIn = Boolean(session.token);
  const roleSlug = getRoleSlug(session.user);
  const isStaff = ['admin', 'cashier', 'barista'].includes(roleSlug);

  const cartCountLabel = useMemo(() => {
    if (session.cartCount > 99) return '99+';
    return `${session.cartCount}`;
  }, [session.cartCount]);

  const setRevealRef = (delayStep = 0) => (element) => {
    if (!element) return;
    element.style.setProperty('--reveal-delay', `${delayStep * 0.1}s`);
    revealRefs.current.push(element);
  };

  useEffect(() => {
    const onStorage = () => {
      setSession({
        token: localStorage.getItem('valcocafe_token') || '',
        user: parseJSON(localStorage.getItem('valcocafe_user'), null),
        cartCount: getCartCount(localStorage.getItem('valcocafe_cart')),
      });
    };
    const onScroll = () => setScrolled(window.scrollY > 24);

    window.addEventListener('storage', onStorage);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries, currentObserver) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            currentObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 },
    );

    revealRefs.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen]);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/menu`)
      .then((response) => {
        const available = (response.data || []).filter((item) => item.is_available);
        setMenuItems(available.slice(0, 6));
      })
      .catch(() => setMenuItems([]))
      .finally(() => setMenuLoading(false));
  }, []);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/gallery`)
      .then((response) => setGalleryItems(response.data || []))
      .catch(() => setGalleryItems([]));
  }, []);

  return (
    <div className="hp">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes hpMenuPulse {
          0% { opacity: 0.48; }
          50% { opacity: 0.92; }
          100% { opacity: 0.48; }
        }
      `}</style>

      <header className={`hp-nav ${scrolled ? 'scrolled' : ''}`}>
        <div className="hp-nav-inner">
          <Link className="hp-logo" to="/">Valco<em>Cafe</em></Link>

          <nav className="hp-nav-center" aria-label="Primary">
            <a href="#menu">Menu</a>
            <div className="hp-dd" onMouseLeave={() => setOrderOpen(false)}>
              <button type="button" className="hp-dd-trigger" onMouseEnter={() => setOrderOpen(true)} onClick={() => setOrderOpen((value) => !value)}>Order</button>
              <div className={`hp-dd-menu ${orderOpen ? 'open' : ''}`}>
                <Link to="/menu">Browse Full Menu</Link>
                <Link to="/cart">My Cart</Link>
                <Link to="/order-confirmation">Track Order</Link>
                <div className="divider" />
                <Link to="/kiosk">Kiosk Mode</Link>
              </div>
            </div>
            <a href="#gallery">Gallery</a>
            <a href="#about">Our Story</a>
            <a href="#experience">Experience</a>
          </nav>

          <div className="hp-nav-right">
            <Link to="/cart" className="hp-cart-btn" aria-label="Cart">
              Cart<span>{cartCountLabel}</span>
            </Link>

            {!isLoggedIn ? (
              <>
                <Link to="/login" className="btn-ghost nav-ghost">Sign In</Link>
                <Link to="/menu" className="btn-primary nav-primary">Order Now</Link>
              </>
            ) : (
              <>
                <div className="hp-user-pill">
                  <div className="avatar">{getInitials(session.user?.name)}</div>
                  <div className="user-meta">
                    <strong>{session.user?.name || 'Guest'}</strong>
                    <span className={`role ${roleClassMap[roleSlug] || 'role-customer'}`}>{roleSlug}</span>
                  </div>
                </div>
                {isStaff && (
                  <div className="hp-dd" onMouseLeave={() => setStaffOpen(false)}>
                    <button type="button" className="hp-dd-trigger staff-trigger" onMouseEnter={() => setStaffOpen(true)} onClick={() => setStaffOpen((value) => !value)}>Staff</button>
                    <div className={`hp-dd-menu staff-menu ${staffOpen ? 'open' : ''}`}>
                      <Link to="/staff/pos">POS Screen</Link>
                      <Link to="/staff/queue">Barista Queue</Link>
                      <Link to="/admin/dashboard">Dashboard</Link>
                      <Link to="/admin/menu">Menu Mgmt</Link>
                      <Link to="/admin/staff">Staff</Link>
                      <Link to="/admin/reports">Reports</Link>
                    </div>
                  </div>
                )}
              </>
            )}

            <button type="button" className="hp-hamburger" aria-label="Open Menu" onClick={() => setMobileOpen(true)}>
              <span /><span />
            </button>
          </div>
        </div>
      </header>

      <div className={`hp-mobile-drawer ${mobileOpen ? 'open' : ''}`}>
        <button type="button" aria-label="Close Menu" className="hp-mobile-close" onClick={() => setMobileOpen(false)}>X</button>
        <nav className="hp-mobile-links">
          <a href="#menu" onClick={() => setMobileOpen(false)}>Menu</a>
          <Link to="/menu" onClick={() => setMobileOpen(false)}>Order</Link>
          <a href="#gallery" onClick={() => setMobileOpen(false)}>Gallery</a>
          <a href="#about" onClick={() => setMobileOpen(false)}>Our Story</a>
          <a href="#experience" onClick={() => setMobileOpen(false)}>Experience</a>
          <Link to="/cart" onClick={() => setMobileOpen(false)}>My Cart ({cartCountLabel})</Link>
          <Link to="/kiosk" onClick={() => setMobileOpen(false)}>Kiosk Mode</Link>
          {!isLoggedIn && <Link to="/login" onClick={() => setMobileOpen(false)}>Sign In</Link>}
          {isStaff && (
            <>
              <Link to="/staff/pos" onClick={() => setMobileOpen(false)}>POS Screen</Link>
              <Link to="/staff/queue" onClick={() => setMobileOpen(false)}>Barista Queue</Link>
              <Link to="/admin/dashboard" onClick={() => setMobileOpen(false)}>Dashboard</Link>
            </>
          )}
        </nav>
      </div>

      <section className="hp-hero" id="home">
        <video className="hp-hero-video" src="/videos/valcorecord.mp4" autoPlay muted loop playsInline />
        <div className="hp-hero-bg" />
        <div className="hp-hero-orbs">
          <span className="orb orb-1" />
          <span className="orb orb-2" />
          <span className="orb orb-3" />
        </div>
        <div className="hp-hero-content">
          <p className="hp-hero-eyebrow">Est. 2025 · Valencia City</p>
          <h1 className="hp-hero-title">
            Where Every Sip
            <em>Tells a Story</em>
          </h1>
          <p className="hp-hero-sub">Cinematic coffee moments, artisan comfort food, and warm hospitality in the heart of the city.</p>
          <div className="hp-hero-actions">
            <a href="#menu" className="btn-primary">Explore Menu</a>
            <Link to="/menu" className="btn-ghost">Order Online</Link>
          </div>
        </div>
        <a href="#about" className="hp-scroll-hint" aria-label="Scroll to next section">
          <span>Scroll</span>
          <div className="line" />
        </a>
      </section>

      <section className="hp-marquee" aria-label="Highlights">
        <div className="hp-marquee-track">
          {[...marqueeWords, ...marqueeWords].map((word, index) => (
            <span key={`${word}-${index}`}>{word}<em>✦</em></span>
          ))}
        </div>
      </section>

      <section className="hp-about hp-section" id="about">
        <div className="hp-container hp-about-grid">
          <div>
            <p className="s-label reveal" ref={setRevealRef()}>Our Story</p>
            <h2 className="reveal" ref={setRevealRef(1)}>More than just a<em> cafe.</em></h2>
            <p className="reveal" ref={setRevealRef(2)}>ValcoCafe is built on the idea that every cup and every plate should feel intentional. From bean selection to final plating, each detail is tuned for comfort and quality.</p>
            <p className="reveal" ref={setRevealRef(3)}>We blend cinematic ambiance, handcrafted coffee, and genuine hospitality to make each visit memorable.</p>
            <div className="hp-stats reveal" ref={setRevealRef(4)}>
              <article><strong>50+</strong><span>Menu Items</span></article>
              <article><strong>1K+</strong><span>Guests</span></article>
              <article><strong>4.9★</strong><span>Rating</span></article>
            </div>
          </div>
          <div className="hp-about-portrait reveal" ref={setRevealRef(2)}>
            <div className="portrait-frame">
              <div className="portrait-placeholder">VC</div>
            </div>
            <div className="floating-quote">A cup worth lingering over.</div>
          </div>
        </div>
      </section>

      <section className="hp-menu hp-section" id="menu">
        <div className="hp-container">
          <div className="hp-section-head">
            <p className="s-label reveal" ref={setRevealRef()}>Menu Preview</p>
            <h2 className="reveal" ref={setRevealRef(1)}>Crafted with<em> precision.</em></h2>
          </div>
          <div className="hp-menu-grid reveal" ref={setRevealRef(2)}>
            {menuLoading ? Array.from({ length: 6 }).map((_, index) => (
              <article
                key={`menu-skeleton-${index}`}
                className={`hp-menu-card ${index === 0 ? 'featured' : ''}`}
                style={{ background: '#1e1a15', animation: 'hpMenuPulse 1.5s ease-in-out infinite' }}
              />
            )) : menuItems.map((item, index) => (
              <MenuPreviewCard key={item.id} item={item} featured={index === 0} />
            ))}
          </div>
        </div>
      </section>

      <section className="hp-experience hp-section" id="experience">
        <div className="hp-container">
          <div className="hp-section-head center">
            <p className="s-label reveal" ref={setRevealRef()}>Experience</p>
            <h2 className="reveal" ref={setRevealRef(1)}>Every detail designed<em> to delight.</em></h2>
          </div>
          <div className="hp-feature-grid">
            {features.map((feature, index) => (
              <article key={feature.title} className="hp-feature-card reveal" ref={setRevealRef(index % 3)}>
                <div className="icon">{feature.icon}</div>
                <h3>{feature.title}</h3>
                <p>{feature.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="hp-gallery" id="gallery">
        <div className="hp-gallery-row">
          {galleryItems.length > 0 ? (
            galleryItems.map((item) => (
              <article
                key={item.id}
                className="hp-gallery-panel"
                style={{
                  backgroundImage: item.image_url ? `url(${item.image_url})` : 'linear-gradient(160deg,#2a1a10,#1a0f0a)',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="label">{item.title}</div>
              </article>
            ))
          ) : (
            fallbackGalleryItems.map((item) => (
              <article key={item.label} className="hp-gallery-panel" style={{ background: item.bg }}>
                <span>{item.label.charAt(0)}</span>
                <div className="label">{item.label}</div>
              </article>
            ))
          )}
        </div>
      </section>

      <section className="hp-testimonial hp-section">
        <div className="hp-container testimonial-inner">
          <div className="stars reveal" ref={setRevealRef()}>★★★★★</div>
          <blockquote className="reveal" ref={setRevealRef(1)}>The coffee is exceptional, the food is refined, and the atmosphere feels like a luxury retreat.</blockquote>
          <cite className="reveal" ref={setRevealRef(2)}>Alyssa M. · ValcoCafe Guest</cite>
        </div>
      </section>

      <section className="hp-cta-banner hp-section">
        <div className="hp-container hp-cta-wrap">
          <div className="reveal" ref={setRevealRef()}>
            <h2>Ready for your next favorite cup?</h2>
            <p>Order online now or launch our in-store kiosk mode for a faster flow.</p>
          </div>
          <div className="hp-cta-buttons reveal" ref={setRevealRef(1)}>
            <Link to="/menu" className="btn-primary">Order Now</Link>
            <Link to="/kiosk" className="btn-ghost">Kiosk Mode</Link>
          </div>
        </div>
      </section>

      <footer className="hp-footer">
        <div className="hp-container">
          <div className="hp-footer-grid">
            <section>
              <h3>Valco<em>Cafe</em></h3>
              <p>Where every sip tells a story, served warm in a refined cinematic setting.</p>
            </section>
            <section>
              <h4>Menu</h4>
              <Link to="/menu">Coffee</Link>
              <Link to="/menu">Tea & Frappe</Link>
              <Link to="/menu">Meals</Link>
              <Link to="/menu">Pastries</Link>
            </section>
            <section>
              <h4>Visit Us</h4>
              <a href="#about">Our Story</a>
              <a href="#experience">Experience</a>
              <Link to="/kiosk">Kiosk Order</Link>
              <a href="#home">Opening Hours</a>
            </section>
            <section>
              <h4>Follow</h4>
              <a href="#home">Instagram</a>
              <a href="#home">Facebook</a>
              <a href="#home">TikTok</a>
              <a href="#home">Contact</a>
            </section>
          </div>
          <div className="hp-footer-bottom">
            <span>© 2026 ValcoCafe. All rights reserved.</span>
            <div>
              <a href="#home" className="social-btn" aria-label="Instagram">ig</a>
              <a href="#home" className="social-btn" aria-label="Facebook">fb</a>
              <a href="#home" className="social-btn" aria-label="TikTok">tt</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
