import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

const API = import.meta.env.VITE_API_URL;

export default function BookParcelPage() {
  const { token } = useAuth();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);

  const [originHub, setOriginHub] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const [trackingId, setTrackingId] = useState('');

  useEffect(() => {
    fetch(`${API}/api/v1/hubs`)
      .then(r => r.json())
      .then(data => {
        const operational = (data.hubs ?? data).filter(h => h.isOperational === true);
        setHubs(operational);
        if (operational.length) setOriginHub(operational[0]._id);
      })
      .finally(() => setHubsLoading(false));
  }, []);

  const weight = parseFloat(weightKg) || 0;
  const estimate = serviceType === 'express'
    ? Math.round((50 + 20 * weight) * 1.5)
    : 50 + 20 * weight;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setTrackingId('');
    setSubmitting(true);
    try {
      const res = await fetch(`${API}/api/v1/parcels`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ originHubId: originHub, destinationCity, weightKg: weight, serviceType }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Booking failed');
      setTrackingId(data.trackingId ?? data.parcel?.trackingId);
      setDestinationCity('');
      setWeightKg('');
      setServiceType('standard');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-center">
      <div className="form-card">
        <h2>Book a Parcel</h2>
        {trackingId && (
          <div className="success-banner">
            Booked! Tracking ID: <strong>{trackingId}</strong>
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <label>Origin Hub
            {hubsLoading
              ? <span className="loading-text">Loading hubs…</span>
              : (
                <select value={originHub} onChange={e => setOriginHub(e.target.value)}>
                  {hubs.map(h => <option key={h._id} value={h._id}>{h.name} ({h.city})</option>)}
                </select>
              )
            }
          </label>
          <label>Destination City
            <input value={destinationCity} onChange={e => setDestinationCity(e.target.value)} required />
          </label>
          <label>Weight (kg)
            <input type="number" min="0.1" step="0.1" value={weightKg} onChange={e => setWeightKg(e.target.value)} required />
          </label>
          <label>Service Type
            <select value={serviceType} onChange={e => setServiceType(e.target.value)}>
              <option value="standard">Standard</option>
              <option value="express">Express</option>
            </select>
          </label>
          <p className="estimate">Estimated charge: ₹{weightKg ? estimate : '—'}</p>
          {serverError && <p className="form-error">{serverError}</p>}
          <button type="submit" disabled={submitting || hubsLoading}>
            {submitting ? 'Booking…' : 'Book Now'}
          </button>
        </form>
      </div>
    </div>
  );
}
