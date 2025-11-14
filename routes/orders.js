

const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const adminAuth = require('./_middleware_admin');

router.get('/', adminAuth, async (req,res) => {
  const list = await Order.find().sort({createdAt:-1});
  res.json(list);
});

router.get('/:id', adminAuth, async (req,res) => {
  const o = await Order.findById(req.params.id);
  res.json(o);
});

router.put('/:id/status', adminAuth, async (req,res) => {
  const { status } = req.body;
  const o = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true });
  res.json(o);
});

module.exports = router;
