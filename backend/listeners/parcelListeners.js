const parcelEvents = require('../events/parcelEvents');

parcelEvents.on('parcel-cancelled', ({ trackingId }) => {
  console.log(`[EVENT] Parcel cancelled: ${trackingId}`);
});

parcelEvents.on('parcel-status-updated', ({ trackingId, status }) => {
  console.log(`[EVENT] Parcel ${trackingId} status -> ${status}`);
});
