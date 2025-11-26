const axios = require('axios');

class SocialMediaService {
  
  async getYouTubeSubscribers(channelUrl) {
    try {
      const channelId = this.extractYouTubeChannelId(channelUrl);
      
      if (!process.env.YOUTUBE_API_KEY) {
        throw new Error('YouTube API key not configured');
      }
      
      const response = await axios.get(
        'https://www.googleapis.com/youtube/v3/channels',
        {
          params: {
            part: 'statistics',
            id: channelId,
            key: process.env.YOUTUBE_API_KEY
          },
          timeout: 10000
        }
      );

      if (response.data.items && response.data.items.length > 0) {
        const stats = response.data.items[0].statistics;
        return parseInt(stats.subscriberCount) || 0;
      }
      return 0;
    } catch (error) {
      console.error('YouTube API Error:', error.response?.data || error.message);
      
      if (error.response?.status === 403) {
        throw new Error('YouTube API quota exceeded or invalid API key');
      }
      if (error.response?.status === 404) {
        throw new Error('YouTube channel not found');
      }
      
      throw new Error('Failed to fetch YouTube subscribers');
    }
  }

  async getInstagramFollowers(profileUrl) {
    try {
      const username = this.extractInstagramUsername(profileUrl);
      
      if (!process.env.INSTAGRAM_ACCESS_TOKEN) {
        throw new Error('Instagram access token not configured');
      }
      
      // Note: Instagram Graph API requires business accounts
      // This is a simplified example - actual implementation depends on your Instagram app setup
      const response = await axios.get(
        `https://graph.instagram.com/v18.0/me`,
        {
          params: {
            fields: 'followers_count',
            access_token: process.env.INSTAGRAM_ACCESS_TOKEN
          },
          timeout: 10000
        }
      );

      return response.data.followers_count || 0;
    } catch (error) {
      console.error('Instagram API Error:', error.response?.data || error.message);
      
      if (error.response?.status === 400) {
        throw new Error('Invalid Instagram access token');
      }
      
      throw new Error('Failed to fetch Instagram followers');
    }
  }

  async getFacebookFollowers(pageUrl) {
    try {
      const pageId = this.extractFacebookPageId(pageUrl);
      
      if (!process.env.FACEBOOK_ACCESS_TOKEN) {
        throw new Error('Facebook access token not configured');
      }
      
      const response = await axios.get(
        `https://graph.facebook.com/v18.0/${pageId}`,
        {
          params: {
            fields: 'followers_count',
            access_token: process.env.FACEBOOK_ACCESS_TOKEN
          },
          timeout: 10000
        }
      );

      return response.data.followers_count || 0;
    } catch (error) {
      console.error('Facebook API Error:', error.response?.data || error.message);
      
      if (error.response?.status === 400) {
        throw new Error('Invalid Facebook access token or page');
      }
      
      throw new Error('Failed to fetch Facebook followers');
    }
  }

  async getSnapchatFriends(profileUrl) {
    try {
      // Snapchat API is more restrictive and requires special approval
      // This is a placeholder implementation
      console.log('Snapchat API integration requires special approval');
      
      // For demo purposes, return a random number
      return Math.floor(Math.random() * 1000);
    } catch (error) {
      console.error('Snapchat API Error:', error.message);
      throw new Error('Snapchat API not fully implemented');
    }
  }

  extractYouTubeChannelId(url) {
    const patterns = [
      /youtube\.com\/channel\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/user\/([a-zA-Z0-9_-]+)/,
      /youtube\.com\/c\/([a-zA-Z0-9_-]+)/
    ];
    
    for (const pattern of patterns) {
      const match = url.match(pattern);
      if (match) return match[1];
    }
    
    throw new Error('Invalid YouTube URL format');
  }

  extractInstagramUsername(url) {
    const match = url.match(/instagram\.com\/([a-zA-Z0-9_.]+)/);
    if (match) return match[1];
    throw new Error('Invalid Instagram URL format');
  }

  extractFacebookPageId(url) {
    const match = url.match(/facebook\.com\/([a-zA-Z0-9.]+)/);
    if (match) return match[1];
    throw new Error('Invalid Facebook URL format');
  }

  async fetchFollowerCount(platform, url) {
    const methods = {
      youtube: this.getYouTubeSubscribers.bind(this),
      instagram: this.getInstagramFollowers.bind(this),
      facebook: this.getFacebookFollowers.bind(this),
      snapchat: this.getSnapchatFriends.bind(this)
    };

    const method = methods[platform];
    if (!method) {
      throw new Error(`Unsupported platform: ${platform}`);
    }

    return await method(url);
  }
}

module.exports = new SocialMediaService();