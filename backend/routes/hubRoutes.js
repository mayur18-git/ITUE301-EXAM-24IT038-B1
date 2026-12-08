const router = require('express').Router();
const { getHubs } = require('../controllers/hubController');

router.get('/', getHubs);

module.exports = router;
