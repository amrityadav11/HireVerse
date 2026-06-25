import React, { useState } from 'react';
import { api } from '../../services/api';
import { Sparkles, Target, Star, AlertTriangle, ArrowRight, HelpCircle } from 'lucide-react';

export default function AIMockInterview() {
  const [jobTitle, setJobTitle] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Mid');
  const [questions, setQuestions] = useState([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState({}); // Mapping question ID to answer text
  const [loading, setLoading] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const handleStart = async (e) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;
    try {
      setLoading(true);
      setFeedback(null);
      setAnswers({});
      setCurrentIdx(0);
      const data = await api.startMockInterview(jobTitle, experienceLevel);
      if (data.success) {
        setQuestions(data.questions);
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAnswerChange = (text) => {
    const qId = questions[currentIdx].id;
    setAnswers({ ...answers, [qId]: text });
  };

  const handleNext = () => {
    if (currentIdx < questions.length - 1) {
      setCurrentIdx(currentIdx + 1);
    }
  };

  const handlePrev = () => {
    if (currentIdx > 0) {
      setCurrentIdx(currentIdx - 1);
    }
  };

  const handleSubmit = async () => {
    try {
      setEvaluating(true);
      // Format answers payload
      const payload = questions.map(q => ({
        questionId: q.id,
        questionText: q.question,
        answerText: answers[q.id] || '',
      }));

      const data = await api.submitMockAnswers(payload);
      if (data.success) {
        setFeedback(data.data);
        setQuestions([]); // Clear questions to show feedback layout
      }
    } catch (err) {
      alert(err.message);
    } finally {
      setEvaluating(false);
    }
  };

  return (
    <div className="space-y-8 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-extrabold text-white flex items-center gap-2">
          <Target className="text-amber-400" size={24} />
          AI Mock Interview
        </h1>
        <p className="text-sm text-slate-400">Test your engineering concepts against specialized AI interview grading panels.</p>
      </div>

      {/* Start setup form */}
      {questions.length === 0 && !feedback && (
        <form onSubmit={handleStart} className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-slate-200">Interview Setup</h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Target Job Title</label>
              <input
                type="text"
                required
                placeholder="e.g. React Developer, Node Engineer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">Experience Tier</label>
              <select
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-slate-200 focus:outline-none focus:border-primary-500"
              >
                <option value="Entry">Entry (0-2 years)</option>
                <option value="Mid">Mid Level (2-5 years)</option>
                <option value="Senior">Senior Level (5+ years)</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 shadow-lg shadow-primary-600/10"
          >
            <Sparkles size={16} className="fill-current" />
            {loading ? 'Initializing Interview Room...' : 'Start Mock Session'}
          </button>
        </form>
      )}

      {/* Interactive questions sequence */}
      {questions.length > 0 && (
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-slate-800">
            <span className="text-xs font-bold text-primary-400">
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className="text-xs text-slate-500 capitalize">
              Role: {jobTitle} &bull; {experienceLevel}
            </span>
          </div>

          <div className="space-y-4">
            <h3 className="text-base font-bold text-white leading-relaxed">
              {questions[currentIdx].question}
            </h3>

            <textarea
              rows={6}
              value={answers[questions[currentIdx].id] || ''}
              onChange={(e) => handleAnswerChange(e.target.value)}
              placeholder="Type your detailed technical explanation here..."
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-200 focus:outline-none focus:border-primary-500 placeholder-slate-600 leading-relaxed"
            />
          </div>

          <div className="flex justify-between items-center pt-4 border-t border-slate-800">
            <button
              onClick={handlePrev}
              disabled={currentIdx === 0}
              className="px-4 py-2 bg-slate-900 border border-slate-800 text-xs font-semibold rounded-lg text-slate-400 hover:text-white transition-all disabled:opacity-30"
            >
              Previous
            </button>

            {currentIdx < questions.length - 1 ? (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-primary-600 hover:bg-primary-500 text-xs font-semibold rounded-lg text-white transition-all"
              >
                Next Question
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={evaluating}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-lg text-white transition-all shadow-md shadow-emerald-600/10"
              >
                {evaluating ? 'Analyzing Answers...' : 'Submit Interview'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* Evaluation Results */}
      {feedback && (
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 text-center space-y-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Evaluation Result</p>
            <div className="text-5xl font-extrabold text-emerald-400">{feedback.overallScore}%</div>
            
            <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed mt-2">
              Well done! You demonstrated strong vocabulary, but could incorporate specific metrics to emphasize impact.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <Star size={14} className="text-emerald-400 fill-current" />
                Strengths Identified
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">{feedback.strengths}</p>
            </div>

            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
              <h4 className="text-xs font-bold text-slate-400 flex items-center gap-1.5">
                <AlertTriangle size={14} className="text-amber-400" />
                Areas for Improvement
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">{feedback.weaknesses}</p>
            </div>
          </div>

          {/* Detailed Question review logs */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <h3 className="text-sm font-bold text-slate-200">Question-by-Question Grading</h3>

            <div className="space-y-6">
              {feedback.detailedAnalysis?.map((item, idx) => (
                <div key={idx} className="pb-6 border-b border-slate-850 last:border-b-0 space-y-2">
                  <div className="flex justify-between items-baseline gap-4">
                    <p className="text-xs font-bold text-slate-200">Q: {item.question}</p>
                    <span className="text-xs font-bold text-primary-400">{item.rating}/10</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                    <span className="font-semibold text-slate-300">Feedback:</span> {item.comments}
                  </p>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={() => setFeedback(null)}
            className="w-full py-3 bg-slate-900 border border-slate-800 hover:bg-slate-850 text-xs font-semibold rounded-xl text-slate-200 hover:text-white transition-all"
          >
            Start Another Mock Session
          </button>
        </div>
      )}
    </div>
  );
}
