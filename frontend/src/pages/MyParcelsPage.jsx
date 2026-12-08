import ParcelCard from '../components/ParcelCard';

const PLACEHOLDER_PARCELS = [
  { trackingId: 'SP001', destinationCity: 'Delhi', weightKg: 2, serviceType: 'express', status: 'booked', charge: 210 },
  { trackingId: 'SP002', destinationCity: 'Chennai', weightKg: 1, serviceType: 'standard', status: 'in-transit', charge: 70 },
];

export default function MyParcelsPage() {
  const handleCancel = (trackingId) => {
    // API wiring comes next
    console.log('Cancel', trackingId);
  };

  return (
    <div className="page">
      <h2>My Parcels</h2>
      <div className="parcel-list">
        {PLACEHOLDER_PARCELS.map(p => (
          <ParcelCard key={p.trackingId} {...p} onCancel={handleCancel} />
        ))}
      </div>
    </div>
  );
}
