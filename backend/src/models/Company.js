const mongoose = require('mongoose');

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a company name'],
      unique: true,
      trim: true,
    },
    website: { type: String, trim: true },
    logoUrl: { type: String, default: '' },
    industry: { type: String, trim: true },
    size: { type: String, default: '1-10 employees' },
    description: { type: String },
    address: {
      city: { type: String, default: '' },
      state: { type: String, default: '' },
      country: { type: String, default: '' },
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    verificationDocuments: [{ type: String }],
    subscriptionPlan: {
      type: String,
      enum: ['free', 'starter', 'professional', 'enterprise'],
      default: 'free',
    },
    recruiters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Company', companySchema);
