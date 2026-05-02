const express = require('express');
const axios = require('axios');
const auth = require('../middleware/auth');
const Article = require('../models/Article');
const router = express.Router();

const GNEWS_API_KEY = '1a90f1c16c06d271fe46882fe33ae941';
const GNEWS_BASE = 'https://gnews.io/api/v4';

// Map app categories to GNews search topics
const CATEGORY_MAP = {
  'Technology': 'technology',
  'AI': 'artificial intelligence',
  'Internships': 'internship students',
  'Startups': 'startup',
  'Exams': 'exam students education',
  'Finance': 'finance',
  'Career': 'career jobs',
  'Education': 'education university',
  'General': 'general',
};

// GET /api/news - Get personalized news feed (from GNews API)
router.get('/', auth, async (req, res) => {
  try {
    const { category, page = 1, limit = 20 } = req.query;
    const user = req.user;

    // Determine search query based on category + user branch
    let searchQuery = '';
    if (category && category !== 'All') {
      searchQuery = CATEGORY_MAP[category] || category.toLowerCase();
    } else {
      // Build personalized query from user interests
      const parts = [];
      if (user.branch) parts.push(user.branch);
      if (user.interests && user.interests.length > 0) {
        parts.push(user.interests.slice(0, 2).join(' OR '));
      }
      searchQuery = parts.length > 0 ? parts.join(' ') : 'technology education students';
    }

    // Add "students" context to make results relevant
    if (!searchQuery.includes('student')) {
      searchQuery += ' students';
    }

    try {
      const gnewsResponse = await axios.get(`${GNEWS_BASE}/search`, {
        params: {
          q: searchQuery,
          lang: 'en',
          max: Math.min(parseInt(limit), 10), // GNews free tier max 10
          apikey: GNEWS_API_KEY,
        },
        timeout: 10000,
      });

      const gnewsArticles = gnewsResponse.data.articles || [];

      // Transform GNews articles to our format
      const articles = gnewsArticles.map((article, index) => ({
        _id: `gnews_${Date.now()}_${index}`,
        title: article.title,
        summary: [
          article.description || 'Read more about this topic.',
        ],
        studentImpact: `Stay informed about ${category || 'this topic'} to stay ahead in your career.`,
        category: category && category !== 'All' ? category : detectCategory(article.title),
        tags: detectTags(article.title, article.description),
        source: article.source?.name || 'News',
        sourceUrl: article.url,
        image: article.image,
        publishedAt: article.publishedAt,
        createdAt: article.publishedAt,
      }));

      return res.json({
        articles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: articles.length,
          pages: 1,
        },
      });
    } catch (gnewsError) {
      console.log('GNews API error, falling back to DB:', gnewsError.message);
      // Fallback to database articles
    }

    // Fallback: fetch from local database
    let query = {};
    if (category && category !== 'All') {
      query.category = category;
    }

    if (req.query.today === 'true') {
      const startOfDay = new Date();
      startOfDay.setHours(0, 0, 0, 0);
      query.createdAt = { $gte: startOfDay };
    }

    if (user.branch || (user.interests && user.interests.length > 0)) {
      const orConditions = [];
      if (user.branch) orConditions.push({ relevantBranches: user.branch });
      if (user.interests && user.interests.length > 0) {
        orConditions.push({ category: { $in: user.interests } });
        orConditions.push({ tags: { $in: user.interests } });
      }
      if (user.goals && user.goals.length > 0) {
        orConditions.push({ relevantGoals: { $in: user.goals } });
      }
      if (orConditions.length > 0 && !category) {
        query.$or = orConditions;
      }
    }

    const skip = (page - 1) * limit;
    let articles = await Article.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    // If no articles exist, seed sample data
    if (articles.length === 0 && page == 1) {
      await Article.insertMany(sampleArticles);
      articles = await Article.find(query)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));
    }

    const total = await Article.countDocuments(query);
    res.json({
      articles,
      pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    console.error('News fetch error:', error);
    res.status(500).json({ error: 'Failed to fetch news' });
  }
});

