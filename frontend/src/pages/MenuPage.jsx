import { useEffect, useState } from 'react';
import axios from 'axios';
import { useCartStore } from '../store/cartStore';

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function ImageFallback({ name }) {
  return (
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
      {name?.charAt(0)?.toUpperCase() || 'V'}
    </div>
  );
}

export default function MenuPage() {
  const addItem = useCartStore((state) => state.addItem);
  const [menu, setMenu] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios.get(`${import.meta.env.VITE_API_URL}/menu`)
      .then((response) => {
        const available = (response.data || []).filter((item) => item.is_available);
        setMenu(available);
      })
      .catch(() => setMenu([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes menuPulse {
          0% { opacity: 0.45; }
          50% { opacity: 0.95; }
          100% { opacity: 0.45; }
        }
      `}</style>
      <main style={{ minHeight: '100vh', background: '#0e0c0a', color: '#e8dcc8', padding: '120px 24px 48px', fontFamily: "'DM Sans', sans-serif" }}>
        <div style={{ width: 'min(1240px, 100%)', margin: '0 auto' }}>
          <div style={{ marginBottom: 28 }}>
            <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>Full Menu</div>
            <h1 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 52, fontWeight: 700 }}>Choose your next favorite</h1>
          </div>

          {loading ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              {Array.from({ length: 8 }).map((_, index) => (
                <div key={index} style={{ borderRadius: 24, background: '#13110e', border: '1px solid #2a2420', overflow: 'hidden', animation: 'menuPulse 1.5s ease-in-out infinite' }}>
                  <div style={{ height: 220, background: '#1e1a15' }} />
                  <div style={{ padding: 20 }}>
                    <div style={{ width: 80, height: 12, background: '#1e1a15', borderRadius: 999, marginBottom: 14 }} />
                    <div style={{ width: '60%', height: 22, background: '#1e1a15', borderRadius: 999, marginBottom: 14 }} />
                    <div style={{ width: '40%', height: 16, background: '#1e1a15', borderRadius: 999, marginBottom: 18 }} />
                    <div style={{ width: '100%', height: 44, background: '#1e1a15', borderRadius: 14 }} />
                  </div>
                </div>
              ))}
            </div>
          ) : menu.length === 0 ? (
            <div style={{ borderRadius: 24, border: '1px solid #2a2420', background: '#13110e', padding: 36, textAlign: 'center' }}>
              <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 30 }}>No menu items available</div>
              <div style={{ color: '#6b5d4a', marginTop: 8 }}>Please check back later.</div>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 20 }}>
              {menu.map((item) => (
                <article key={item.id} style={{ borderRadius: 24, background: '#13110e', border: '1px solid #2a2420', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ height: 220, background: '#1e1a15' }}>
                    {item.image_url ? (
                      <img src={item.image_url} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <ImageFallback name={item.name} />
                    )}
                  </div>
                  <div style={{ padding: 20, display: 'grid', gap: 12, flex: 1 }}>
                    <div style={{ color: '#6b5d4a', textTransform: 'uppercase', letterSpacing: '0.14em', fontSize: 12 }}>
                      {item.category?.name || 'Menu Item'}
                    </div>
                    <h2 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: 32, lineHeight: 1 }}>
                      {item.name}
                    </h2>
                    <div style={{ color: '#c9922a', fontWeight: 700 }}>{formatCurrency(item.price)}</div>
                    {item.description ? <p style={{ margin: 0, color: '#6b5d4a', lineHeight: 1.6 }}>{item.description}</p> : null}
                    <button
                      type="button"
                      onClick={() => addItem(item)}
                      style={{ marginTop: 'auto', border: '1px solid #2a2420', background: '#c9922a', color: '#0e0c0a', padding: '13px 16px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}
                    >
                      Add to Cart
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
