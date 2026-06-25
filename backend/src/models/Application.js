const mongoose = require('mongoose');

const interviewRoundSchema = new mongoose.Schema({
  roundName: { type: String, required: true }, // e.g., 'Technical Round 1', 'HR Round'
  scheduledTime: { type: Date, required: true },
  locationLink: { type: String, default: '' }, // Meeting URL or physical address
  interviewer: { type: String, default: '' },
  feedback: { type: String, default: '' },
  status: {
    type: String,
    enum: ['scheduled', 'completed', 'cancelled'],
    default: 'scheduled',
  },
});

const applicationSchema = new mongoose.Schema(
  {
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    seekerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    resumeUrl: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['applied', 'shortlisted', 'interviewing', 'rejected', 'selected'],
      default: 'applied',
    },
    atsScore: {
      type: Number,
      default: 0,
    },
    screeningNotes: {
      type: String,
      default: '',
    },
    interviews: [interviewRoundSchema],
    notes: [
      {
        author: { type: String },
        content: { type: String },
        createdAt: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

// Ensure a seeker can only apply once to a specific job
applicationSchema.index({ jobId: 1, seekerId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