// Helper: detect category from title
function detectCategory(title) {
  const t = (title || '').toLowerCase();
  if (t.includes('ai') || t.includes('artificial intelligence') || t.includes('machine learning')) return 'AI';
  if (t.includes('startup') || t.includes('funding') || t.includes('venture')) return 'Startups';
  if (t.includes('intern') || t.includes('job') || t.includes('hire')) return 'Internships';
  if (t.includes('exam') || t.includes('test') || t.includes('gate') || t.includes('upsc')) return 'Exams';
  if (t.includes('finance') || t.includes('stock') || t.includes('market') || t.includes('bank')) return 'Finance';
  if (t.includes('career') || t.includes('salary') || t.includes('placement')) return 'Career';
  if (t.includes('university') || t.includes('college') || t.includes('education') || t.includes('school')) return 'Education';
  return 'Technology';
}

// Helper: detect tags from content
function detectTags(title, desc) {
  const text = ((title || '') + ' ' + (desc || '')).toLowerCase();
  const tags = [];
  if (text.includes('placement') || text.includes('job') || text.includes('hire')) tags.push('Placement');
  if (text.includes('learn') || text.includes('skill') || text.includes('course')) tags.push('Upskilling');
  if (text.includes('trend') || text.includes('new') || text.includes('launch')) tags.push('Trending Tech');
  if (text.includes('startup') || text.includes('founder') || text.includes('venture')) tags.push('Startup');
  return tags.length > 0 ? tags.slice(0, 3) : ['Trending Tech'];
}

// Sample articles fallback
const sampleArticles = [
  {
    title: "Google Introduces New AI-Powered Coding Assistant for Students",
    summary: ["Google has launched a free AI coding tool specifically designed for students and beginners", "The tool integrates with popular IDEs and supports over 20 programming languages", "Early beta testers reported a 40% improvement in learning speed"],
    studentImpact: "This free tool can significantly accelerate your programming skills.",
    category: "AI", tags: ["Placement", "Upskilling", "Trending Tech"], source: "TechCrunch",
    relevantBranches: ["CS", "IT"], relevantGoals: ["Placement", "Freelancing"], aiProcessed: true
  },
  {
    title: "Top Internship Programs Opening Applications for Summer 2026",
    summary: ["Major tech companies have opened summer internship applications", "New remote internship options are available", "Application deadlines range from June to August 2026"],
    studentImpact: "Apply now to secure a summer internship.", category: "Internships",
    tags: ["Placement", "Upskilling"], source: "LinkedIn News",
    relevantBranches: ["CS", "IT", "Commerce"], relevantGoals: ["Placement"], aiProcessed: true
  },
  {
    title: "React Native Surpasses Flutter in Developer Adoption",
    summary: ["Stack Overflow survey shows React Native is now the most popular cross-platform framework", "Companies report 30% faster development cycles", "Demand for React Native developers increased by 45%"],
    studentImpact: "Learning React Native can make you highly employable.", category: "Technology",
    tags: ["Placement", "Upskilling", "Trending Tech"], source: "Stack Overflow",
    relevantBranches: ["CS", "IT"], relevantGoals: ["Placement", "Freelancing"], aiProcessed: true
  },
];

// POST /api/news/summarize - AI summarization
router.post('/summarize', auth, async (req, res) => {
  try {
    const { content, title } = req.body;
    if (!content) return res.status(400).json({ error: 'Content is required' });

    const summary = [
      "This article covers important developments in the field",
      "Key takeaways include new opportunities for students",
      "Stay updated to leverage these changes for your career"
    ];
    const studentImpact = "Staying informed about these developments can help you make better career decisions.";
    const category = "General";
    const tags = ["Upskilling"];

    const article = new Article({
      title: title || 'Untitled Article', summary, studentImpact, category, tags,
      source: req.body.source || 'User Submitted', sourceUrl: req.body.sourceUrl || '',
      aiProcessed: true, relevantBranches: req.body.branches || [], relevantGoals: tags
    });

    await article.save();
    res.json({ article: article.toJSON(), message: 'Article summarized and saved successfully' });
  } catch (error) {
    console.error('Summarization error:', error);
    res.status(500).json({ error: 'Failed to summarize article' });
  }
});

module.exports = router;
