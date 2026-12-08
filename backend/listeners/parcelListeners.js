const { parcelEmitter, PARCEL_BOOKED, PARCEL_CANCELLED, PARCEL_STATUS_UPDATED } = require('../events/parcelEvents');

const registerParcelListeners = () => {
  parcelEmitter.on(PARCEL_BOOKED, (parcel) => {
    console.log(`[EVENT] Parcel booked: ${parcel.trackingId} for customer ${parcel.customerId}`);
  });

  parcelEmitter.on(PARCEL_CANCELLED, (parcel) => {
    console.log(`[EVENT] Parcel cancelled: ${parcel.trackingId}`);
  });

  parcelEmitter.on(PARCEL_STATUS_UPDATED, (parcel) => {
    console.log(`[EVENT] Parcel ${parcel.trackingId} status -> ${parcel.status}`);
  });
};

module.exports = registerParcelListeners;
