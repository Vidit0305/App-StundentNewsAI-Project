const express = require('express');
const bcrypt = require('bcryptjs');
const auth = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// GET /api/user/profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedArticles');
    res.json({ user: user.toJSON() });
  } catch (error) {
    console.error('Profile fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
});

// PUT /api/user/update-profile
router.put('/update-profile', auth, async (req, res) => {
  try {
    const { name, branch, interests, goals, onboardingComplete } = req.body;
    const updateData = {};

    if (name !== undefined) updateData.name = name;
    if (branch !== undefined) updateData.branch = branch;
    if (interests !== undefined) updateData.interests = interests;
    if (goals !== undefined) updateData.goals = goals;
    if (onboardingComplete !== undefined) updateData.onboardingComplete = onboardingComplete;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $set: updateData },
      { new: true }
    );

    res.json({ message: 'Profile updated successfully', user: user.toJSON() });
  } catch (error) {
    console.error('Profile update error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

// POST /api/user/change-password
router.post('/change-password', auth, async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new passwords are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(currentPassword);

    if (!isMatch) {
      return res.status(401).json({ error: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Password change error:', error);
    res.status(500).json({ error: 'Failed to change password' });
  }
});

// DELETE /api/user/delete-account
router.delete('/delete-account', auth, async (req, res) => {
  try {
    const { password } = req.body;

    if (!password) {
      return res.status(400).json({ error: 'Password is required to delete account' });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await user.comparePassword(password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Incorrect password' });
    }

    await User.findByIdAndDelete(req.user._id);
    res.json({ message: 'Account deleted successfully' });
  } catch (error) {
    console.error('Account deletion error:', error);
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// POST /api/user/save-article
router.post('/save-article', auth, async (req, res) => {
  try {
    const { articleId, articleData } = req.body;
    const user = await User.findById(req.user._id);

    let dbArticleId = articleId;

    // If articleData is provided (GNews article), create it in DB first
    if (articleData && (!articleId || articleId.startsWith('gnews_'))) {
      const Article = require('../models/Article');
      // Check if we already saved this article by title
      let existing = await Article.findOne({ title: articleData.title });
      if (!existing) {
        const validCategories = ['Technology', 'Internships', 'Startups', 'Exams', 'AI', 'Finance', 'Career', 'Education', 'General'];
        existing = await Article.create({
          title: articleData.title,
          summary: articleData.summary || ['Read more about this topic.'],
          studentImpact: articleData.studentImpact || '',
          category: validCategories.includes(articleData.category) ? articleData.category : 'General',
          tags: articleData.tags || [],
          source: articleData.source || 'News',
          sourceUrl: articleData.sourceUrl || '',
          aiProcessed: true,
        });
      }
      dbArticleId = existing._id.toString();
    }

    const alreadySaved = user.savedArticles.includes(dbArticleId);
    if (alreadySaved) {
      user.savedArticles = user.savedArticles.filter(id => id.toString() !== dbArticleId);
      await user.save();
      return res.json({ message: 'Article removed from saved', saved: false, articleId: dbArticleId });
    }

    user.savedArticles.push(dbArticleId);
    await user.save();
    res.json({ message: 'Article saved successfully', saved: true, articleId: dbArticleId });
  } catch (error) {
    console.error('Save article error:', error);
    res.status(500).json({ error: 'Failed to save article' });
  }
});

// POST /api/user/reading-history
router.post('/reading-history', auth, async (req, res) => {
  try {
    const { articleId } = req.body;
    const user = await User.findById(req.user._id);

    user.readingHistory.push({ articleId, readAt: new Date() });
    // Keep only last 100 entries
    if (user.readingHistory.length > 100) {
      user.readingHistory = user.readingHistory.slice(-100);
    }
    await user.save();

    res.json({ message: 'Reading history updated' });
  } catch (error) {
    console.error('Reading history error:', error);
    res.status(500).json({ error: 'Failed to update reading history' });
  }
});

// GET /api/user/saved-articles
router.get('/saved-articles', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('savedArticles');
    res.json({ articles: user.savedArticles || [] });
  } catch (error) {
    console.error('Saved articles fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch saved articles' });
  }
});

module.exports = router;
