import mongoose from 'mongoose';
import { MAHARASHTRA_DISTRICTS } from '../../shared/maharashtraDistricts.js';

const districtDiscountSchema = new mongoose.Schema(
  {
    district: {
      type: String,
      required: true,
      unique: true,
      enum: MAHARASHTRA_DISTRICTS,
      trim: true,
    },
    discountPercent: {
      type: Number,
      required: true,
      min: 1,
      max: 90,
    },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

districtDiscountSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (_doc, ret) => {
    ret.id = String(ret._id);
    delete ret._id;
    return ret;
  },
});

export default mongoose.model('DistrictDiscount', districtDiscountSchema);