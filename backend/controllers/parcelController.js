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
      customerId: req.user._id,
      originHubId: originHub,
      destinationCity,
      weightKg,
      serviceType,
      charge,
    });

    parcelEmitter.emit(PARCEL_BOOKED, parcel);
    res.status(201).json({ trackingId: parcel.trackingId, parcel });
  } catch (err) {
    next(err);
  }
};

const getMyParcels = async (req, res, next) => {
  try {
    const parcels = await Parcel.find({ customerId: req.user._id })
      .populate('originHubId', 'name city')
      .sort({ createdAt: -1 });
    res.json({ parcels });
  } catch (err) {
    next(err);
  }
};

const cancelParcel = async (req, res, next) => {
  try {
    const parcel = await Parcel.findOne({ _id: req.params.id, customerId: req.user._id });
    if (!parcel) return res.status(404).json({ message: 'Parcel not found' });
    if (parcel.status !== 'booked') {
      return res.status(400).json({ message: 'Only booked parcels can be cancelled' });
    }
    parcel.status = 'cancelled';
    await parcel.save();
    parcelEmitter.emit(PARCEL_CANCELLED, parcel);
    res.json({ parcel });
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
    if (!parcel) return res.status(404).json({ message: 'Parcel not found' });
    parcelEmitter.emit(PARCEL_STATUS_UPDATED, parcel);
    res.json({ parcel });
  } catch (err) {
    next(err);
  }
};

module.exports = { bookParcel, getMyParcels, cancelParcel, updateStatus };
