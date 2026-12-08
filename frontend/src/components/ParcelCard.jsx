const STATUS_COLORS = {
  booked: '#3b82f6',
  'in-transit': '#f97316',
  'out-for-delivery': '#a855f7',
  delivered: '#22c55e',
  cancelled: '#9ca3af',
};

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <span className="tracking-id">{trackingId}</span>
        {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        <span className="status-pill" style={{ backgroundColor: STATUS_COLORS[status] ?? '#9ca3af' }}>
          {status}
        </span>
      </div>
      <div className="parcel-card-body">
        <p><strong>Destination:</strong> {destinationCity}</p>
        <p><strong>Weight:</strong> {weightKg} kg</p>
        <p><strong>Service:</strong> {serviceType}</p>
        <p><strong>Charge:</strong> ₹{charge}</p>
      </div>
      {status === 'booked' && (
        <button className="cancel-btn" onClick={() => onCancel(trackingId)}>Cancel</button>
      )}
    </div>
  );
}
