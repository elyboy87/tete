import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import axios from 'axios';
import { useLocation, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar.jsx';

function formatCurrency(value) {
  return `₱${Number(value || 0).toLocaleString('en-PH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getApiErrorMessage(requestError, fallback) {
  if (requestError.response?.status === 500) {
    return 'Something went wrong on the server. Please try again.';
  }

  return requestError.response?.data?.message || fallback;
}

function createEmptyForm(categoryId = '') {
  return {
    name: '',
    category_id: categoryId,
    price: '',
    is_available: true,
    image: null,
    imagePreview: '',
    currentImageUrl: '',
    description: '',
  };
}

function buildMenuFormData(form) {
  const formData = new FormData();
  formData.append('name', form.name);
  formData.append('category_id', form.category_id);
  formData.append('price', form.price);
  formData.append('is_available', form.is_available ? '1' : '0');
  if (form.description) {
    formData.append('description', form.description);
  }
  if (form.image) {
    formData.append('image', form.image);
  }
  return formData;
}

export default function AdminMenuPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [panelOpen, setPanelOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(createEmptyForm());

  const modeLabel = editingItem ? 'Edit Menu Item' : 'Add Menu Item';
  const submitLabel = editingItem ? 'Save Changes' : 'Create Item';
  const isEmpty = !loading && menuItems.length === 0;

  const getAuthConfig = useCallback(() => {
    const token = localStorage.getItem('valcocafe_token');

    if (!token) {
      navigate('/login', { replace: true });
      return null;
    }

    return {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'multipart/form-data',
      },
    };
  }, [navigate]);

  const resetForm = useCallback((categoryId = '') => {
    setForm(createEmptyForm(categoryId));
    setFieldErrors({});
    setEditingItem(null);
  }, []);

  const loadPageData = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const [menuResponse, categoriesResponse] = await Promise.all([
        axios.get(`${import.meta.env.VITE_API_URL}/menu`),
        axios.get(`${import.meta.env.VITE_API_URL}/categories`),
      ]);

      setMenuItems(menuResponse.data || []);
      setCategories(categoriesResponse.data || []);
      setForm((current) => ({
        ...current,
        category_id: current.category_id || String(categoriesResponse.data?.[0]?.id || ''),
      }));
    } catch (requestError) {
      setError(getApiErrorMessage(requestError, 'Unable to load menu data.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPageData();
  }, [loadPageData]);

  const defaultCategoryId = useMemo(() => String(categories[0]?.id || ''), [categories]);

  useEffect(() => {
    if (!form.category_id && defaultCategoryId) {
      setForm((current) => ({ ...current, category_id: defaultCategoryId }));
    }
  }, [defaultCategoryId, form.category_id]);

  useEffect(() => () => {
    if (form.imagePreview) {
      URL.revokeObjectURL(form.imagePreview);
    }
  }, [form.imagePreview]);

  const openCreatePanel = useCallback(() => {
    resetForm(defaultCategoryId);
    setNotice('');
    setPanelOpen(true);
  }, [defaultCategoryId, resetForm]);

  const openEditPanel = useCallback((item) => {
    resetForm(defaultCategoryId);
    setEditingItem(item);
    setNotice('');
    setFieldErrors({});
    setForm({
      name: item.name || '',
      category_id: String(item.category_id || item.category?.id || defaultCategoryId || ''),
      price: String(item.price ?? ''),
      is_available: Boolean(item.is_available),
      image: null,
      imagePreview: '',
      currentImageUrl: item.image_url || '',
      description: item.description || '',
    });
    setPanelOpen(true);
  }, [defaultCategoryId, resetForm]);

  const closePanel = useCallback(() => {
    if (form.imagePreview) {
      URL.revokeObjectURL(form.imagePreview);
    }
    setPanelOpen(false);
    resetForm(defaultCategoryId);
  }, [defaultCategoryId, form.imagePreview, resetForm]);

  const handleFieldChange = useCallback((field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
    setFieldErrors((current) => ({ ...current, [field]: '' }));
  }, []);

  const handleFileChange = useCallback((event) => {
    const file = event.target.files?.[0];
    setFieldErrors((current) => ({ ...current, image: '' }));

    setForm((current) => {
      if (current.imagePreview) {
        URL.revokeObjectURL(current.imagePreview);
      }

      if (!file) {
        return {
          ...current,
          image: null,
          imagePreview: '',
        };
      }

      return {
        ...current,
        image: file,
        imagePreview: URL.createObjectURL(file),
      };
    });
  }, []);

  const handleSubmit = useCallback(async (event) => {
    event.preventDefault();
    const config = getAuthConfig();

    if (!config) return;

    setSaving(true);
    setError('');
    setNotice('');
    setFieldErrors({});

    try {
      const formData = buildMenuFormData(form);

      if (editingItem) {
        await axios.post(`${import.meta.env.VITE_API_URL}/admin/menu/${editingItem.id}`, formData, config);
        setNotice(`${editingItem.name} updated successfully.`);
      } else {
        await axios.post(`${import.meta.env.VITE_API_URL}/admin/menu`, formData, config);
        setNotice('Menu item created successfully.');
      }

      closePanel();
      await loadPageData();
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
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
        setError(getApiErrorMessage(requestError, editingItem ? 'Unable to update menu item.' : 'Unable to create menu item.'));
      }
    } finally {
      setSaving(false);
    }
  }, [closePanel, editingItem, form, getAuthConfig, loadPageData, navigate]);

  const handleToggleAvailability = useCallback(async (item) => {
    const config = getAuthConfig();

    if (!config) return;

    setError('');
    setNotice('');

    try {
      const formData = new FormData();
      formData.append('name', item.name);
      formData.append('category_id', String(item.category_id || item.category?.id || ''));
      formData.append('price', String(item.price));
      formData.append('is_available', item.is_available ? '0' : '1');
      if (item.description) {
        formData.append('description', item.description);
      }

      await axios.post(`${import.meta.env.VITE_API_URL}/admin/menu/${item.id}`, formData, config);
      setNotice(`${item.name} updated successfully.`);
      await loadPageData();
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
        return;
      }

      setError(getApiErrorMessage(requestError, 'Unable to update menu item.'));
    }
  }, [getAuthConfig, loadPageData, navigate]);

  const handleDelete = useCallback(async () => {
    if (!deleteTarget) return;

    const token = localStorage.getItem('valcocafe_token');

    if (!token) {
      navigate('/login', { replace: true });
      return;
    }

    setSaving(true);
    setError('');
    setNotice('');

    try {
      await axios.delete(`${import.meta.env.VITE_API_URL}/admin/menu/${deleteTarget.id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setDeleteTarget(null);
      setNotice(`${deleteTarget.name} deleted successfully.`);
      await loadPageData();
    } catch (requestError) {
      if (requestError.response?.status === 401) {
        localStorage.removeItem('valcocafe_token');
        localStorage.removeItem('valcocafe_user');
        navigate('/login', { replace: true });
        return;
      }

      setError(getApiErrorMessage(requestError, 'Unable to delete menu item.'));
    } finally {
      setSaving(false);
    }
  }, [deleteTarget, loadPageData, navigate]);

  const previewUrl = form.imagePreview || form.currentImageUrl;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600;700&family=DM+Sans:wght@400;500;700&display=swap');
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideIn {
          from { opacity: 0; transform: translateX(28px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <div style={{ minHeight: '100vh', background: '#0e0c0a', color: '#e8dcc8', display: 'flex', fontFamily: "'DM Sans', sans-serif" }}>
        <AdminSidebar currentPath={location.pathname} />
        <main style={{ flex: 1, padding: 28, boxSizing: 'border-box', position: 'relative' }}>
          <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, marginBottom: 24 }}>
            <div>
              <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>Catalog Control</div>
              <h1 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 42 }}>Menu Management</h1>
            </div>
            <button
              type="button"
              onClick={openCreatePanel}
              style={{
                border: '1px solid #2a2420',
                background: '#c9922a',
                color: '#0e0c0a',
                padding: '14px 18px',
                borderRadius: 16,
                cursor: 'pointer',
                fontWeight: 700,
              }}
            >
              Add Menu Item
            </button>
          </header>

          {notice ? <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(52,211,153,0.35)', background: 'rgba(13,35,24,0.75)', color: '#34d399' }}>{notice}</div> : null}
          {error ? <div style={{ marginBottom: 16, padding: '14px 16px', borderRadius: 16, border: '1px solid rgba(248,113,113,0.35)', background: 'rgba(42,17,17,0.8)', color: '#f87171' }}>{error}</div> : null}

          <section style={{ background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24, animation: 'fadeIn 320ms ease' }}>
            {loading ? (
              <div style={{ minHeight: 280, display: 'grid', placeItems: 'center' }}>
                <div style={{ width: 42, height: 42, borderRadius: '50%', border: '3px solid #2a2420', borderTopColor: '#c9922a', animation: 'spin 0.9s linear infinite' }} />
              </div>
            ) : isEmpty ? (
              <div style={{ textAlign: 'center', padding: '48px 20px' }}>
                <div style={{ fontSize: 24, fontFamily: "'Cormorant Garamond', serif" }}>No menu items yet</div>
                <div style={{ color: '#6b5d4a', marginTop: 8 }}>Create the first product for ValcoCafe.</div>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Photo</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Name</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Category</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Price</th>
                      <th style={{ textAlign: 'left', paddingBottom: 14 }}>Availability</th>
                      <th style={{ textAlign: 'right', paddingBottom: 14 }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {menuItems.map((item) => (
                      <tr key={item.id} style={{ borderTop: '1px solid #2a2420' }}>
                        <td style={{ padding: '18px 0' }}>
                          {item.image_url ? (
                            <img
                              src={item.image_url}
                              alt={item.name}
                              style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover', border: '1px solid #2a2420', display: 'block' }}
                            />
                          ) : (
                            <div style={{ width: 48, height: 48, borderRadius: 8, background: '#1e1a15', display: 'grid', placeItems: 'center', color: '#6b5d4a', fontSize: 10, border: '1px solid #2a2420' }}>
                              —
                            </div>
                          )}
                        </td>
                        <td style={{ padding: '18px 0', fontWeight: 700 }}>{item.name}</td>
                        <td style={{ padding: '18px 0' }}>{item.category?.name || 'Uncategorized'}</td>
                        <td style={{ padding: '18px 0' }}>{formatCurrency(item.price)}</td>
                        <td style={{ padding: '18px 0' }}>
                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(item)}
                            style={{
                              width: 64,
                              height: 34,
                              borderRadius: 999,
                              border: `1px solid ${item.is_available ? 'rgba(52,211,153,0.35)' : '#2a2420'}`,
                              background: item.is_available ? 'rgba(13,35,24,0.9)' : '#0e0c0a',
                              cursor: 'pointer',
                              position: 'relative',
                            }}
                          >
                            <span
                              style={{
                                position: 'absolute',
                                top: 3,
                                left: item.is_available ? 32 : 4,
                                width: 26,
                                height: 26,
                                borderRadius: '50%',
                                background: item.is_available ? '#34d399' : '#6b5d4a',
                                transition: 'left 180ms ease',
                              }}
                            />
                          </button>
                        </td>
                        <td style={{ padding: '18px 0', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 10 }}>
                            <button
                              type="button"
                              onClick={() => openEditPanel(item)}
                              style={{ border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '10px 14px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(item)}
                              style={{ border: '1px solid rgba(248,113,113,0.35)', background: 'rgba(42,17,17,0.85)', color: '#f87171', padding: '10px 14px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {panelOpen ? (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,5,4,0.72)', display: 'flex', justifyContent: 'flex-end', zIndex: 40 }}>
              <div style={{ width: 'min(460px, 100%)', height: '100%', background: '#13110e', borderLeft: '1px solid #2a2420', padding: 24, boxSizing: 'border-box', animation: 'slideIn 220ms ease', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div>
                    <div style={{ color: '#6b5d4a', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.18em' }}>{editingItem ? 'Update Product' : 'New Product'}</div>
                    <h2 style={{ margin: '8px 0 0', fontFamily: "'Cormorant Garamond', serif", fontSize: 34 }}>{modeLabel}</h2>
                  </div>
                  <button
                    type="button"
                    onClick={closePanel}
                    style={{ border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', width: 40, height: 40, borderRadius: 12, cursor: 'pointer' }}
                  >
                    ×
                  </button>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 16, marginTop: 28 }}>
                  <div style={{ display: 'grid', gap: 10 }}>
                    <span style={{ fontSize: 13, color: '#e8dcc8' }}>Item Photo (Optional)</span>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/webp"
                      onChange={handleFileChange}
                      style={{ display: 'none' }}
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      style={{
                        width: 120,
                        height: 120,
                        borderRadius: 12,
                        border: '1px dashed #6b5d4a',
                        background: '#0e0c0a',
                        overflow: 'hidden',
                        cursor: 'pointer',
                        display: 'grid',
                        placeItems: 'center',
                        padding: 0,
                      }}
                    >
                      {previewUrl ? (
                        <img src={previewUrl} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : (
                        <span style={{ color: '#6b5d4a', fontSize: 12, textAlign: 'center', padding: 12 }}>Click to upload photo</span>
                      )}
                    </button>
                    {fieldErrors.image ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.image}</span> : null}
                  </div>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Name</span>
                    <input
                      value={form.name}
                      onChange={(event) => handleFieldChange('name', event.target.value)}
                      style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }}
                    />
                    {fieldErrors.name ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.name}</span> : null}
                  </label>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Category</span>
                    <select
                      value={form.category_id}
                      onChange={(event) => handleFieldChange('category_id', event.target.value)}
                      style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }}
                    >
                      {categories.map((category) => (
                        <option value={category.id} key={category.id}>
                          {category.name}
                        </option>
                      ))}
                    </select>
                    {fieldErrors.category_id ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.category_id}</span> : null}
                  </label>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Price</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.price}
                      onChange={(event) => handleFieldChange('price', event.target.value)}
                      style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none' }}
                    />
                    {fieldErrors.price ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.price}</span> : null}
                  </label>

                  <label style={{ display: 'grid', gap: 8 }}>
                    <span style={{ fontSize: 13 }}>Description (Optional)</span>
                    <textarea
                      value={form.description}
                      onChange={(event) => handleFieldChange('description', event.target.value)}
                      rows={4}
                      style={{ borderRadius: 14, border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '14px 16px', outline: 'none', resize: 'vertical' }}
                    />
                    {fieldErrors.description ? <span style={{ color: '#f87171', fontSize: 12 }}>{fieldErrors.description}</span> : null}
                  </label>

                  <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 16, border: '1px solid #2a2420', padding: '14px 16px', background: '#0e0c0a' }}>
                    <span>Available for ordering</span>
                    <button
                      type="button"
                      onClick={() => handleFieldChange('is_available', !form.is_available)}
                      style={{
                        width: 64,
                        height: 34,
                        borderRadius: 999,
                        border: `1px solid ${form.is_available ? 'rgba(52,211,153,0.35)' : '#2a2420'}`,
                        background: form.is_available ? 'rgba(13,35,24,0.9)' : '#13110e',
                        cursor: 'pointer',
                        position: 'relative',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: 3,
                          left: form.is_available ? 32 : 4,
                          width: 26,
                          height: 26,
                          borderRadius: '50%',
                          background: form.is_available ? '#34d399' : '#6b5d4a',
                          transition: 'left 180ms ease',
                        }}
                      />
                    </button>
                  </label>

                  <button
                    type="submit"
                    disabled={saving}
                    style={{ marginTop: 8, border: '1px solid #2a2420', background: '#c9922a', color: '#0e0c0a', padding: '14px 18px', borderRadius: 16, cursor: saving ? 'wait' : 'pointer', fontWeight: 700 }}
                  >
                    {saving ? 'Saving...' : submitLabel}
                  </button>
                </form>
              </div>
            </div>
          ) : null}

          {deleteTarget ? (
            <div style={{ position: 'fixed', inset: 0, background: 'rgba(6,5,4,0.72)', display: 'grid', placeItems: 'center', zIndex: 50 }}>
              <div style={{ width: 'min(420px, calc(100% - 32px))', background: '#13110e', border: '1px solid #2a2420', borderRadius: 24, padding: 24 }}>
                <h2 style={{ margin: 0, fontFamily: "'Cormorant Garamond', serif", fontSize: 32 }}>Delete Item</h2>
                <p style={{ color: '#6b5d4a', lineHeight: 1.6 }}>
                  Delete <span style={{ color: '#e8dcc8', fontWeight: 700 }}>{deleteTarget.name}</span>? This action cannot be undone.
                </p>
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 24 }}>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(null)}
                    style={{ border: '1px solid #2a2420', background: '#0e0c0a', color: '#e8dcc8', padding: '12px 16px', borderRadius: 14, cursor: 'pointer', fontWeight: 700 }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={saving}
                    style={{ border: '1px solid rgba(248,113,113,0.35)', background: 'rgba(42,17,17,0.85)', color: '#f87171', padding: '12px 16px', borderRadius: 14, cursor: saving ? 'wait' : 'pointer', fontWeight: 700 }}
                  >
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
