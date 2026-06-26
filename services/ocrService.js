const pdfParse = require('pdf-parse');
const { AdvInstitute, AdvBranch, AdvCutoff } = require('../models/advanced_predictor');
const logger = require('../config/logger');

class OCRService {
  /**
   * Processes an official CAP Round Cutoff PDF, extracts table data using regex,
   * and ingests it into the isolated advanced_predictor database schema.
   */
  async processPdf(fileBuffer, academicYear, capRound) {
    try {
      const data = await pdfParse(fileBuffer);
      const text = data.text;
      
      const extractedCutoffs = [];
      const lines = text.split('\n');
      
      let currentInstitute = null;
      let currentBranch = null;

      // Basic regex parsing heuristics for Official CAP PDFs
      for (let i = 0; i < lines.length; i++) {
         const line = lines[i].trim();
         
         // Match Institute Header: "5121 - K. K. Wagh Institute of Engineering Education and Research, Nashik"
         const instMatch = line.match(/^(\d{4})\s*-\s*(.+)/);
         if (instMatch) {
           currentInstitute = { code: instMatch[1], name: instMatch[2].trim() };
           continue;
         }

         // Match Branch Header + Choice Code: "Civil Engineering 512119110"
         const branchMatch = line.match(/^([A-Za-z\s]+)\s+(\d{9})/);
         if (branchMatch && currentInstitute) {
           currentBranch = { name: branchMatch[1].trim(), choiceCode: branchMatch[2] };
           continue;
         }

         // Match Cutoff Record (e.g. "GOPENH 12345 (95.5000000)")
         const cutoffMatch = line.match(/(GOPENH|GSCH|GSTH|GNT1H|GNT2H|GNT3H|GOBC|GOPENO|GSCO|GSTO|LOPENH|LSCH|LSTH)\s+(\d+)\s*\(([\d.]+)\)/i);
         if (cutoffMatch && currentInstitute && currentBranch) {
           extractedCutoffs.push({
             instituteCode: currentInstitute.code,
             instituteName: currentInstitute.name,
             branchName: currentBranch.name,
             choiceCode: currentBranch.choiceCode,
             rawCategory: cutoffMatch[1].toUpperCase(),
             closingRank: parseInt(cutoffMatch[2], 10),
             closingPercentile: parseFloat(cutoffMatch[3]),
             academicYear,
             capRound
           });
         }
      }

      logger.info(`OCR Extracted ${extractedCutoffs.length} cutoff records. Beginning database ingestion...`);

      // Ingestion Loop (Upserts)
      let insertedCount = 0;
      for (const record of extractedCutoffs) {
         // 1. Find or create Institute
         const [institute] = await AdvInstitute.findOrCreate({
           where: { instituteCode: record.instituteCode },
           defaults: { name: record.instituteName, district: 'Unknown', city: 'Unknown', fees: 0 }
         });

         // 2. Find or create Branch
         const [branch] = await AdvBranch.findOrCreate({
           where: { name: record.branchName },
           defaults: { branchCode: record.choiceCode.substring(4, 7), type: 'Engineering' }
         });

         // 3. Determine Gender & Category
         const isLadies = record.rawCategory.startsWith('L');
         const gender = isLadies ? 'L' : 'G';
         
         // Extract core category (remove G/L and trailing H/O for Home/Other university)
         let baseCategory = record.rawCategory.substring(1); // Remove leading G/L
         const seatType = baseCategory.endsWith('H') ? 'HU' : (baseCategory.endsWith('O') ? 'OHU' : 'State');
         
         if (baseCategory.endsWith('H') || baseCategory.endsWith('O')) {
             baseCategory = baseCategory.substring(0, baseCategory.length - 1);
         }

         // 4. Create Cutoff record
         await AdvCutoff.findOrCreate({
           where: {
               academicYear: record.academicYear,
               capRound: record.capRound,
               instituteId: institute.id,
               branchId: branch.id,
               category: baseCategory,
               gender: gender,
               seatType: seatType
           },
           defaults: {
               closingRank: record.closingRank,
               closingPercentile: record.closingPercentile,
               choiceCode: record.choiceCode
           }
         });
         insertedCount++;
      }

      return { success: true, processedRecords: insertedCount, totalExtracted: extractedCutoffs.length };
    } catch (err) {
      logger.error(`OCR Service Error: ${err.message}`);
      throw err;
    }
  }
}

module.exports = new OCRService();
