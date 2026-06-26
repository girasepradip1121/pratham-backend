const express = require('express');
const router = express.Router();
const { Stat, FAQ, ProcessStep, RoadmapStep, PricingPlan, CreatorProfile } = require('../models/CMSModels');
const College = require('../models/College');
const CollegeCutoff = require('../models/CollegeCutoff');
const DropdownMaster = require('../models/DropdownMaster');
const RankPredictorData = require('../models/RankPredictorData');
const { Op } = require('sequelize');
const { sequelize } = require('../config/db');

// Get all CMS data at once
router.get('/cms-data', async (req, res) => {
  try {
    const stats = await Stat.findAll();
    const faqs = await FAQ.findAll();
    const processSteps = await ProcessStep.findAll({ order: [['stepNumber', 'ASC']] });
    const roadmapSteps = await RoadmapStep.findAll();
    const pricingPlans = await PricingPlan.findAll();
    const creatorProfiles = await CreatorProfile.findAll();

    res.json({
      stats,
      faqs,
      processSteps,
      roadmapSteps,
      pricingPlans,
      creatorProfiles
    });
  } catch (error) {
    console.error('Error fetching CMS data:', error);
    res.status(500).json({ error: 'Failed to load content' });
  }
});

// Predict colleges based on rank or percentile
router.get('/predict-colleges', async (req, res) => {
  try {
    const { 
      examType, 
      scoreType, 
      scoreValue, 
      category, 
      gender, 
      branch, 
      location,
      stream,       // PCM or PCB
      admissionType // NEW: 'CET' (FY) | 'Diploma' (DSY/Lateral Entry)
    } = req.query;

    if (!scoreType || !scoreValue || !category) {
      return res.status(400).json({ message: 'Missing required query parameters' });
    }


    let userPercentile = parseFloat(scoreValue);
    if (isNaN(userPercentile)) {
      return res.status(400).json({ message: 'Score must be a valid number' });
    }

    // Convert rank to percentile if needed
    if (scoreType === 'rank') {
      const targetStream = stream || 'PCM';
      const closestRank = await RankPredictorData.findOne({
        where: { stream: targetStream },
        order: [
          [sequelize.literal(`abs(rank - ${userPercentile})`), 'ASC']
        ]
      });
      if (closestRank) {
        userPercentile = closestRank.percentile;
      } else {
        const candidates = targetStream === 'PCM' ? 300000 : 120000;
        userPercentile = Math.max(0, Math.min(100, 100 - (userPercentile / (candidates / 100))));
      }
    }

    // ── Admission-type: resolve examType and score matching ───────────────────
    // Diploma (DSY) students are lateral-entry admitted via diploma %;
    // they see DSY/lateral-entry cutoffs when available.
    const isDiploma = admissionType === 'Diploma';
    const resolvedExamType = isDiploma
      ? (examType || 'DSY')           // Diploma students use DSY cutoffs
      : (examType || 'MHT-CET');      // CET students use MHT-CET cutoffs

    // For Diploma students, scoreValue is a percentage (0-100), so we use it
    // directly as a percentile proxy; the existing chance logic still applies.

    // Build query filters for CollegeCutoff
    const cutoffWhere = {
      examType: resolvedExamType,
      category: category
    };


    // Branch filter
    if (branch && branch !== 'All') {
      cutoffWhere.branch = branch;
    }

    // Gender Eligibility: Female can apply to Co-Ed & Female-only. Male/Co-Ed can apply only to Co-Ed.
    if (gender === 'Female') {
      cutoffWhere.gender = { [Op.in]: ['Co-Ed', 'Female'] };
    } else {
      cutoffWhere.gender = 'Co-Ed';
    }

    // Build filters for parent College
    const collegeWhere = {
      status: 'ENABLED'
    };

    if (location && location !== 'Anywhere') {
      collegeWhere.city = location;
    }

    if (stream && stream !== 'All') {
      collegeWhere.stream = stream;
    }

    // Query cutoffs joined with College master details
    const cutoffs = await CollegeCutoff.findAll({
      where: cutoffWhere,
      include: [
        {
          model: College,
          as: 'college',
          where: collegeWhere,
          required: true // INNER JOIN
        }
      ]
    });

    // Calculate prediction chances
    const predictions = cutoffs.map(c => {
      const diff = userPercentile - c.cutoffPercentile;
      let chance = 'Low';

      if (userPercentile >= c.cutoffPercentile + 2.0) {
        chance = 'High';
      } else if (userPercentile >= c.cutoffPercentile) {
        chance = 'Medium';
      } else if (userPercentile >= c.cutoffPercentile - 2.5) {
        chance = 'Low';
      } else {
        chance = 'Unlikely';
      }

      return {
        id: c.id,
        collegeId: c.college.id,
        collegeName: c.college.collegeName,
        collegeCode: c.college.collegeCode,
        branch: c.branch,
        category: c.category,
        examType: c.examType,
        gender: c.gender,
        cutoffPercentile: c.cutoffPercentile,
        cutoffRank: c.cutoffRank,
        location: c.college.city,
        fees: c.college.fees,
        autonomousStatus: c.college.autonomousStatus,
        naacGrade: c.college.naacGrade,
        placement: c.college.placement,
        chance: chance,
        difference: parseFloat(diff.toFixed(4))
      };
    })
    .filter(p => p.chance !== 'Unlikely')
    .sort((a, b) => {
      const chancePriority = { 'High': 1, 'Medium': 2, 'Low': 3 };
      if (chancePriority[a.chance] !== chancePriority[b.chance]) {
        return chancePriority[a.chance] - chancePriority[b.chance];
      }
      return b.cutoffPercentile - a.cutoffPercentile;
    });

    res.json(predictions);
  } catch (error) {
    console.error('Error predicting colleges:', error);
    res.status(500).json({ error: 'Failed to predict colleges' });
  }
});

