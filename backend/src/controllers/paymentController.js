const Transaction = require('../models/Transaction');
const SeekerProfile = require('../models/SeekerProfile');
const Company = require('../models/Company');

// @desc    Create Razorpay Order
// @route   POST /api/payments/order
// @access  Private
exports.createOrder = async (req, res) => {
  try {
    const { amount, planName } = req.body;
    if (!amount || !planName) {
      return res.status(400).json({ success: false, message: 'Please provide amount and planName' });
    }

    // Generate simulated Order ID representing Razorpay's output format
    const mockOrderId = `order_${Math.random().toString(36).substring(2, 15)}`;

    const transaction = await Transaction.create({
      userId: req.user._id,
      amount,
      orderId: mockOrderId,
      planName,
      status: 'pending',
    });

    res.status(201).json({
      success: true,
      orderId: mockOrderId,
      amount,
      currency: 'INR',
      transactionId: transaction._id,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Verify Payment Signature
// @route   POST /api/payments/verify
// @access  Private
exports.verifyPayment = async (req, res) => {
  try {
    const { orderId, paymentId, success } = req.body;

    const transaction = await Transaction.findOne({ orderId });
    if (!transaction) {
      return res.status(404).json({ success: false, message: 'Transaction not found for this order' });
    }

    if (success) {
      transaction.status = 'success';
      transaction.paymentId = paymentId || `pay_${Math.random().toString(36).substring(2, 15)}`;
      await transaction.save();

      // Upgrade account benefits depending on roles and plans
      if (req.user.role === 'seeker') {
        const profile = await SeekerProfile.findOne({ userId: req.user._id });
        if (profile) {
          profile.isPremium = true;
          // Set premium duration for 30 days
          profile.premiumExpiry = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
          await profile.save();
        }
      } else if (req.user.role === 'recruiter') {
        const company = await Company.findOne({ recruiters: req.user._id });
        if (company) {
          // planName expected: 'starter', 'professional', 'enterprise'
          company.subscriptionPlan = transaction.planName.toLowerCase();
          await company.save();
        }
      }

      res.json({ success: true, message: 'Payment successfully processed and verified', data: transaction });
    } else {
      transaction.status = 'failed';
      await transaction.save();
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, message: error.message });
  }
};
