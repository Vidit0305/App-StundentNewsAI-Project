const express = require('express');
const auth = require('../middleware/auth');
const { OpenAI } = require('openai');
const Article = require('../models/Article');
const router = express.Router();

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

// POST /api/ai/chat - AI Assistant chat
router.post('/chat', auth, async (req, res) => {
  try {
    const { message } = req.body;
    const user = req.user;

    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const userContext = `The user is a college student studying ${user.branch || 'general subjects'}. Their interests include: ${user.interests?.join(', ') || 'various topics'}. Their goals are: ${user.goals?.join(', ') || 'career growth'}.`;

    let reply;

    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are StudentAI, a helpful AI assistant specifically designed for college students. You provide personalized advice on academics, career, technology, internships, and skill development. Keep responses concise, actionable, and encouraging. Never use emojis. ${userContext}`
          },
          {
            role: 'user',
            content: message
          }
        ],
        temperature: 0.8,
        max_tokens: 600
      });

      reply = completion.choices[0].message.content;
    } catch (aiError) {
      // Comprehensive intelligent fallback system
      reply = generateSmartResponse(message, user);
    }

    res.json({ reply });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({ error: 'Failed to process your message' });
  }
});

// Comprehensive smart response generator
function generateSmartResponse(message, user) {
  const lowerMessage = message.toLowerCase().trim();
  const userName = user.name?.split(' ')[0] || 'there';
  const branch = user.branch || 'your field';
  const interests = user.interests?.join(', ') || 'technology and career development';
  const goals = user.goals?.join(', ') || 'career growth';

  // --- GREETINGS ---
  if (/^(hi|hello|hey|hii+|hola|greetings|good\s*(morning|afternoon|evening|night)|what'?s?\s*up|yo|howdy|sup)\b/i.test(lowerMessage)) {
    const greetings = [
      `Hello ${userName}! Great to see you here. I'm your StudentAI assistant, and I'm ready to help you with anything related to your academic and career journey.\n\nHere are some things I can help you with:\n\n1. Career advice and placement preparation\n2. Skill recommendations based on current trends\n3. Study tips and time management strategies\n4. Internship and job search guidance\n5. Technology and tool recommendations\n\nWhat would you like to explore today?`,
      `Hey ${userName}! Welcome back. I'm here to help you succeed in your ${branch} journey.\n\nI can assist you with:\n- Learning new skills relevant to ${interests}\n- Preparing for placements and interviews\n- Finding internship opportunities\n- Managing your academic workload\n- Staying updated with industry trends\n\nHow can I help you today?`,
      `Hi ${userName}! Good to connect with you. As a ${branch} student with interests in ${interests}, there is a lot we can work on together.\n\nFeel free to ask me about:\n- What skills to learn this week\n- Resume and portfolio tips\n- Current industry trends\n- Study strategies for exams\n- Career path guidance\n\nWhat's on your mind?`
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  // --- THANK YOU ---
  if (/\b(thanks?|thank\s*you|thx|appreciate|grateful)\b/i.test(lowerMessage)) {
    const thanks = [
      `You're welcome, ${userName}! I'm always here to help. Feel free to ask me anything else about your studies, career, or any other topic. Keep pushing forward - you're doing great!`,
      `Happy to help, ${userName}! Remember, consistent effort leads to great results. Don't hesitate to come back whenever you need guidance on your academic or career journey.`,
      `Glad I could help! If you have more questions about ${interests} or anything else, I'm just a message away. Keep up the excellent work, ${userName}!`
    ];
    return thanks[Math.floor(Math.random() * thanks.length)];
  }

  // --- WHO ARE YOU / WHAT CAN YOU DO ---
  if (/\b(who\s*(are|r)\s*you|what\s*(are|r)\s*you|your\s*name|what\s*can\s*you\s*do|what\s*do\s*you\s*do|introduce|about\s*you)\b/i.test(lowerMessage)) {
    return `I'm StudentAI, your personalized AI assistant designed specifically for college students like you. Here's what I can help you with:\n\n1. Career Guidance - Placement preparation, interview tips, resume building\n2. Skill Development - Recommending skills based on industry trends and your interests (${interests})\n3. Academic Support - Study strategies, exam preparation, time management\n4. Internship Search - Finding opportunities, application tips, portfolio building\n5. Industry Insights - Latest trends in technology, AI, startups, and more\n6. Goal Planning - Creating actionable plans to achieve your goals (${goals})\n\nI personalize all my advice based on your profile as a ${branch} student. What would you like to explore?`;
  }

  // --- HOW ARE YOU ---
  if (/\b(how\s*(are|r)\s*you|how\s*(do|r)\s*you\s*do|how'?s?\s*it\s*going|how\s*have\s*you\s*been)\b/i.test(lowerMessage)) {
    return `I'm doing great, thank you for asking, ${userName}! I'm always ready and energized to help students like you succeed.\n\nMore importantly, how are YOU doing? Is there anything specific I can help you with today? Whether it's about your studies, career planning, or just brainstorming ideas - I'm all ears!`;
  }

  // --- HELP / WHAT CAN I ASK ---
  if (/\b(help|what\s*can\s*i\s*ask|menu|options|commands|features)\b/i.test(lowerMessage)) {
    return `Here's everything I can help you with, ${userName}:\n\n1. Skills & Learning\n   - "What should I learn this week?"\n   - "Best programming languages for 2026"\n   - "Free courses recommendations"\n\n2. Career & Placements\n   - "How to prepare for placements?"\n   - "Resume tips"\n   - "Interview preparation guide"\n\n3. Internships & Jobs\n   - "Tips for getting an internship"\n   - "Best platforms for student jobs"\n   - "Freelancing guide"\n\n4. Academics\n   - "Study tips for exams"\n   - "Time management strategies"\n   - "How to improve GPA"\n\n5. Technology & Tools\n   - "Best AI tools for students"\n   - "Useful developer tools"\n   - "Productivity apps"\n\n6. Personal Growth\n   - "How to stay motivated"\n   - "Stress management tips"\n   - "Building confidence"\n\nJust type your question and I'll provide personalized advice!`;
  }

  // --- SKILLS & LEARNING ---
  if (/\b(learn|skill|course|certification|upskill|tutorial|training|study\s*material|resource)\b/i.test(lowerMessage)) {
    return generateSkillAdvice(user);
  }

  // --- INTERNSHIP & JOB ---
  if (/\b(intern|job|placement|recruit|hire|hiring|career|employ|work|company|compan(y|ies))\b/i.test(lowerMessage)) {
    return generateCareerAdvice(user);
  }

  // --- RESUME / CV / PORTFOLIO ---
  if (/\b(resume|cv|portfolio|cover\s*letter|linkedin|profile)\b/i.test(lowerMessage)) {
    return `Here are actionable resume and portfolio tips for you, ${userName}:\n\n1. Resume Structure\n   - Keep it to 1 page as a student\n   - Use a clean, professional template\n   - Lead with education, then projects, skills, and experience\n\n2. Must-Have Sections\n   - Contact information and LinkedIn profile\n   - Education with relevant coursework\n   - 2-3 strong projects with quantifiable results\n   - Technical skills categorized by proficiency\n   - Certifications and achievements\n\n3. Portfolio Tips\n   - Host projects on GitHub with clear README files\n   - Create a personal website to showcase your work\n   - Include live demos where possible\n   - Write about your project process, not just the result\n\n4. LinkedIn Optimization\n   - Use a professional photo and compelling headline\n   - Write a summary highlighting your goals in ${goals}\n   - Request recommendations from professors and peers\n   - Share relevant content about ${interests}\n\n5. Common Mistakes to Avoid\n   - Generic objective statements\n   - Listing every technology you have touched\n   - Ignoring ATS-friendly formatting\n   - Not tailoring your resume for each application\n\nWould you like specific advice for any of these areas?`;
  }

  // --- AI & TOOLS ---
  if (/\b(ai\b|artificial\s*intelligence|tool|app|software|platform|chatgpt|copilot|notion|figma)\b/i.test(lowerMessage)) {
    return generateToolAdvice(user);
  }

  // --- EXAM & STUDY ---
  if (/\b(exam|test|study|prepare|preparation|gpa|grade|marks|score|gate|cat|gre|gmat)\b/i.test(lowerMessage)) {
    return generateStudyAdvice(user);
  }

  // --- TIME MANAGEMENT ---
  if (/\b(time\s*manag|schedule|routine|productive|productivity|procrastinat|organiz|planning|priorit)\b/i.test(lowerMessage)) {
    return `Here are proven time management strategies for ${branch} students:\n\n1. The Eisenhower Matrix\n   - Urgent + Important: Do first (deadlines, exams)\n   - Important + Not Urgent: Schedule (skill building, projects)\n   - Urgent + Not Important: Delegate or batch\n   - Neither: Eliminate\n\n2. Time Blocking Method\n   - Dedicate 2-3 hour blocks for deep work (studying, coding)\n   - Use 30-minute blocks for emails, messages, and admin tasks\n   - Protect your peak productivity hours\n\n3. The 2-Minute Rule\n   - If a task takes less than 2 minutes, do it immediately\n   - This prevents small tasks from piling up\n\n4. Weekly Planning\n   - Sunday evening: Plan your entire week\n   - Identify your top 3 priorities for each day\n   - Schedule time for ${interests} learning\n   - Include breaks and leisure activities\n\n5. Tools That Help\n   - Notion or Todoist for task management\n   - Google Calendar for time blocking\n   - Forest app for focused study sessions\n   - Pomodoro timer (25 min work, 5 min break)\n\n6. Energy Management\n   - Do creative and analytical work during peak hours\n   - Save routine tasks for low-energy periods\n   - Get 7-8 hours of sleep for optimal performance\n\nWhich area would you like to dive deeper into?`;
  }

  // --- MOTIVATION & STRESS ---
  if (/\b(motivat|stress|anxiety|overwhelm|burnout|depress|mental\s*health|confidence|fear|worry|nervous|sad|tired|exhaust)\b/i.test(lowerMessage)) {
    return `${userName}, your mental well-being is important. Here are some strategies that can help:\n\n1. Perspective Shift\n   - Remember that every expert was once a beginner\n   - Progress is not always linear, and setbacks are part of growth\n   - Compare yourself only to who you were yesterday\n\n2. Stress Management\n   - Break overwhelming tasks into small, manageable steps\n   - Practice the 4-7-8 breathing technique when anxious\n   - Regular exercise (even a 20-minute walk) reduces stress hormones\n   - Maintain a consistent sleep schedule\n\n3. Building Confidence\n   - Celebrate small wins and track your progress\n   - Keep a "done list" alongside your to-do list\n   - Volunteer to present or lead in low-stakes situations\n   - Prepare thoroughly - confidence comes from competence\n\n4. Staying Motivated\n   - Connect your daily tasks to your bigger goals (${goals})\n   - Find an accountability partner or study group\n   - Reward yourself after completing milestones\n   - Follow inspiring people in ${interests}\n\n5. When to Seek Help\n   - Talk to your college counselor if stress persists\n   - Reach out to friends, family, or mentors\n   - Use mental health resources available at your institution\n\nRemember: Taking care of yourself is not a luxury, it is a necessity. You are capable of achieving great things. Would you like to talk about anything specific?`;
  }

  // --- FREELANCING ---
  if (/\b(freelanc|fiverr|upwork|gig|side\s*hustle|earn|money|income|passive)\b/i.test(lowerMessage)) {
    return `Great question, ${userName}! Here's a comprehensive freelancing guide for students:\n\n1. Best Platforms to Start\n   - Fiverr: Great for beginners, set your own packages\n   - Upwork: Higher-quality clients, hourly or fixed projects\n   - Toptal: For experienced developers (higher pay)\n   - LinkedIn: Direct client outreach\n\n2. In-Demand Student Services\n   - Web development and mobile apps\n   - Content writing and copywriting\n   - Graphic design and UI/UX\n   - Video editing and social media management\n   - Data analysis and Excel automation\n\n3. Getting Your First Client\n   - Create a strong portfolio with 3-5 sample projects\n   - Start with competitive pricing to build reviews\n   - Write personalized proposals (not templates)\n   - Deliver exceptional quality and communicate proactively\n\n4. Balancing with Studies\n   - Take on 1-2 projects at a time initially\n   - Set clear boundaries and availability hours\n   - Use weekends for freelance work\n   - Prioritize academics during exam periods\n\n5. Income Expectations\n   - Beginners: $200-500/month\n   - Intermediate (6 months): $500-1500/month\n   - Experienced (1+ year): $1500-3000+/month\n\nWould you like advice on a specific freelancing area?`;
  }

  // --- CODING / PROGRAMMING ---
  if (/\b(code|coding|program|develop|python|java|javascript|react|web\s*dev|app\s*dev|project|build|create|debug|error|bug)\b/i.test(lowerMessage)) {
    return `Here's personalized coding advice for you, ${userName}:\n\n1. Recommended Learning Path for ${branch} Students\n   - Start with Python or JavaScript as your first language\n   - Build fundamentals: variables, loops, functions, OOP\n   - Move to data structures and algorithms\n   - Learn a framework (React, Django, or similar)\n\n2. Project Ideas to Stand Out\n   - A personal portfolio website with blog\n   - A full-stack CRUD application\n   - An API integration project (weather, news, etc.)\n   - A mobile app using React Native or Flutter\n   - An automation script that solves a real problem\n\n3. Best Free Resources\n   - freeCodeCamp: Full courses with certifications\n   - The Odin Project: Web development path\n   - CS50 (Harvard): Computer science fundamentals\n   - LeetCode: Algorithm practice for interviews\n   - YouTube: Traversy Media, Fireship, Web Dev Simplified\n\n4. Tips for Faster Learning\n   - Code every day, even if just for 30 minutes\n   - Build projects, not just follow tutorials\n   - Read other people's code on GitHub\n   - Join coding communities (Discord, Reddit)\n   - Contribute to open source projects\n\n5. Common Debugging Strategies\n   - Read the error message carefully (it usually tells you the issue)\n   - Use console.log or print statements liberally\n   - Break the problem into smaller parts\n   - Search Stack Overflow with the exact error message\n   - Take a break and come back with fresh eyes\n\nWhat specific aspect of coding would you like to explore?`;
  }

  // --- INTERVIEW PREP ---
  if (/\b(interview|hr\s*round|technical\s*round|aptitude|behavioral|dsa|leetcode|hackerrank|competitive\s*programming)\b/i.test(lowerMessage)) {
    return `Here's a comprehensive interview preparation guide, ${userName}:\n\n1. Technical Preparation\n   - Master data structures: arrays, linked lists, trees, graphs, hash maps\n   - Practice 2-3 coding problems daily on LeetCode\n   - Focus on patterns: two pointers, sliding window, BFS/DFS, dynamic programming\n   - Understand time and space complexity analysis\n\n2. System Design (for senior roles)\n   - Learn basics of scalability, load balancing, caching\n   - Study common architectures: microservices, REST APIs\n   - Practice designing: URL shortener, chat app, news feed\n\n3. Behavioral Questions\n   - Use the STAR method (Situation, Task, Action, Result)\n   - Prepare stories about teamwork, leadership, conflict resolution\n   - Research the company culture and values\n   - Have thoughtful questions ready for the interviewer\n\n4. HR Round Tips\n   - Know your resume inside out\n   - Prepare a strong "Tell me about yourself" (60-90 seconds)\n   - Research salary ranges for your role and location\n   - Express genuine interest in the company and role\n\n5. Week Before the Interview\n   - Review your projects and be ready to explain decisions\n   - Do a mock interview with a friend or mentor\n   - Prepare your environment (for virtual interviews)\n   - Get adequate sleep and stay hydrated\n\nWould you like to practice with some mock interview questions?`;
  }

  // --- STARTUP ---
  if (/\b(startup|entrepreneur|business|idea|found|venture|pitch|investor|mvp)\b/i.test(lowerMessage)) {
    return `Exciting that you're interested in startups, ${userName}! Here's a roadmap:\n\n1. Validating Your Idea\n   - Talk to at least 20 potential users before building\n   - Identify a real pain point, not just a cool technology\n   - Research existing solutions and find your differentiator\n   - Create a one-page business model canvas\n\n2. Building Your MVP\n   - Start with the simplest version that delivers value\n   - Use no-code tools for quick validation (Bubble, Webflow)\n   - Focus on one core feature, not many mediocre ones\n   - Get feedback early and iterate fast\n\n3. Resources for Student Entrepreneurs\n   - College incubators and entrepreneurship cells\n   - Government schemes: Startup India, MUDRA loans\n   - Competitions: Smart India Hackathon, E-Cell events\n   - Accelerators: Y Combinator, Techstars, 500 Global\n\n4. Building Your Team\n   - Find co-founders with complementary skills\n   - Look in college clubs, hackathons, and online communities\n   - Consider: technical, business, and design perspectives\n\n5. Funding Options\n   - Bootstrapping with freelance income\n   - College pitch competitions\n   - Angel investors and micro-VCs\n   - Government grants for student startups\n\nWhat stage are you at with your startup journey?`;
  }

  // --- CATCH-ALL: Intelligent general response ---
  return `That's a great question, ${userName}. While I specialize in academic and career guidance for ${branch} students, let me share some relevant thoughts:\n\nBased on your interests in ${interests} and your goals of ${goals}, here is what I'd recommend:\n\n1. Stay curious and keep learning - the best students are those who explore beyond their curriculum.\n\n2. Build a strong network - connect with peers, seniors, professors, and industry professionals who share your interests.\n\n3. Take action consistently - small daily progress compounds into significant results over time.\n\n4. Balance is key - excel in academics while also developing practical skills through projects and internships.\n\n5. Stay updated - follow industry news and trends relevant to your field to stay ahead.\n\nIs there a specific topic you'd like me to dive deeper into? I can help with:\n- Career planning and placement prep\n- Skill recommendations\n- Study strategies\n- Technology and tool suggestions\n- Personal development advice`;
}

function generateSkillAdvice(user) {
  const branch = user.branch || 'General';
  const skillMap = {
    'CS': 'This week, consider focusing on:\n\n1. Data Structures and Algorithms - Practice at least 3 problems daily on LeetCode or HackerRank.\n\n2. System Design Basics - Understanding how large-scale systems work is crucial for senior roles.\n\n3. Cloud Computing - AWS or Azure fundamentals are highly valued by employers.\n\n4. Version Control with Git - Master branching strategies and collaborative workflows.\n\n5. API Development - RESTful APIs and GraphQL are essential for modern applications.',
    'IT': 'This week, consider focusing on:\n\n1. DevOps Fundamentals - Learn Docker and CI/CD pipelines.\n\n2. Cybersecurity Basics - Understanding security principles is increasingly important.\n\n3. Database Management - Both SQL and NoSQL databases.\n\n4. API Development - RESTful services and GraphQL are in high demand.\n\n5. Cloud Platforms - Get certified in AWS, Azure, or GCP basics.',
    'Commerce': 'This week, consider focusing on:\n\n1. Financial Modeling in Excel - Advanced formulas and data analysis.\n\n2. Tally and Accounting Software - Practical accounting skills.\n\n3. Business Analytics - Learn tools like Power BI or Tableau.\n\n4. GST and Taxation Updates - Stay current with regulatory changes.\n\n5. Digital Marketing - Understanding online business strategies.',
    'Law': 'This week, consider focusing on:\n\n1. Legal Research Tools - Master online legal databases.\n\n2. Contract Drafting - Practice writing clear, enforceable agreements.\n\n3. Moot Court Preparation - Develop oral advocacy skills.\n\n4. Legal Tech - Understand how technology is transforming law practice.\n\n5. Alternative Dispute Resolution - Mediation and arbitration skills.'
  };
  return skillMap[branch] || skillMap['CS'];
}

function generateCareerAdvice(user) {
  return `Here are actionable career steps for this week:\n\n1. Update your LinkedIn profile with recent projects and achievements. Make sure your headline reflects your career goals.\n\n2. Check the latest job postings on company career pages - many have early application deadlines that students miss.\n\n3. Reach out to at least 2 professionals in your desired field for informational interviews. Ask about their career path and advice.\n\n4. Work on a portfolio project that demonstrates practical skills employers look for. Focus on solving a real problem.\n\n5. Research companies that align with your goals (${user.goals?.join(', ') || 'career growth'}) and note their recruitment timelines.\n\n6. Practice mock interviews - both technical and behavioral. Record yourself to identify areas for improvement.\n\n7. Join professional communities on LinkedIn, Discord, or Reddit related to ${user.interests?.join(', ') || 'your interests'}.`;
}

function generateToolAdvice(user) {
  return `Here are powerful tools you should explore:\n\n1. GitHub Copilot - AI-powered code completion that helps you write better code faster. Free for verified students.\n\n2. Notion - Organize your academic notes, project plans, and personal goals in one powerful workspace.\n\n3. Figma - Design UI/UX prototypes even if you are not a designer. Essential for showcasing project ideas.\n\n4. Postman - Test and document APIs for your projects. Industry-standard tool for backend development.\n\n5. ChatGPT - Use AI for research, brainstorming, and learning complex concepts. Great for study assistance.\n\n6. Canva - Create professional presentations, resumes, and social media content without design skills.\n\n7. VS Code with Extensions - Customize your coding environment for maximum productivity.\n\n8. Grammarly - Polish your writing for applications, emails, and academic papers.\n\nEach of these tools has free tiers available for students. Would you like detailed setup guides for any of these?`;
}

function generateStudyAdvice(user) {
  return `Here are effective study strategies for ${user.branch || 'your'} exams:\n\n1. Active Recall - Test yourself instead of passively re-reading notes. Create flashcards or practice questions.\n\n2. Spaced Repetition - Review material at increasing intervals: 1 day, 3 days, 7 days, 14 days.\n\n3. Pomodoro Technique - 25 minutes of focused study followed by 5-minute breaks. Take a longer 15-minute break after 4 cycles.\n\n4. Teach What You Learn - Explaining concepts to others (or even to yourself out loud) solidifies understanding.\n\n5. Practice with Past Papers - Familiarize yourself with exam patterns, question types, and time management.\n\n6. Mind Mapping - Create visual connections between concepts for complex subjects.\n\n7. Environment Matters - Study in a consistent, distraction-free environment. Use apps like Forest to stay focused.\n\n8. Strategic Note-Taking - Use the Cornell method: main notes, key questions, and summary sections.\n\nWould you like tips specific to a particular subject or exam?`;
}

// GET /api/ai/weekly-report - Generate weekly report
router.get('/weekly-report', auth, async (req, res) => {
  try {
    const user = req.user;

    // Get recent articles relevant to user
    let query = {};
    if (user.branch) {
      query.relevantBranches = user.branch;
    }

    const recentArticles = await Article.find(query)
      .sort({ createdAt: -1 })
      .limit(10);

    let report;

    try {
      const articlesSummary = recentArticles.map(a => `- ${a.title} (${a.category})`).join('\n');

      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are StudentAI, generating a weekly report for a college student. Never use emojis. Respond in JSON format.'
          },
          {
            role: 'user',
            content: `Generate a weekly report for a ${user.branch || 'college'} student interested in ${user.interests?.join(', ') || 'technology'} with goals of ${user.goals?.join(', ') || 'career growth'}.

Recent news articles:
${articlesSummary}

Respond in this exact JSON format:
{
  "topNews": [
    {"title": "headline", "summary": "brief summary", "category": "category"}
  ],
  "skillsToLearn": [
    {"skill": "skill name", "reason": "why this week"}
  ],
  "missedOpportunities": [
    {"title": "opportunity", "detail": "what was missed"}
  ]
}

Include exactly 5 top news, 3 skills, and 3 missed opportunities.`
          }
        ],
        temperature: 0.7,
        max_tokens: 1000
      });

      report = JSON.parse(completion.choices[0].message.content);
    } catch (aiError) {
      // Fallback report
      report = generateFallbackReport(user, recentArticles);
    }

    res.json({ report });
  } catch (error) {
    console.error('Weekly report error:', error);
    res.status(500).json({ error: 'Failed to generate weekly report' });
  }
});

function generateFallbackReport(user, articles) {
  const topNews = articles.slice(0, 5).map(a => ({
    title: a.title,
    summary: a.summary?.[0] || 'Important update for students.',
    category: a.category
  }));

  // Pad to 5 if fewer articles
  while (topNews.length < 5) {
    topNews.push({
      title: `Key Update for ${user.branch || 'College'} Students`,
      summary: 'Stay updated with the latest developments in your field.',
      category: 'General'
    });
  }

  const skillsToLearn = [
    { skill: 'Data Analysis', reason: 'Growing demand across all industries this quarter' },
    { skill: 'Communication Skills', reason: 'Essential for interviews and workplace collaboration' },
    { skill: 'Project Management', reason: 'Employers value candidates who can manage deliverables effectively' }
  ];

  const missedOpportunities = [
    { title: 'Google Summer Internship', detail: 'Application deadline was this week - set reminders for next cycle' },
    { title: 'Free AWS Certification Workshop', detail: 'Limited seats filled up quickly - follow their social media for future events' },
    { title: 'College Hackathon', detail: 'Registrations closed - participate in upcoming events listed on Devpost' }
  ];

  return { topNews, skillsToLearn, missedOpportunities };
}

module.exports = router;