// Predict rank based on percentile using database data
router.get('/predict-rank', async (req, res) => {
  try {
    const { percentile, stream } = req.query;
    if (!percentile) {
      return res.status(400).json({ message: 'Percentile is required' });
    }
    const p = parseFloat(percentile);
    const s = stream || 'PCM';

    const closest = await RankPredictorData.findOne({
      where: { stream: s },
      order: [
        [sequelize.literal(`abs(percentile - ${p})`), 'ASC']
      ]
    });

    let rank;
    if (closest) {
      rank = closest.rank;
    } else {
      const candidates = s === 'PCM' ? 300000 : 120000;
      rank = Math.round((100.0 - p) * (candidates / 100));
    }

    res.json({ rank: Math.max(1, rank) });
  } catch (error) {
    console.error('Error predicting rank:', error);
    res.status(500).json({ error: 'Failed to predict rank' });
  }
});

// Get filter options from DropdownMaster dynamically
router.get('/filter-options', async (req, res) => {
  try {
    const branches = await DropdownMaster.findAll({
      where: { category: 'branches', isEnabled: true },
      attributes: ['value', 'label']
    });
    const locations = await DropdownMaster.findAll({
      where: { category: 'cities', isEnabled: true },
      attributes: ['value', 'label']
    });
    const categories = await DropdownMaster.findAll({
      where: { category: 'categories', isEnabled: true },
      attributes: ['value', 'label']
    });
    const streams = await DropdownMaster.findAll({
      where: { category: 'streams', isEnabled: true },
      attributes: ['value', 'label']
    });

    res.json({
      branches: branches.map(b => b.value),
      locations: locations.map(l => l.value),
      categories: categories.map(c => c.value),
      streams: streams.map(s => s.value)
    });
  } catch (error) {
    console.error('Error fetching filter options:', error);
    res.status(500).json({ error: 'Failed to fetch options' });
  }
});

// Get all dynamic dropdown configs for UI forms
router.get('/dropdowns', async (req, res) => {
  try {
    const items = await DropdownMaster.findAll({
      where: { isEnabled: true },
      order: [['category', 'ASC'], ['id', 'ASC']]
    });

    // Group items by category
    const grouped = items.reduce((acc, curr) => {
      if (!acc[curr.category]) acc[curr.category] = [];
      acc[curr.category].push({ value: curr.value, label: curr.label });
      return acc;
    }, {});

    res.json(grouped);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
