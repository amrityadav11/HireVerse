const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a job title'],
      trim: true,
    },
    companyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true,
    },
    postedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    agencyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Agency',
      default: null,
    },
    description: {
      type: String,
      required: [true, 'Please provide a job description'],
    },
    requirements: [{ type: String }],
    skillsRequired: [{ type: String, trim: true }],
    experienceLevel: {
      type: String, // e.g., 'Entry', 'Mid', 'Senior', '0-2 years'
      required: true,
    },
    salaryRange: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'INR' },
    },
    location: {
      type: String,
      required: [true, 'Please provide a job location'],
    },
    workMode: {
      type: String,
      enum: ['remote', 'hybrid', 'onsite'],
      required: true,
    },
    jobType: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance'],
      required: true,
    },
    category: {
      type: String,
      enum: ['trending', 'featured', 'urgent', 'fresher', 'government', 'walk-in', 'normal'],
      default: 'normal',
    },
    status: {
      type: String,
      enum: ['open', 'closed', 'pending_approval'],
      default: 'pending_approval',
    },
    views: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// Indexes for high performance text searches (e.g. mock Elasticsearch)
jobSchema.index({ title: 'text', description: 'text', skillsRequired: 'text' });

module.exports = mongoose.model('Job', jobSchema);
