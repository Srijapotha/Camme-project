const User = require('../models/User');
const socialMediaService = require('../services/socialMediaService');
const { socialLinkSchema, validatePlatformUrl } = require('../utils/validators');

const addSocialLink = async (req, res, next) => {
  try {
    // Validate input
    const { error, value } = socialLinkSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ 
        error: 'Validation Error', 
        details: error.details.map(d => d.message) 
      });
    }

    const { platform, url, email } = value;

    // Validate platform-specific URL format
    if (!validatePlatformUrl(platform, url)) {
      return res.status(400).json({ 
        error: `Invalid ${platform} URL format` 
      });
    }

    // Find user
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if platform already exists
    const existingLink = user.socialLinks.find(link => link.platform === platform);
    if (existingLink) {
      return res.status(400).json({ 
        error: `${platform.charAt(0).toUpperCase() + platform.slice(1)} link already exists` 
      });
    }

    // Add social link
    const newLink = {
      platform,
      url,
      email,
      followerCount: 0,
      lastUpdated: new Date()
    };

    user.socialLinks.push(newLink);
    await user.save();

    const addedLink = user.socialLinks[user.socialLinks.length - 1];

    console.log(`✅ Social link added: ${platform} for user ${user.email}`);

    res.status(200).json({
      message: 'Social link added successfully',
      linkId: addedLink._id,
      link: {
        platform: addedLink.platform,
        url: addedLink.url,
        followerCount: addedLink.followerCount,
        lastUpdated: addedLink.lastUpdated
      }
    });

  } catch (error) {
    console.error('Add social link error:', error.message);
    next(error);
  }
};

const removeSocialLink = async (req, res, next) => {
  try {
    const { platform } = req.params;
    
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    const linkIndex = user.socialLinks.findIndex(link => link.platform === platform);
    if (linkIndex === -1) {
      return res.status(404).json({ error: 'Social link not found' });
    }

    user.socialLinks.splice(linkIndex, 1);
    await user.save();

    console.log(`✅ Social link removed: ${platform} for user ${user.email}`);

    res.status(200).json({
      message: 'Social link removed successfully'
    });

  } catch (error) {
    console.error('Remove social link error:', error.message);
    next(error);
  }
};

const fetchFollowers = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.socialLinks.length === 0) {
      return res.status(400).json({ error: 'No social links found' });
    }

    const results = [];
    const errors = [];

    for (const link of user.socialLinks) {
      try {
        console.log(`🔄 Fetching followers for ${link.platform}...`);
        
        const followerCount = await socialMediaService.fetchFollowerCount(
          link.platform, 
          link.url
        );

        // Update follower count in database
        link.followerCount = followerCount;
        link.lastUpdated = new Date();

        results.push({
          platform: link.platform,
          url: link.url,
          followerCount,
          lastUpdated: link.lastUpdated
        });

        console.log(`✅ ${link.platform}: ${followerCount} followers`);

      } catch (error) {
        console.error(`❌ Error fetching ${link.platform} followers:`, error.message);
        
        errors.push({
          platform: link.platform,
          error: error.message
        });

        results.push({
          platform: link.platform,
          url: link.url,
          followerCount: link.followerCount, // Keep previous count
          lastUpdated: link.lastUpdated,
          error: error.message
        });
      }
    }

    await user.save();

    const response = {
      results,
      summary: {
        total: user.socialLinks.length,
        successful: results.filter(r => !r.error).length,
        failed: errors.length
      }
    };

    if (errors.length > 0) {
      response.errors = errors;
    }

    res.status(200).json(response);

  } catch (error) {
    console.error('Fetch followers error:', error.message);
    next(error);
  }
};

module.exports = {
  addSocialLink,
  removeSocialLink,
  fetchFollowers
};