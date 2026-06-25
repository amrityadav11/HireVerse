const mongoose = require('mongoose');

const experienceSchema = new mongoose.Schema({
  company: { type: String, required: true },
  role: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date },
  current: { type: Boolean, default: false },
  description: { type: String },
});

const educationSchema = new mongoose.Schema({
  institution: { type: String, required: true },
  degree: { type: String, required: true },
  fieldOfStudy: { type: String },
  startYear: { type: Number, required: true },
  endYear: { type: Number },
});

const certificationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  issuer: { type: String, required: true },
  year: { type: Number },
});

const seekerProfileSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true,
    },
    title: { type: String, trim: true },
    bio: { type: String },
    resumeUrl: { type: String, default: '' },
    videoResumeUrl: { type: String, default: '' },
    skills: [{ type: String, trim: true }],
    experience: [experienceSchema],
    education: [educationSchema],
    certifications: [certificationSchema],
    portfolioLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    preferences: {
      desiredJobTitle: { type: String, default: '' },
      location: { type: String, default: '' },
      jobType: {
        type: String,
        enum: ['full-time', 'part-time', 'contract', 'internship', 'freelance', ''],
        default: '',
      },
      workMode: {
        type: String,
        enum: ['remote', 'hybrid', 'onsite', ''],
        default: '',
      },
      expectedSalary: { type: Number, default: 0 },
    },
    completionScore: {
      type: Number,
      default: 0,
    },
    isPremium: {
      type: Boolean,
      default: false,
    },
    premiumExpiry: {
      type: Date,
      default: null,
    },
    aiReview: {
      atsScore: { type: Number, default: 0 },
      suggestions: [{ type: String }],
      reviewedAt: { type: Date },
    },
  },
  { timestamps: true }
);

// Method to calculate profile completion score
seekerProfileSchema.methods.calculateCompletionScore = function() {
  let score = 0;
  if (this.title) score += 15;
  if (this.bio) score += 10;
  if (this.resumeUrl) score += 20;
  if (this.skills && this.skills.length > 0) score += 15;
  if (this.experience && this.experience.length > 0) score += 20;
  if (this.education && this.education.length > 0) score += 20;
  this.completionScore = score;
  return score;
};

module.exports = mongoose.model('SeekerProfile', seekerProfileSchema);
