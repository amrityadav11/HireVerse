const fs = require('fs');
const path = require('path');

const requiredFiles = [
  'backend/package.json',
  'backend/server.js',
  'backend/src/app.js',
  'backend/src/config/db.js',
  'backend/src/models/User.js',
  'backend/src/models/SeekerProfile.js',
  'backend/src/models/Company.js',
  'backend/src/models/Agency.js',
  'backend/src/models/Job.js',
  'backend/src/models/Application.js',
  'backend/src/models/Chat.js',
  'backend/src/models/Transaction.js',
  'backend/src/middleware/auth.js',
  'backend/src/controllers/authController.js',
  'backend/src/controllers/seekerController.js',
  'backend/src/controllers/jobController.js',
  'backend/src/controllers/recruiterController.js',
  'backend/src/controllers/agencyController.js',
  'backend/src/controllers/adminController.js',
  'backend/src/controllers/aiController.js',
  'backend/src/controllers/paymentController.js',
  'backend/src/controllers/chatController.js',
  'frontend/package.json',
  'frontend/tailwind.config.js',
  'frontend/postcss.config.js',
  'frontend/src/index.css',
  'frontend/src/main.jsx',
  'frontend/src/App.jsx',
  'frontend/src/services/api.js',
  'frontend/src/redux/store.js',
  'frontend/src/redux/slices/authSlice.js',
  'frontend/src/redux/slices/jobSlice.js',
  'frontend/src/redux/slices/applicationSlice.js',
  'frontend/src/redux/slices/chatSlice.js',
  'frontend/src/pages/Login.jsx',
  'frontend/src/pages/Register.jsx',
  'frontend/src/pages/JobsList.jsx',
  'frontend/src/pages/JobDetail.jsx',
  'frontend/src/pages/DashboardRouter.jsx',
  'frontend/src/pages/Chat.jsx',
  'frontend/src/pages/seeker/SeekerDashboard.jsx',
  'frontend/src/pages/seeker/Profile.jsx',
  'frontend/src/pages/seeker/Applications.jsx',
  'frontend/src/pages/seeker/AIResumeReview.jsx',
  'frontend/src/pages/seeker/AICareerRoadmap.jsx',
  'frontend/src/pages/seeker/AIMockInterview.jsx',
  'frontend/src/pages/recruiter/RecruiterDashboard.jsx',
  'frontend/src/pages/recruiter/CompanyProfile.jsx',
  'frontend/src/pages/recruiter/PostJob.jsx',
  'frontend/src/pages/recruiter/ManageJobs.jsx',
  'frontend/src/pages/recruiter/JobApplicants.jsx',
  'frontend/src/pages/agency/AgencyDashboard.jsx',
  'frontend/src/pages/agency/AgencyProfile.jsx',
  'frontend/src/pages/agency/Clients.jsx',
  'frontend/src/pages/admin/AdminDashboard.jsx',
  'frontend/src/pages/admin/Verifications.jsx',
  'frontend/src/pages/admin/Users.jsx',
];

console.log('--- HireVerse Scaffolding File Verification ---');
let missing = 0;

requiredFiles.forEach((file) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`[OK] ${file}`);
  } else {
    console.error(`[MISSING] ${file}`);
    missing++;
  }
});

console.log('\n----------------------------------------');
if (missing === 0) {
  console.log('ALL FILES VERIFIED SUCCESSFULLY! READY FOR PRODUCTION DEPLOYMENT.');
  process.exit(0);
} else {
  console.error(`VERIFICATION FAILED: ${missing} FILES MISSING.`);
  process.exit(1);
}
