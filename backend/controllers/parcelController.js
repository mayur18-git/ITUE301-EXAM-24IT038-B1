const Parcel = require('../models/Parcel');
const Hub = require('../models/Hub');
const Customer = require('../models/Customer');
const calculateCharge = require('../utils/charge');
const generateTrackingId = require('../utils/generateTrackingId');
const asyncHandler = require('../utils/asyncHandler');
const parcelEvents = require('../events/parcelEvents');

const STATUS_FLOW = ['booked', 'in-transit', 'out-for-delivery', 'delivered'];

const bookParcel = asyncHandler(async (req, res) => {
  const { originHubId, destinationCity, weightKg, serviceType } = req.body;

  const hub = await Hub.findById(originHubId);
  if (!hub || !hub.isOperational) {
    return res.status(400).json({ success: false, message: 'Origin hub not found or not operational' });
  }

  const charge = calculateCharge(weightKg, serviceType);
  const trackingId = generateTrackingId();

  const parcel = await Parcel.create({
    trackingId,
    customerId: req.user.id,
    originHubId,
    destinationCity,
    weightKg,
    serviceType,
    charge,
  });

  // Fetch email for notification — do NOT await the emit
  Customer.findById(req.user.id).select('email').then((customer) => {
    parcelEvents.emit('parcel-booked', {
      trackingId: parcel.trackingId,
      destinationCity: parcel.destinationCity,
      email: customer ? customer.email : 'unknown',
    });
  });

  res.status(201).json({ success: true, trackingId: parcel.trackingId, parcel });
});

const getMyParcels = asyncHandler(async (req, res) => {
  const parcels = await Parcel.find({ customerId: req.user.id })
    .populate('originHubId', 'name city')
    .sort({ createdAt: -1 });
  res.status(200).json({ success: true, parcels });
});

const cancelParcel = asyncHandler(async (req, res) => {
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

  if (parcel.customerId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'Forbidden: not your parcel' });
  }
  if (parcel.status !== 'booked') {
    return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
  }

  parcel.status = 'cancelled';
  await parcel.save();
  parcelEvents.emit('parcel-cancelled', { trackingId: parcel.trackingId });
  res.status(200).json({ success: true, parcel });
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const parcel = await Parcel.findById(req.params.id);
  if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });

  if (parcel.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Cannot update a cancelled parcel' });
  }

  const currentIndex = STATUS_FLOW.indexOf(parcel.status);
  const newIndex = STATUS_FLOW.indexOf(status);

  if (newIndex === -1 || newIndex !== currentIndex + 1) {
    return res.status(400).json({
      success: false,
      message: `Invalid status transition: '${parcel.status}' -> '${status}'. Must follow the flow: ${STATUS_FLOW.join(' -> ')}`,
    });
  }

  parcel.status = status;
  await parcel.save();
  parcelEvents.emit('parcel-status-updated', { trackingId: parcel.trackingId, status: parcel.status });
  res.status(200).json({ success: true, parcel });
});

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus };
