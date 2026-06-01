import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { useAuth } from '../context/AuthContext';

const WarehousePanel = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [returns, setReturns] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('returns');

  useEffect(() => {
    Promise.all([API.get('/returns'), API.get('/inventory')])
      .then(([r, i]) => { setReturns(r.data.data); setInventory(i.data.data); })
      .catch(console.error).finally(() => setLoading(false));
  }, []);

  const statusColor = { Pending: '#f59e0b', Approved: '#3b82f6', 'In Transit': '#8b5cf6', Received: '#06b6d4', Refunded: '#10b981', Rejected: '#ef4444' };

  return (
    <div style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <nav style={{ background: '#1a1a2e', color: '#fff', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '700', fontSize: '1.2rem' }}>🏭 Warehouse Panel</span>
        <div>
          <span style={{ color: '#94a3b8', marginRight: '1rem' }}>{user?.name}</span>
          <button onClick={() => { logout(); navigate('/login'); }} style={{ background: '#ef4444', color: '#fff', border: 'none', padding: '0.4rem 1rem', borderRadius: '6px', cursor: 'pointer' }}>Logout</button>
        </div>
      </nav>
      <div style={{ padding: '2rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
          {['returns', 'inventory'].map(tab => (
            <button key={tab} onClick={() => setActiveTab(tab)}
              style={{ padding: '0.6rem 1.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '600', background: activeTab === tab ? '#2563eb' : '#fff', color: activeTab === tab ? '#fff' : '#333', boxShadow: '0 2px 6px rgba(0,0,0,0.08)' }}>
              {tab === 'returns' ? '📦 Returns' : '📊 Inventory'}
            </button>
          ))}
        </div>

        {activeTab === 'returns' && (
          <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Return ID', 'Order', 'Reason', 'Status', 'Date'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#666', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan="5" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
                  : returns.map(r => (
                    <tr key={r._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', fontWeight: '600' }}>{r.returnId}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{r.orderId}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{r.reason}</td>
                      <td style={{ padding: '0.75rem 1rem' }}>
                        <span style={{ background: statusColor[r.status] || '#999', color: '#fff', padding: '0.2rem 0.6rem', borderRadius: '20px', fontSize: '0.75rem', fontWeight: '600' }}>{r.status}</span>
                      </td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{new Date(r.dateInitiated).toLocaleDateString()}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 10px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: '#f8fafc' }}>
                  {['Product ID', 'Name', 'SKU', 'Available', 'Refurbished', 'Quarantined', 'Unit Cost'].map(h => (
                    <th key={h} style={{ padding: '0.75rem 1rem', textAlign: 'left', fontSize: '0.8rem', color: '#666', borderBottom: '1px solid #e2e8f0' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {loading ? <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
                  : inventory.length === 0 ? <tr><td colSpan="7" style={{ padding: '2rem', textAlign: 'center', color: '#666' }}>No inventory items yet.</td></tr>
                  : inventory.map(item => (
                    <tr key={item._id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{item.productId}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', fontWeight: '600' }}>{item.productName}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>{item.sku}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#059669', fontWeight: '600' }}>{item.availableQuantity}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#2563eb' }}>{item.refurbishedQuantity}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem', color: '#d97706' }}>{item.quarantinedQuantity}</td>
                      <td style={{ padding: '0.75rem 1rem', fontSize: '0.85rem' }}>₦{item.unitCost}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default WarehousePanel;