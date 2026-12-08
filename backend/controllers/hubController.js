const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const cache = new NodeCache({ stdTTL: 300 });

const getHubs = async (req, res, next) => {
  try {
    const cached = cache.get('hubs');
    if (cached) return res.status(200).json({ success: true, hubs: cached });

    const hubs = await Hub.find();
    cache.set('hubs', hubs);
    res.status(200).json({ success: true, hubs });
  } catch (err) {
    next(err);
  }
};

const toggleHub = async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

    hub.isOperational = !hub.isOperational;
    await hub.save();
    cache.del('hubs');

    res.status(200).json({ success: true, hub });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHubs, toggleHub };
