import { useEffect, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar.jsx';

function truncateText(value, max = 92) {
  if (!value) return 'No caption';
  return value.length > max ? value.slice(0, max - 3) + '...' : value;
}

export default function AdminGalleryPage() {
  const location = useLocation();
  const navigate = useNavigate();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [title, setTitle] = useState('');
  const [caption, setCaption] = useState('');
  const [sortOrder, setSortOrder] = useState('0');
  const [isVisible, setIsVisible] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function getToken() {
    const token = localStorage.getItem('valcocafe_token');
    if (!token) {
      navigate('/login', { replace: true });
      return null;
    }
    return token;
  }

  function clearSession() {
    localStorage.removeItem('valcocafe_token');
    localStorage.removeItem('valcocafe_user');
    navigate('/login', { replace: true });
  }

  async function loadItems() {
    const token = getToken();
    if (!token) return;

    setLoading(true);
    setError('');

    try {
      const response = await axios.get(`${import.meta.env.VITE_API_URL}/admin/gallery`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setItems(response.data || []);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        clearSession();
        return;
      }
      setError('Unable to load gallery items.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadItems();
  }, []);

  function openCreate() {
    setEditingItem(null);
    setTitle('');
    setCaption('');
    setSortOrder('0');
    setIsVisible(true);
    setSelectedFile(null);
    setPreviewUrl('');
    setFieldErrors({});
    setError('');
    setPanelOpen(true);
  }

  function openEdit(item) {
    setEditingItem(item);
    setTitle(item.title || '');
    setCaption(item.caption || '');
    setSortOrder(String(item.sort_order ?? 0));
    setIsVisible(Boolean(item.is_visible));
    setSelectedFile(null);
    setPreviewUrl(item.image_url || '');
    setFieldErrors({});
    setError('');
    setPanelOpen(true);
  }

  function closePanel() {
    setPanelOpen(false);
    setEditingItem(null);
    setSelectedFile(null);
    setPreviewUrl('');
    setFieldErrors({});
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setFieldErrors((current) => ({ ...current, image: '' }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const token = getToken();
    if (!token) return;

    setSaving(true);
    setError('');
    setNotice('');
    setFieldErrors({});

    const formData = new FormData();
    formData.append('title', title);
    formData.append('caption', caption);
    formData.append('sort_order', sortOrder);
    formData.append('is_visible', isVisible ? '1' : '0');
    if (selectedFile) formData.append('image', selectedFile);

    const config = {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    };

    try {
      if (editingItem) {
        formData.append('_method', 'PUT');
        const savedTitle = title;
        await axios.post(`${import.meta.env.VITE_API_URL}/admin/gallery/${editingItem.id}`, formData, config);
        closePanel();
        await loadItems();
        setNotice(`${savedTitle} updated successfully.`);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/admin/gallery`, formData, config);
        closePanel();
        await loadItems();
        setNotice('Gallery photo created successfully.');
      }
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        clearSession();
        return;
      }
      if (requestError.response?.status === 422) {
        setFieldErrors(
          Object.fromEntries(
            Object.entries(requestError.response.data.errors || {}).map(([key, messages]) => [
              key,
              Array.isArray(messages) ? messages[0] : messages,
            ]),
          ),
        );
      } else {
        setError(requestError.response?.data?.message || 'Unable to save gallery item.');
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;

    const token = getToken();
    if (!token) return;

    setSaving(true);

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/admin/gallery/${deleteTarget.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      const deletedTitle = deleteTarget.title;
      setDeleteTarget(null);
      await loadItems();
      setNotice(`${deletedTitle} deleted successfully.`);
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        clearSession();
        return;
      }
      setError('Unable to delete gallery item.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes fadeIn { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes slideIn { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
      `}</style>
      <div style={{ minHeight: '100vh', background: '#0e0c0a', color: '#e8dcc8', display: 'flex', fontFamily: "'DM Sans', sans-serif" }}>
        <AdminSidebar currentPath={location.pathname} />
        <main style={{ flex: 1, padding: 28, boxSizing: 'border-box' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <div>
              <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>Visual Content</div>
              <h1 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 42 }}>Gallery Management</h1>
            </div>
            <button type="button" onClick={openCreate} style={{ background: '#c9922a', color: '#0e0c0a', border: '1px solid #2a2420', padding: '14px 18px', borderRadius: 16, cursor: 'pointer', fontWeight: 700 }}>
              Add Photo
            </button>
          </header>

          {notice ? <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(52,211,153,0.35)', background: 'rgba(13,35,24,0.75)', color: '#34d399' }}>{notice}</div> : null}
          {error ? (
            <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(248,113,113,0.35)', background: 'rgba(42,17,17,0.8)', color: '#f87171', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>{error}</span>
              <button type="button" onClick={loadItems} style={{ background: '#0e0c0a', color: '#e8dcc8', border: '1px solid #2a2420', padding: '10px 14px', borderRadius: 12, cursor: 'pointer', fontWeight: 700 }}>
                Retry
              </button>
            </div>
          ) : null}

          <section style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24, animation: 'fadeIn 320ms ease' }}>
            {loading ? (
              <div style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', border: '3px solid #2a2420', borderTopColor: '#c9922a', animation: 'spin 0.9s linear infinite' }} />
              </div>
            ) : items.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '52px 20px' }}>
                <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32 }}>No gallery photos yet</div>
              </div>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
                {items.map((item) => (
                  <article key={item.id} style={{ border: '1px solid #2a2420', borderRadius: 20, background: '#0e0c0a', overflow: 'hidden' }}>
                    <div style={{ position: 'relative', height: 200, background: '#1a1612' }}>
                      {item.image_url ? (
                        <img src={item.image_url} alt={item.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <div style={{ width: '100%', height: '100%', display: 'grid', placeItems: 'center', color: '#6b5d4a' }}>No Image</div>
                      )}
                      <span style={{ position: 'absolute', left: 12, top: 12, padding: '6px 10px', borderRadius: 999, background: 'rgba(14,12,10,0.82)', border: '1px solid #2a2420', fontSize: 12, color: '#c9922a', fontWeight: 700 }}>
                        #{item.sort_order}
                      </span>
                      <span style={{ position: 'absolute', right: 12, top: 12, padding: '7px 10px', borderRadius: 999, background: item.is_visible ? 'rgba(13,35,24,0.86)' : 'rgba(30,26,21,0.86)', border: `1px solid ${item.is_visible ? 'rgba(52,211,153,0.35)' : '#2a2420'}`, color: item.is_visible ? '#34d399' : '#6b5d4a', fontSize: 12, fontWeight: 700 }}>
                        {item.is_visible ? 'Visible' : 'Hidden'}
                      </span>
                    </div>
                    <div style={{ padding: 16, display: 'grid', gap: 10 }}>
                      <div style={{ fontWeight: 700, fontSize: 18 }}>{item.title}</div>
                      <div style={{ color: '#6b5d4a', fontSize: 13, lineHeight: 1.6 }}>{truncateText(item.caption)}</div>
                      <div style={{ display: 'flex', gap: 10 }}>
                        <button type="button" onClick={() => openEdit(item)} style={{ flex: 1, background: '#13110e', color: '#e8dcc8', border: '1px solid #2a2420', padding: '11px 12px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}>
                          Edit
                        </button>
                        <button type="button" onClick={() => setDeleteTarget(item)} style={{ flex: 1, background: 'rgba(42,17,17,0.85)', color: '#f87171', border: '1px solid rgba(248,113,113,0.35)', padding: '11px 12px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}>
                          Delete
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          {panelOpen ? (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,5,4,0.72)', display: 'flex', justifyContent: 'flex-end', zIndex: 40 }}>
              <div style={{ width: 'min(460px, 100%)', height: '100%', background: '#13110e', borderLeft: '1px solid #2a2420', padding: 24, boxSizing: 'border-box', animation: 'slideIn 220ms ease', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                  <div>
                    <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>{editingItem ? 'Update Photo' : 'New Photo'}</div>
                    <h2 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 34 }}>{editingItem ? 'Edit Photo' : 'Add Photo'}</h2>
                  </div>
                  <button type="button" onClick={closePanel} style={{ background: '#0e0c0a', color: '#e8dcc8', border: '1px solid #2a2420', width: 40, height: 40, borderRadius: 12, cursor: 'pointer', fontSize: 20 }}>
                    x
                  </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16 }}>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <span style={{ fontSize: 13 }}>Photo</span>
                    <input id="gallery-photo-input" type="file" accept="image/jpeg,image/png,image/jpg,image/webp" onChange={handleFileChange} style={{ display: 'none' }} />
                    <button type="button" onClick={() => document.getElementById('gallery-photo-input')?.click()} style={{ width: 160, height: 160, borderRadius: 16, border: '1px dashed #6b5d4a', background: '#0e0c0a', overflow: 'hidden', cursor: 'pointer', display: 'grid', placeItems: 'center', padding: 0 }}>
                      {previewUrl ? (
                        <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ color: '#6b5d4a', fontSize: 12, textAlign: 'center', padding: 12 }}>Click to upload photo</span>
                      )}
                    </button>
                    {fieldErrors.image ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.image}</span> : null}
                  </div>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Title</span>
                    <input value={title} onChange={(event) => setTitle(event.target.value)} style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }} />
                    {fieldErrors.title ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.title}</span> : null}
                  </label>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Caption</span>
                    <textarea value={caption} onChange={(event) => setCaption(event.target.value)} rows={4} style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none', resize: 'vertical' }} />
                    {fieldErrors.caption ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.caption}</span> : null}
                  </label>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Sort Order</span>
                    <input type="number" value={sortOrder} onChange={(event) => setSortOrder(event.target.value)} style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }} />
                    {fieldErrors.sort_order ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.sort_order}</span> : null}
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 16, border: '1px solid #2a2420', padding: '14px 16px', background: '#0e0c0a' }}>
                    <span>Visible on homepage</span>
                    <button type="button" onClick={() => setIsVisible((current) => !current)} style={{ width: 64, height: 34, borderRadius: 999, border: `1px solid ${isVisible ? 'rgba(52,211,153,0.35)' : '#2a2420'}`, background: isVisible ? 'rgba(13,35,24,0.9)' : '#13110e', cursor: 'pointer', position: 'relative' }}>
                      <span style={{ position: 'absolute', top: 3, left: isVisible ? 32 : 4, width: 26, height: 26, borderRadius: '50%', background: isVisible ? '#34d399' : '#6b5d4a', transition: 'left 180ms ease' }} />
                    </button>
                  </label>

                  <button type="submit" disabled={saving} style={{ marginTop: 8, background: '#c9922a', color: '#0e0c0a', border: '1px solid #2a2420', padding: '14px 18px', borderRadius: 16, cursor: saving ? 'wait' : 'pointer', fontWeight: 700 }}>
                    {saving ? 'Saving...' : editingItem ? 'Save Changes' : 'Create Photo'}
                  </button>
                </form>
              </div>
            </div>
          ) : null}

          {deleteTarget ? (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,5,4,0.72)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
              <div style={{ width: 'min(420px, calc(100% - 32px))', background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                <h2 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: 32 }}>Delete Photo</h2>
                <p style={{ color: '#6b5d4a', lineHeight: 1.6 }}>Delete <span style={{ color: '#e8dcc8', fontWeight: 700 }}>{deleteTarget.title}</span>? This cannot be undone.</p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                  <button type="button" onClick={() => setDeleteTarget(null)} style={{ background: '#0e0c0a', color: '#e8dcc8', border: '1px solid #2a2420', padding: '12px 16px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}>Cancel</button>
                  <button type="button" onClick={handleDelete} disabled={saving} style={{ background: 'rgba(42,17,17,0.85)', color: '#f87171', border: '1px solid rgba(248,113,113,0.35)', padding: '12px 16px', borderRadius: 14, cursor: saving ? 'wait' : 'pointer', fontWeight: 700 }}>
                    {saving ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </main>
      </div>
    </>
  );
}
