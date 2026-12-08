const router = require('express').Router();
const { bookParcel, getMyParcels, cancelParcel, updateStatus } = require('../controllers/parcelController');
const { protect, requireRole } = require('../middleware/auth');

router.post('/', protect, bookParcel);
router.get('/my', protect, getMyParcels);
router.patch('/:id/cancel', protect, cancelParcel);
router.patch('/:id/status', protect, requireRole('agent', 'admin'), updateStatus);

module.exports = router;
