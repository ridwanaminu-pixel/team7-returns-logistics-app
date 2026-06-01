import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const CustomerDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ orderId: '', reason: '', productId: '', productName: '', quantity: 1, condition: 'Pending Inspection' });
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');

  const reasons = ['Defective', 'Wrong Item', 'Not as Described', 'Damaged in Shipping', 'No Longer Needed', 'Other'];
  const conditions = ['New', 'Refurbished', 'Damaged', 'Pending Inspection'];

  useEffect(() => { fetchReturns(); }, []);

  const fetchReturns = async () => {
    try {
      const { data } = await API.get('/returns');
      setReturns(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setMessage('');
    try {
      await API.post('/returns', {
        orderId: form.orderId,
        reason: form.reason,
        items: [{ productId: form.productId, productName: form.productName, quantity: Number(form.quantity), condition: form.condition }],
      });
      setMessage('✅ Return request submitted successfully!');
      setForm({ orderId: '', reason: '', productId: '', productName: '', quantity: 1, condition: 'Pending Inspection' });
      fetchReturns();
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.message || 'Failed to submit return.'));
    } finally {
      setSubmitting(false);
    }
  };

  const statusColor = { Pending: '#f59e0b', Approved: '#3b82f6', 'In Transit': '#8b5cf6', Received: '#06b6d4', Refunded: '#10b981', Rejected: '#ef4444' };

  return (
    <div style={styles.page}>
      <nav style={styles.nav}>
        <span style={styles.navTitle}>📦 Returns Portal</span>
        <div>
          <span style={styles.navUser}>Hello, {user?.name}</span>
          <button onClick={() => { logout(); navigate('/login'); }} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>
      <div style={styles.container}>
        <div style={styles.grid}>
          {/* New Return Form */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Submit New Return</h3>
            {message && <div style={{ padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem', background: message.startsWith('✅') ? '#d1fae5' : '#ffe0e0', color: message.startsWith('✅') ? '#065f46' : '#c0392b' }}>{message}</div>}
            <form onSubmit={handleSubmit}>
              {[
                { label: 'Order ID', name: 'orderId', type: 'text', placeholder: 'e.g. ORD-001' },
                { label: 'Product ID', name: 'productId', type: 'text', placeholder: 'e.g. PROD-001' },
                { label: 'Product Name', name: 'productName', type: 'text', placeholder: 'e.g. Wireless Headphones' },
                { label: 'Quantity', name: 'quantity', type: 'number', placeholder: '1' },
              ].map(f => (
                <div style={styles.field} key={f.name}>
                  <label style={styles.label}>{f.label}</label>
                  <input style={styles.input} type={f.type} placeholder={f.placeholder}
                    value={form[f.name]} onChange={e => setForm({ ...form, [f.name]: e.target.value })} required />
                </div>
              ))}
              <div style={styles.field}>
                <label style={styles.label}>Reason</label>
                <select style={styles.input} value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} required>
                  <option value="">Select reason...</option>
                  {reasons.map(r => <option key={r} value={r}>{r}</option>)}
                </select>
              </div>
              <div style={styles.field}>
                <label style={styles.label}>Item Condition</label>
                <select style={styles.input} value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })}>
                  {conditions.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <button style={styles.button} type="submit" disabled={submitting}>
                {submitting ? 'Submitting...' : 'Submit Return'}
              </button>
            </form>
          </div>

          {/* My Returns List */}
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>My Returns ({returns.length})</h3>
            {loading ? <p>Loading...</p> : returns.length === 0 ? (
              <p style={{ color: '#666' }}>No returns yet. Submit your first return!</p>
            ) : (
              <div style={{ overflowY: 'auto', maxHeight: '500px' }}>
                {returns.map(r => (
                  <div key={r._id} style={styles.returnCard}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <strong style={{ fontSize: '0.9rem' }}>{r.returnId}</strong>
                      <span style={{ ...styles.badge, background: statusColor[r.status] || '#999' }}>{r.status}</span>
                    </div>
                    <p style={styles.returnMeta}>Order: {r.orderId} | Reason: {r.reason}</p>
                    <p style={styles.returnMeta}>{new Date(r.dateInitiated).toLocaleDateString()}</p>
                    <Link to={`/tracking/${r._id}`} style={styles.trackLink}>Track Shipment →</Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  page: { minHeight: '100vh', background: '#f0f2f5' },
  nav: { background: '#1a1a2e', color: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  navTitle: { fontWeight: '700', fontSize: '1.2rem' },
  navUser: { marginRight: '1rem', color: '#94a3b8' },
  logoutBtn: { background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' },
  container: { padding: '2rem' },
  grid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' },
  card: { background: '#fff', padding: '1.5rem', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' },
  cardTitle: { marginBottom: '1.5rem', color: '#1a1a2e', borderBottom: '2px solid #e2e8f0', paddingBottom: '0.75rem' },
  field: { marginBottom: '1rem' },
  label: { display: 'block', marginBottom: '0.4rem', fontWeight: '600', color: '#333', fontSize: '0.85rem' },
  input: { width: '100%', padding: '0.65rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '0.95rem', boxSizing: 'border-box' },
  button: { width: '100%', padding: '0.75rem', background: '#2563eb', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', fontWeight: '600', cursor: 'pointer', marginTop: '0.5rem' },
  returnCard: { padding: '1rem', border: '1px solid #e2e8f0', borderRadius: '8px', marginBottom: '0.75rem' },
  returnMeta: { color: '#666', fontSize: '0.85rem', margin: '0.25rem 0' },
  badge: { color: '#fff', padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' },
  trackLink: { color: '#2563eb', fontSize: '0.85rem', textDecoration: 'none' },
};

export default CustomerDashboard;