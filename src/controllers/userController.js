const User = require('../models/User');

const getProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const profileData = {
      userId: user._id,
      username: user.username,
      email: user.email,
      phone: user.phone,
      gender: user.gender,
      isActive: user.isActive,
      lastLogin: user.lastLogin,
      createdAt: user.createdAt,
      socialLinks: user.socialLinks.map(link => ({
        id: link._id,
        platform: link.platform,
        url: link.url,
        followerCount: link.followerCount,
        lastUpdated: link.lastUpdated
      }))
    };

    res.status(200).json(profileData);

  } catch (error) {
    console.error('Get profile error:', error.message);
    next(error);
  }
};

const updateProfile = async (req, res, next) => {
  try {
    const { phone, gender } = req.body;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Update only allowed fields
    if (phone !== undefined) user.phone = phone;
    if (gender !== undefined) user.gender = gender;

    await user.save();

    res.status(200).json({
      message: 'Profile updated successfully',
      user: {
        userId: user._id,
        username: user.username,
        email: user.email,
        phone: user.phone,
        gender: user.gender
      }
    });

  } catch (error) {
    console.error('Update profile error:', error.message);
    next(error);
  }
};

module.exports = {
  getProfile,
  updateProfile
};