const Parcel = require('../models/Parcel');
const generateTrackingId = require('../utils/generateTrackingId');
const calcCharge = require('../utils/calcCharge');
const { parcelEmitter, PARCEL_BOOKED, PARCEL_CANCELLED, PARCEL_STATUS_UPDATED } = require('../events/parcelEvents');

const bookParcel = async (req, res, next) => {
  try {
    const { originHub, destinationCity, weightKg, serviceType } = req.body;
    const charge = calcCharge(weightKg, serviceType);
    const trackingId = generateTrackingId();

    const parcel = await Parcel.create({
      trackingId,
      customerId: req.user.id,
      originHubId: originHub,
      destinationCity,
      weightKg,
      serviceType,
      charge,
    });

    parcelEmitter.emit(PARCEL_BOOKED, parcel);
    res.status(201).json({ success: true, trackingId: parcel.trackingId, parcel });
  } catch (err) {
    next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user.id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, parcels });
  } catch (err) {
    next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findOne({ _id: req.params.id, customerId: req.user.id });
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    if (parcel.status !== 'booked') {
      return res.status(400).json({ success: false, message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    parcelEmitter.emit(PARCEL_CANCELLED, parcel);
    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

const updateStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const parcel = await Parcel.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!parcel) return res.status(404).json({ success: false, message: 'Parcel not found' });
    parcelEmitter.emit(PARCEL_STATUS_UPDATED, parcel);
    res.status(200).json({ success: true, parcel });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus };
