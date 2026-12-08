import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';

const API = import.meta.env.VITE_API_URL;
const STATUSES = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`${API}/api/v1/parcels/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async res => {
        if (res.status === 401) {
          logout();
          navigate('/');
          return;
        }
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || 'Failed');
        setParcels(data.parcels ?? data);
      })
      .catch(() => setError('Unable to load your parcels. Please try again.'))
      .finally(() => setLoading(false));
  }, [token]);

  const handleCancel = async (trackingId) => {
    const parcel = parcels.find(p => p.trackingId === trackingId);
    if (!parcel) return;
    try {
      const res = await fetch(`${API}/api/v1/parcels/${parcel._id}/cancel`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Cancel failed');
      const updated = data.parcel ?? data;
      setParcels(prev => prev.map(p => p._id === updated._id ? updated : p));
    } catch (err) {
      alert(err.message);
    }
  };

  const visible = filter === 'all' ? parcels : parcels.filter(p => p.status === filter);

  if (loading) return <div className="page"><p className="loading-text">Loading your parcels…</p></div>;
  if (error) return <div className="page"><p className="form-error">{error}</p></div>;

  return (
    <div className="page">
      <div className="parcels-header">
        <h2>My Parcels</h2>
        <select className="filter-select" value={filter} onChange={e => setFilter(e.target.value)}>
          {STATUSES.map(s => (
            <option key={s} value={s}>{s === 'all' ? 'All' : s}</option>
          ))}
        </select>
      </div>
      {visible.length === 0
        ? <p>No parcels found.</p>
        : (
          <div className="parcel-list">
            {visible.map(p => (
              <ParcelCard
                key={p._id}
                trackingId={p.trackingId}
                destinationCity={p.destinationCity}
                weightKg={p.weightKg}
                serviceType={p.serviceType}
                status={p.status}
                charge={p.charge}
                onCancel={handleCancel}
              />
            ))}
          </div>
        )
      }
    </div>
  );
}
