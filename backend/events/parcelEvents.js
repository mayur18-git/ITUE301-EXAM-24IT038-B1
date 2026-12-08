const EventEmitter = require('events');

const parcelEmitter = new EventEmitter();

const PARCEL_BOOKED = 'parcel:booked';
const PARCEL_CANCELLED = 'parcel:cancelled';
const PARCEL_STATUS_UPDATED = 'parcel:statusUpdated';

module.exports = { parcelEmitter, PARCEL_BOOKED, PARCEL_CANCELLED, PARCEL_STATUS_UPDATED };
