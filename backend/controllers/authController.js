const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Customer = require('../models/Customer');

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: '7d' });

const register = async (req, res, next) => {
  try {
    const { name, email, password, phone } = req.body;
    const exists = await Customer.findOne({ email });
    if (exists) return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const customer = await Customer.create({ name, email, password: hashed, phone });

    res.status(201).json({
      token: signToken(customer._id),
      customer: customer.name,
      role: customer.role,
    });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const customer = await Customer.findOne({ email }).select('+password');
    if (!customer) return res.status(401).json({ message: 'Invalid credentials' });

    const match = await bcrypt.compare(password, customer.password);
    if (!match) return res.status(401).json({ message: 'Invalid credentials' });

    res.json({
      token: signToken(customer._id),
      customer: customer.name,
      role: customer.role,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login };
