

const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const auth = require('./_middleware_admin'); // ملف وسيط للتحقق من admin token

// get all
router.get('/', async (req,res) => {
  const list = await Product.find().sort({createdAt:-1});
  res.json(list);
});

// create (admin)
router.post('/', auth, async (req,res) => {
  const p = new Product(req.body);
  await p.save();
  res.json(p);
});

// delete
router.delete('/:id', auth, async (req,res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ok:true});
});

module.exports = router;
