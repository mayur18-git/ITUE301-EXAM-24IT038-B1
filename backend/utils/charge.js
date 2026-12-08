const calculateCharge = (weightKg, serviceType) => {
  const base = 50 + 20 * weightKg;
  return serviceType === 'express' ? Math.round(base * 1.5) : base;
};

module.exports = calculateCharge;
