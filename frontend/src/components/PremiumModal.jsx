import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { api } from '../services/api';
import { authSuccess } from '../redux/slices/authSlice';
import { X, Sparkles, Check, CreditCard, Lock, ShieldCheck } from 'lucide-react';

export default function PremiumModal({ isOpen, onClose }) {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handlePurchase = async (planName, amount) => {
    try {
      setLoading(true);
      // 1. Create order in backend
      const orderRes = await api.createPaymentOrder(amount, planName);
      
      // 2. Simulate Razorpay payment popup delay
      setTimeout(async () => {
        try {
          // 3. Verify payment signature in backend
          const verifyRes = await api.verifyPaymentSignature(orderRes.orderId, `pay_mock_${Date.now()}`, true);
          if (verifyRes.success) {
            setSuccess(true);
            // Update local user state if changed
            const meRes = await api.getMe();
            if (meRes.success) {
              dispatch(authSuccess({
                token: localStorage.getItem('token'),
                ...meRes.data
              }));
            }
          }
        } catch (err) {
          alert('Verification failed: ' + err.message);
        } finally {
          setLoading(false);
        }
      }, 1500);

    } catch (error) {
      alert('Order generation failed: ' + error.message);
      setLoading(false);
    }
  };

  const candidatePlans = [
    {
      name: 'Seeker Premium',
      price: 499,
      features: [
        'AI-Powered ATS Score check',
        'Deep Resume Keyword analysis feedback',
        'AI Mock Interview grading system',
        'Unlimited AI Career Roadmaps',
        'Profile highlighted to active recruiters',
      ]
    }
  ];

  const recruiterPlans = [
    { name: 'Starter', price: 2999, features: ['Post up to 5 jobs', 'Search candidate database', 'Basic applicant tracking'] },
    { name: 'Professional', price: 7999, features: ['Post up to 25 jobs', 'Bulk candidates resume downloads', 'AI Questions generator integration', 'Candidate chat access'] },
    { name: 'Enterprise', price: 19999, features: ['Unlimited job postings', 'Dedicated agency sub-accounts', 'Advanced hiring funnel analytics', '24/7 Premium support portal'] },
  ];

  const plans = user?.role === 'recruiter' ? recruiterPlans : candidatePlans;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-3xl rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-2xl">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors"
        >
          <X size={20} />
        </button>

        {success ? (
          <div className="text-center py-12 space-y-4">
            <div className="mx-auto w-16 h-16 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center border border-emerald-500/20">
              <ShieldCheck size={36} />
            </div>
            <h3 className="text-2xl font-bold text-white">Upgrade Successful!</h3>
            <p className="text-sm text-slate-400 max-w-md mx-auto">
              Your account has been upgraded successfully. You now have full access to all premium features and analytics.
            </p>
            <button
              onClick={() => {
                setSuccess(false);
                onClose();
              }}
              className="mt-6 px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white text-sm font-semibold rounded-xl transition-all"
            >
              Continue
            </button>
          </div>
        ) : (
          <div>
            <div className="text-center mb-8">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 mb-3">
                <Sparkles size={12} className="fill-current" />
                Premium Plans
              </span>
              <h2 className="text-2xl font-extrabold text-white">
                Unlock HireVerse Core Capabilities
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Select a package to elevate your hiring operations or job search matches.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 mt-6 max-h-[400px] overflow-y-auto pr-2">
              {plans.map((plan) => (
                <div
                  key={plan.name}
                  className="rounded-xl border border-slate-800 bg-slate-950 p-6 flex flex-col justify-between hover:border-slate-700 transition-colors"
                >
                  <div>
                    <h3 className="text-lg font-bold text-slate-100">{plan.name}</h3>
                    <div className="mt-2 flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-white">₹{plan.price}</span>
                      <span className="text-xs text-slate-400">/month</span>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-start gap-2 text-xs text-slate-300">
                          <Check size={14} className="text-primary-400 mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    onClick={() => handlePurchase(plan.name, plan.price)}
                    disabled={loading}
                    className="mt-8 w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold bg-primary-600 hover:bg-primary-500 text-white transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-600/10"
                  >
                    <CreditCard size={16} />
                    {loading ? 'Processing Transaction...' : `Buy Plan`}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-8 border-t border-slate-800 pt-4 flex items-center justify-between text-[10px] text-slate-400">
              <span className="flex items-center gap-1">
                <Lock size={10} /> Secure Razorpay Gateway integration
              </span>
              <span>Cancel subscription plan at any time</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
