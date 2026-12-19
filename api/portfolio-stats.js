'use strict';

const fs = require('fs');
const path = require('path');

function safeReadJson(filename, fallback) {
  try {
    const filePath = path.join(__dirname, '..', filename);
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

module.exports = function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const certs = safeReadJson('saqib_certifications.json', []);
  const courses = safeReadJson('courses.json', []);

  const certsByCategory = {};
  for (const cert of certs) {
    const cat = cert.category || 'Other';
    certsByCategory[cat] = (certsByCategory[cat] || 0) + 1;
  }

  const coursesByInstitution = {};
  for (const course of courses) {
    const inst = course.institution || 'Other';
    coursesByInstitution[inst] = (coursesByInstitution[inst] || 0) + 1;
  }

  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
  return res.status(200).json({
    ok: true,
    profile: {
      name: 'Mohd Saqib',
      degrees: [
        'M.Tech Computer Engineering (AI & ML), JMI (2026–2028)',
        'B.Tech Computer Engineering, JMI (2022–2026, CPI 8.39)',
        'BS Data Science & Applications, IIT Madras (2024–2026, 142 Credits in 3 Years)'
      ],
      gateScores: [
        { exam: 'GATE 2025 CS', score: 364, air: 19312, total: 170825 },
        { exam: 'GATE 2026 DA', score: 442, air: 4412, total: 69242 },
        { exam: 'GATE 2026 CS', score: 533, air: 5633, total: 211020 }
      ]
    },
    counts: {
      certifications: certs.length,
      certificationsWithImages: certs.filter((c) => Boolean(c.image)).length,
      certificationsWithVerifyUrl: certs.filter(
        (c) => Boolean(c.verify_url) || /^https?:\/\//i.test(String(c.credential_id || ''))
      ).length,
      coursesCompleted: courses.length,
      nptelCourses: certsByCategory.NPTEL || 0,
      liveProjectDemos: 7
    },
    certsByCategory,
    coursesByInstitution,
    services: {
      youtube: Boolean(process.env.YOUTUBE_API_KEY),
      drive: Boolean(process.env.GOOGLE_DRIVE_API_KEY),
      chat: Boolean(process.env.GEMINI_API_KEY),
      contact: Boolean(process.env.MONGODB_URI),
      judge0: Boolean(process.env.RAPIDAPI_KEY)
    },
    generatedAt: new Date().toISOString()
  });
};
