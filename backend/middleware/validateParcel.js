const VALID_SERVICE_TYPES = ['standard', 'express'];

const validateParcel = (req, res, next) => {
  const { destinationCity, weightKg, serviceType } = req.body;

  if (!destinationCity || typeof destinationCity !== 'string' || !destinationCity.trim()) {
    return res.status(400).json({ success: false, message: 'destinationCity must be a non-empty string' });
  }
  if (typeof weightKg !== 'number' || isNaN(weightKg)) {
    return res.status(400).json({ success: false, message: 'weightKg must be a number' });
  }
  if (!VALID_SERVICE_TYPES.includes(serviceType)) {
    return res.status(400).json({ success: false, message: 'serviceType must be standard or express' });
  }
  next();
};

module.exports = validateParcel;
