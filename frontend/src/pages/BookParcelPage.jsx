import { useState } from 'react';

const HUBS = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Kolkata', 'Hyderabad'];

export default function BookParcelPage() {
  const [originHub, setOriginHub] = useState(HUBS[0]);
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [serviceType, setServiceType] = useState('standard');

  const weight = parseFloat(weightKg) || 0;
  const estimate = serviceType === 'express'
    ? Math.round((50 + 20 * weight) * 1.5)
    : 50 + 20 * weight;

  const handleSubmit = (e) => {
    e.preventDefault();
    // API wiring comes next
  };

  return (
    <div className="page-center">
      <div className="form-card">
        <h2>Book a Parcel</h2>
        <form onSubmit={handleSubmit}>
          <label>Origin Hub
            <select value={originHub} onChange={e => setOriginHub(e.target.value)}>
              {HUBS.map(h => <option key={h}>{h}</option>)}
            </select>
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
          <button type="submit">Book Now</button>
        </form>
      </div>
    </div>
  );
}
