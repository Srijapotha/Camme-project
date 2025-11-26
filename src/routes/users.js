const express = require('express');
const auth = require('../middleware/auth');
const { getProfile, updateProfile } = require('../controllers/userController');
const { addSocialLink, removeSocialLink, fetchFollowers } = require('../controllers/socialController');

const router = express.Router();

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', auth, getProfile);

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', auth, updateProfile);

// @route   POST /api/users/social-links
// @desc    Add social media link
// @access  Private
router.post('/social-links', auth, addSocialLink);

// @route   DELETE /api/users/social-links/:platform
// @desc    Remove social media link
// @access  Private
router.delete('/social-links/:platform', auth, removeSocialLink);

// @route   GET /api/users/social-links/fetch-followers
// @desc    Fetch follower counts for all social links
// @access  Private
router.get('/social-links/fetch-followers', auth, fetchFollowers);

module.exports = router;