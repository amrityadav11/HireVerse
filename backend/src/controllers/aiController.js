const SeekerProfile = require('../models/SeekerProfile');
const Job = require('../models/Job');

// Helper to simulate AI generation if OpenAI is offline/placeholder
const mockAIService = {
  getResumeReview: (skills, title) => {
    const score = Math.floor(Math.random() * 25) + 65; // 65-90
    return {
      atsScore: score,
      suggestions: [
        `Add more quantitative achievements to your experience under '${title || 'Previous Work'}'.`,
        "Incorporate keywords like 'System Architecture', 'CI/CD Pipelines', and 'Agile Methodologies'.",
        "Keep the resume layout to a clean single-column format to improve parsing accuracy.",
        "Add a Dedicated summary section at the top of your resume outlining your core specialties.",
      ],
    };
  },

  getRoadmap: (currentSkills, targetJob) => {
    return [
      {
        phase: "Phase 1: Foundation (Month 1-2)",
        goal: `Strengthen core prerequisites for ${targetJob}`,
        steps: [
          `Master advanced topics in ${currentSkills[0] || 'programming structures'}.`,
          "Learn system layout principles and database normalization techniques.",
        ],
        resources: ["Pluralsight: Advanced Software Design", "MDN Web Docs: Systems Reference"],
      },
      {
        phase: "Phase 2: Specialty Focus (Month 3-4)",
        goal: "Acquire specialized tools & frameworks",
        steps: [
          "Complete mini-projects using React/Node.js or Python systems.",
          "Understand REST APIs, state handlers, and CRUD configurations.",
        ],
        resources: ["Udemy: Full Stack Masterclass", "Official React Documentation"],
      },
      {
        phase: "Phase 3: Production deployment & Cloud (Month 5-6)",
        goal: "Deploy production code and build portfolio",
        steps: [
          "Host applications using AWS S3, EC2 or Docker containers.",
          "Build 3 high-fidelity responsive websites and document them on Github.",
        ],
        resources: ["AWS Training Portal", "Docker Labs guide"],
      },
    ];
  },

  getSkillGap: (seekerSkills, jobSkills) => {
    const matching = jobSkills.filter(s => seekerSkills.some(sk => sk.toLowerCase() === s.toLowerCase()));
    const missing = jobSkills.filter(s => !seekerSkills.some(sk => sk.toLowerCase() === s.toLowerCase()));
    const score = Math.round((matching.length / (jobSkills.length || 1)) * 100);

    return {
      matchPercentage: Math.max(score, 25),
      matchingSkills: matching,
      missingSkills: missing.length ? missing : ["None! You meet all listed skills criteria."],
      recommendations: missing.map(s => `Take a crash course on '${s}' to boost application ranking by 15%.`),
    };
  },

  getMockQuestions: (jobTitle, experienceLevel) => {
    return [
      {
        id: 1,
        question: `Can you explain the architectural layout of a typical application you worked on as a ${jobTitle}?`,
      },
      {
        id: 2,
        question: "How do you optimize slow database queries and manage indexing hierarchies in MongoDB/SQL?",
      },
      {
        id: 3,
        question: "Describe a situation where you had a conflict with a team member. How did you resolve it?",
      },
    ];
  },
};

// @desc    Analyze resume for ATS score & feedback
// @route   POST /api/ai/resume-review
// @access  Private (Seeker)
exports.reviewResume = async (req, res) => {
  try {
    const profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found. Please setup profile details.' });
    }

    // Call Mock AI Review
    const reviewResult = mockAIService.getResumeReview(profile.skills, profile.title);
    
    // Save to profile
    profile.aiReview = {
      atsScore: reviewResult.atsScore,
      suggestions: reviewResult.suggestions,
      reviewedAt: new Date(),
    };
    await profile.save();

    res.json({ success: true, data: profile.aiReview });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate Career Roadmap
// @route   POST /api/ai/roadmap
// @access  Private (Seeker)
exports.generateRoadmap = async (req, res) => {
  try {
    const { targetJob } = req.body;
    if (!targetJob) {
      return res.status(400).json({ success: false, message: 'Please provide a target job role' });
    }

    const profile = await SeekerProfile.findOne({ userId: req.user._id });
    const currentSkills = profile ? profile.skills : [];

    const roadmap = mockAIService.getRoadmap(currentSkills, targetJob);
    res.json({ success: true, targetJob, data: roadmap });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Skill Gap Analysis against a Job posting
// @route   POST /api/ai/skill-gap/:jobId
// @access  Private (Seeker)
exports.analyzeSkillGap = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const profile = await SeekerProfile.findOne({ userId: req.user._id });
    if (!profile) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    const gapResult = mockAIService.getSkillGap(profile.skills, job.skillsRequired);
    res.json({ success: true, jobTitle: job.title, data: gapResult });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get mock interview questions
// @route   POST /api/ai/mock-interview/start
// @access  Private (Seeker)
exports.startMockInterview = async (req, res) => {
  try {
    const { jobTitle, experienceLevel } = req.body;
    if (!jobTitle) {
      return res.status(400).json({ success: false, message: 'Please provide a job title' });
    }

    const questions = mockAIService.getMockQuestions(jobTitle, experienceLevel || 'Mid');
    res.json({ success: true, questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Evaluate Mock Interview answers
// @route   POST /api/ai/mock-interview/submit
// @access  Private (Seeker)
exports.submitMockAnswers = async (req, res) => {
  try {
    const { answers } = req.body; // Array of { questionId, questionText, answerText }
    if (!answers || !answers.length) {
      return res.status(400).json({ success: false, message: 'Please provide answers for evaluation' });
    }

    // Mock grading evaluation
    const score = Math.floor(Math.random() * 20) + 70; // 70-90
    const feedback = {
      overallScore: score,
      strengths: "Clear communication, demonstrated analytical structure, and relevant terminology usage.",
      weaknesses: "Could elaborate more on specific design patterns and metrics indicating project success.",
      detailedAnalysis: answers.map(ans => ({
        question: ans.questionText,
        rating: Math.floor(Math.random() * 3) + 7, // 7-9
        comments: "Good core concept, try to describe how you would test and monitor this in production environments.",
      })),
    };

    res.json({ success: true, data: feedback });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Generate Recruiter Screening Questions
// @route   POST /api/ai/questions-generator
// @access  Private (Recruiter)
exports.generateScreeningQuestions = async (req, res) => {
  try {
    const { title, skillsRequired } = req.body;
    if (!title) {
      return res.status(400).json({ success: false, message: 'Please provide a job title' });
    }

    const questions = [
      `Explain your experience working with ${skillsRequired ? skillsRequired.slice(0, 2).join(' and ') : 'required technologies'} in a production setting.`,
      `How do you approach testing and ensuring quality in a project like ${title}?`,
      `Describe a time when you solved a critical bug under pressure. What was your process?`
    ];

    res.json({ success: true, questions });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
