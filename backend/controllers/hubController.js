const NodeCache = require('node-cache');
const Hub = require('../models/Hub');

const cache = new NodeCache({ stdTTL: 300 });

const getHubs = async (req, res, next) => {
  try {
    const cached = cache.get('hubs');
    if (cached) return res.json({ hubs: cached });

    const hubs = await Hub.find();
    cache.set('hubs', hubs);
    res.json({ hubs });
  } catch (err) {
    next(err);
  }
};

module.exports = { getHubs };
