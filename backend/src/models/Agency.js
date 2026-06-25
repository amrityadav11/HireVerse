const mongoose = require('mongoose');

const agencySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide an agency name'],
      unique: true,
      trim: true,
    },
    website: { type: String, trim: true },
    logoUrl: { type: String, default: '' },
    description: { type: String },
    isVerified: {
      type: Boolean,
      default: false,
    },
    commissionEarned: {
      type: Number,
      default: 0,
    },
    recruiters: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
      },
    ],
    clientCompanies: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Company',
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Agency', agencySchema);
