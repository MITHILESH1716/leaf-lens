import express from 'express';
import DistrictDiscount from '../models/DistrictDiscount.js';
import { protect, adminOnly } from '../middleware/auth.js';
import { MAHARASHTRA_DISTRICTS } from '../../shared/maharashtraDistricts.js';

const router = express.Router();

// A customer can only read the rule that applies to their own saved district.
router.get('/mine', protect, async (req, res) => {
  try {
    const district = req.user.address?.district || req.user.address?.city || '';
    if (!district) return res.json({ district: '', discountPercent: 0 });
    const rule = await DistrictDiscount.findOne({ district, active: true });
    res.json(
      rule
        ? { district: rule.district, discountPercent: rule.discountPercent }
        : { district, discountPercent: 0 }
    );
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Admin-only list and save endpoints.
router.get('/', protect, adminOnly, async (_req, res) => {
  try {
    res.json(await DistrictDiscount.find().sort({ district: 1 }));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const { district, discountPercent } = req.body;
    const percent = Number(discountPercent);
    if (!MAHARASHTRA_DISTRICTS.includes(district)) {
      return res.status(400).json({ message: 'Choose a valid Maharashtra district' });
    }
    if (!Number.isFinite(percent) || percent < 1 || percent > 90) {
      return res.status(400).json({ message: 'Discount must be between 1% and 90%' });
    }
    const rule = await DistrictDiscount.findOneAndUpdate(
      { district },
      { $set: { district, discountPercent: percent, active: true } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json(rule);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

router.delete('/:id', protect, adminOnly, async (req, res) => {
  try {
    const rule = await DistrictDiscount.findByIdAndDelete(req.params.id);
    if (!rule) return res.status(404).json({ message: 'Discount rule not found' });
    res.json({ message: 'Discount removed' });
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

export default router;