const Hub = require('../models/Hub');
const cache = require('../utils/cache');
const asyncHandler = require('../utils/asyncHandler');

const CACHE_KEY = 'hubs:all';

const getHubs = asyncHandler(async (req, res) => {
  const cached = cache.get(CACHE_KEY);
  if (cached) {
    res.setHeader('X-Cache', 'HIT');
    return res.status(200).json({ success: true, hubs: cached });
  }

  const hubs = await Hub.find();
  cache.set(CACHE_KEY, hubs);
  res.setHeader('X-Cache', 'MISS');
  res.status(200).json({ success: true, hubs });
});

const toggleHub = asyncHandler(async (req, res) => {
  const hub = await Hub.findById(req.params.id);
  if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });

  hub.isOperational = !hub.isOperational;
  await hub.save();
  cache.del(CACHE_KEY);

  res.status(200).json({ success: true, hub });
});

module.exports = { getHubs, toggleHub };
