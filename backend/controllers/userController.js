const User = require('../models/User');

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    const { name, email, currency, monthlyIncomeGoal, themePreference, occupation } = req.body;

    if (name !== undefined) user.name = name.trim();
    if (email !== undefined && email.toLowerCase().trim() !== user.email) {
      const exists = await User.findOne({ email: email.toLowerCase().trim() });
      if (exists) {
        res.status(400);
        throw new Error('Email is already in use by another account');
      }
      user.email = email.toLowerCase().trim();
    }
    if (currency !== undefined) user.currency = currency;
    if (monthlyIncomeGoal !== undefined) user.monthlyIncomeGoal = Number(monthlyIncomeGoal) || 0;
    if (themePreference !== undefined) user.themePreference = themePreference;
    if (occupation !== undefined) user.occupation = occupation.trim();

    const updated = await user.save();

    res.status(200).json({
      success: true,
      user: {
        id: updated._id,
        name: updated.name,
        email: updated.email,
        currency: updated.currency,
        monthlyIncomeGoal: updated.monthlyIncomeGoal,
        themePreference: updated.themePreference,
        occupation: updated.occupation,
        createdAt: updated.createdAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Change user password
// @route   PUT /api/users/password
// @access  Private
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      res.status(400);
      throw new Error('Please provide current password and new password');
    }

    if (newPassword.length < 6) {
      res.status(400);
      throw new Error('New password must be at least 6 characters');
    }

    const user = await User.findById(req.user._id).select('+password');
    if (!user || !(await user.matchPassword(currentPassword))) {
      res.status(401);
      throw new Error('Current password is incorrect');
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = { updateProfile, changePassword };
