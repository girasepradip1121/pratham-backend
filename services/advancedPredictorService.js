const { AdvInstitute, AdvBranch, AdvCutoff } = require('../models/advanced_predictor');
const { Op } = require('sequelize');

class AdvancedPredictorService {
  /**
   * AI-Heuristic Prediction Engine
   */
  async predictColleges(filters) {
    const { 
      admissionType, 
      score, 
      category = 'OPEN', 
      gender = 'G', 
      homeUniversity,
      district,
      branchType,
      page = 1, 
      limit = 20
    } = filters;

    const offset = (page - 1) * limit;

    // Basic isolated query structure - will be expanded with actual AI logic
    const whereClause = {};
    if (district) whereClause.district = district;

    const branchWhere = {};
    if (branchType) branchWhere.type = branchType;

    // We fetch institutes matching criteria, then aggregate their historical cutoffs
    const { rows, count } = await AdvInstitute.findAndCountAll({
      where: whereClause,
      include: [
        {
          model: AdvCutoff,
          where: { category, gender },
          required: true,
          include: [{
            model: AdvBranch,
            where: branchWhere
          }]
        }
      ],
      limit,
      offset,
      distinct: true
    });

    // Heuristic processing (Mock logic for now, to be expanded)
    const processedResults = rows.map(institute => {
      // In reality, we'll calculate weighted averages across 5 years here
      const latestCutoff = institute.AdvCutoffs && institute.AdvCutoffs.length > 0 ? institute.AdvCutoffs[0].closingPercentile : 0;
      
      let classification = 'Safe';
      let confidenceScore = 85;

      if (score < latestCutoff - 5) {
        classification = 'Dream';
        confidenceScore = 40;
      } else if (score >= latestCutoff + 5) {
        classification = 'Very Safe';
        confidenceScore = 95;
      } else if (score < latestCutoff) {
        classification = 'Reach';
        confidenceScore = 60;
      }

      return {
        institute: {
          code: institute.instituteCode,
          name: institute.name,
          city: institute.city,
          district: institute.district,
          fees: institute.fees,
          placement: institute.placementPercentage,
        },
        cutoffs: institute.AdvCutoffs,
        prediction: {
          classification,
          confidenceScore,
          expectedPercentile: latestCutoff
        }
      };
    });

    return {
      results: processedResults,
      total: count,
      page: Number(page),
      limit: Number(limit)
    };
  }
}

module.exports = new AdvancedPredictorService();
