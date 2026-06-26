require('dotenv').config({ path: require('path').resolve(__dirname, '.env') });
const { sequelize, connectDB } = require('./config/db');
const bcrypt = require('bcryptjs');
const { Stat, FAQ, ProcessStep, RoadmapStep, PricingPlan, CreatorProfile } = require('./models/CMSModels');
const College = require('./models/College');
const CollegeCutoff = require('./models/CollegeCutoff');
const DropdownMaster = require('./models/DropdownMaster');
const Admin = require('./models/admin');
const RankPredictorData = require('./models/RankPredictorData');

const seedData = async () => {
  try {
    await connectDB();
    await sequelize.sync({ force: true }); // Resets database tables

    console.log("Seeding DropdownMaster options...");
    await DropdownMaster.bulkCreate([
      // Streams
      { category: 'streams', value: 'PCM', label: '12th PCM (Engineering)' },
      { category: 'streams', value: 'PCB', label: '12th PCB (Pharmacy)' },
      { category: 'streams', value: 'Diploma', label: 'Diploma Engineering' },
      { category: 'streams', value: 'Other', label: 'Other' },
      
      // Branches
      { category: 'branches', value: 'CS/IT', label: 'CS / IT / AIML' },
      { category: 'branches', value: 'Electrical', label: 'Electrical / ENTC' },
      { category: 'branches', value: 'Mechanical', label: 'Mechanical' },
      { category: 'branches', value: 'Civil', label: 'Civil' },
      { category: 'branches', value: 'Pharmacy', label: 'Pharmacy' },

      // Fee Budgets
      { category: 'fee_budgets', value: 'Under 50K', label: 'Under ₹50,000' },
      { category: 'fee_budgets', value: '50K - 1L', label: '₹50,000 - ₹1 Lakh' },
      { category: 'fee_budgets', value: '1L - 2L', label: '₹1 Lakh - ₹2 Lakhs' },
      { category: 'fee_budgets', value: 'Above 2L', label: 'Above ₹2 Lakhs' },

      // Cities
      { category: 'cities', value: 'Pune', label: 'Pune' },
      { category: 'cities', value: 'Mumbai', label: 'Mumbai' },
      { category: 'cities', value: 'Nashik', label: 'Nashik' },
      { category: 'cities', value: 'Aurangabad', label: 'Aurangabad (Chhatrapati Sambhajinagar)' },
      { category: 'cities', value: 'Nagpur', label: 'Nagpur' },
      { category: 'cities', value: 'Sangli', label: 'Sangli' },
      { category: 'cities', value: 'Karad', label: 'Karad' },

      // Categories
      { category: 'categories', value: 'Open', label: 'Open / General' },
      { category: 'categories', value: 'OBC', label: 'OBC' },
      { category: 'categories', value: 'SC', label: 'SC' },
      { category: 'categories', value: 'ST', label: 'ST' },
      { category: 'categories', value: 'VJ/NT', label: 'VJ / NT' },
      { category: 'categories', value: 'EWS', label: 'EWS' },

      // Preferred Locations
      { category: 'preferred_locations', value: 'Pune', label: 'Pune' },
      { category: 'preferred_locations', value: 'Mumbai', label: 'Mumbai' },
      { category: 'preferred_locations', value: 'Nashik', label: 'Nashik' },
      { category: 'preferred_locations', value: 'Aurangabad', label: 'Aurangabad' },
      { category: 'preferred_locations', value: 'Anywhere', label: 'Anywhere in Maharashtra' },

      // Meeting Types
      { category: 'meeting_types', value: 'Consultation', label: '1-on-1 Consultation Call' },
      { category: 'meeting_types', value: 'CAP Strategy', label: 'CAP Round Preference Strategy' },
      { category: 'meeting_types', value: 'Preference Review', label: 'Option List Verification' },
      { category: 'meeting_types', value: 'Document Check', label: 'FC Document Assistance' },

      // Counselling Types
      { category: 'counselling_types', value: 'Engineering', label: 'Engineering Counselling' },
      { category: 'counselling_types', value: 'Pharmacy', label: 'Pharmacy Counselling' },

      // Support Categories
      { category: 'support_categories', value: 'College Confusion', label: 'Confusion in College Selection' },
      { category: 'support_categories', value: 'Low Percentile', label: 'Low Percentile / Rank Doubts' },
      { category: 'support_categories', value: 'Documents', label: 'Document Issuing Issues' },
      { category: 'support_categories', value: 'Branch Selection', label: 'Branch vs College Confusion' },
      { category: 'support_categories', value: 'Fees', label: 'Fees & Scholarship Schemes' }
    ]);

    console.log("Seeding Admin User...");
    const hashedAdminPassword = await bcrypt.hash('123', 10);
    await Admin.create({
      email: 'admin@demo.com',
      passwordHash: hashedAdminPassword
    });

    console.log("Seeding Stats...");
    await Stat.bulkCreate([
      { label: 'YouTube Subscribers', value: '150K+', iconName: 'Play', colorClass: 'text-red-500', bgClass: 'bg-red-500/10' },
      { label: 'Students Assisted', value: '15,000+', iconName: 'Users', colorClass: 'text-blue-500', bgClass: 'bg-blue-500/10' },
      { label: 'Top Colleges Secured', value: '65+', iconName: 'GraduationCap', colorClass: 'text-primary-500', bgClass: 'bg-primary-500/10' },
    ]);

    console.log("Seeding FAQs...");
    await FAQ.bulkCreate([
      { question: 'How does this guidance process work?', answer: 'Once you purchase a plan, you will receive a form. After that, our experts will connect with you 1-on-1 to provide a customized college preference list and guidance.' },
      { question: 'Can I get a good college even with a low score?', answer: 'Yes, using the right preference list and CAP round strategies, we help you get the best possible college from the available choices.' },
      { question: 'What is the validity of the plan?', answer: 'The plan is valid until the final day of your admission process (Admission Confirmed).' },
      { question: 'Will I get a personalized college list?', answer: 'Yes, a fully customized college list will be provided based on your category, reservation, and score.' }
    ]);

    console.log("Seeding Pricing plans...");
    await PricingPlan.bulkCreate([
      {
        name: 'Silver Guidance',
        price: '999',
        oldPrice: '1499',
        badge: 'Starter Plan',
        iconName: 'Star',
        description: 'Basic counselling support for students who want proper college and branch guidance.',
        features: ['Personalized College List', 'CAP Round Guidance', 'Branch Selection Help', 'WhatsApp Support', 'Document Checklist', 'Basic Strategy PDF'],
        buttonText: 'Join Silver Plan',
        isHighlighted: false
      },
      {
        name: 'Platinum Counselling',
        price: '1999',
        oldPrice: '2999',
        badge: 'Most Popular',
        iconName: 'Crown',
        description: 'Complete premium counselling with personal mentorship till final admission.',
        features: ['1-on-1 Personal Meeting', 'Advanced CAP Strategy', 'Customized College Roadmap', 'Priority WhatsApp Support', 'Admission Support Till End', 'Live Doubt Solving Sessions'],
        buttonText: 'Join Platinum Plan',
        isHighlighted: true
      }
    ]);

    console.log("Seeding Process steps...");
    await ProcessStep.bulkCreate([
      { stepNumber: 1, title: 'Registration', description: 'Fill the form and choose your plan', iconName: 'UserPlus' },
      { stepNumber: 2, title: 'Consultation', description: '1-on-1 call with our experts', iconName: 'PhoneCall' },
      { stepNumber: 3, title: 'College List', description: 'Receive your customized preference list', iconName: 'ListChecks' },
      { stepNumber: 4, title: 'Admission', description: 'Secure admission in your dream college', iconName: 'GraduationCap' },
    ]);

    console.log("Seeding Creator profile...");
    await CreatorProfile.bulkCreate([
      { name: 'Pradip Girase', role: 'Career Counsellor', description: 'Helping Maharashtra students achieve their dream engineering & pharmacy colleges through smart CAP round strategies.', imageUrl: '' }
    ]);

    console.log("Seeding Roadmap steps...");
    await RoadmapStep.bulkCreate([
      { title: 'MHT-CET Results', description: 'Result analysis and rank prediction.', phase: 'Phase 1' },
      { title: 'Document Verification', description: 'FC Center verification guidance.', phase: 'Phase 2' },
      { title: 'Option Form Filling', description: 'Creating the perfect preference list.', phase: 'Phase 3' },
      { title: 'CAP Rounds', description: 'Strategic navigation through all rounds.', phase: 'Phase 4' },
    ]);

    console.log("Seeding Colleges...");
    const rawColleges = [
      // Engineering PCM
      { collegeName: "COEP Technological University, Pune", collegeCode: "6006", city: "Pune", stream: "PCM", fees: 135000, autonomousStatus: 'Autonomous', naacGrade: 'A++', placement: 9.8, seatIntake: 680 },
      { collegeName: "Veermata Jijabai Technological Institute (VJTI), Mumbai", collegeCode: "3012", city: "Mumbai", stream: "PCM", fees: 85000, autonomousStatus: 'Autonomous', naacGrade: 'A++', placement: 10.5, seatIntake: 540 },
      { collegeName: "Pune Institute of Computer Technology (PICT), Pune", collegeCode: "6271", city: "Pune", stream: "PCM", fees: 95000, autonomousStatus: 'Non-Autonomous', naacGrade: 'A+', placement: 12.1, seatIntake: 720 },
      { collegeName: "Sardar Patel Institute of Technology (SPIT), Mumbai", collegeCode: "3199", city: "Mumbai", stream: "PCM", fees: 170000, autonomousStatus: 'Autonomous', naacGrade: 'A+', placement: 11.5, seatIntake: 360 },
      { collegeName: "Walchand College of Engineering (WCE), Sangli", collegeCode: "6214", city: "Sangli", stream: "PCM", fees: 88000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 7.5, seatIntake: 480 },
      { collegeName: "Vishwakarma Institute of Technology (VIT), Pune", collegeCode: "6273", city: "Pune", stream: "PCM", fees: 185000, autonomousStatus: 'Autonomous', naacGrade: 'A++', placement: 6.8, seatIntake: 1200 },
      { collegeName: "Cummins College of Engineering for Women, Pune", collegeCode: "6276", city: "Pune", stream: "PCM", fees: 175000, autonomousStatus: 'Autonomous', naacGrade: 'A+', placement: 7.2, seatIntake: 600 },
      { collegeName: "Dwarkadas J. Sanghvi College of Engineering (DJSCE), Mumbai", collegeCode: "3196", city: "Mumbai", stream: "PCM", fees: 195000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 8.5, seatIntake: 780 },
      { collegeName: "Thadomal Shahani Engineering College (TSEC), Mumbai", collegeCode: "3182", city: "Mumbai", stream: "PCM", fees: 180000, autonomousStatus: 'Non-Autonomous', naacGrade: 'B+', placement: 6.5, seatIntake: 420 },
      { collegeName: "Ramdeobaba University (RCOEM), Nagpur", collegeCode: "4115", city: "Nagpur", stream: "PCM", fees: 160000, autonomousStatus: 'Autonomous', naacGrade: 'A++', placement: 6.2, seatIntake: 840 },
      { collegeName: "Government College of Engineering (GCOEK), Karad", collegeCode: "6005", city: "Karad", stream: "PCM", fees: 65000, autonomousStatus: 'Non-Autonomous', naacGrade: 'B', placement: 4.8, seatIntake: 360 },
      { collegeName: "Government College of Engineering (GCOEA), Aurangabad", collegeCode: "2008", city: "Aurangabad", stream: "PCM", fees: 62000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 5.1, seatIntake: 420 },
      { collegeName: "Pimpri Chinchwad College of Engineering (PCCOE), Pune", collegeCode: "6278", city: "Pune", stream: "PCM", fees: 130000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 7.0, seatIntake: 780 },
      { collegeName: "K. J. Somaiya College of Engineering (KJSCE), Mumbai", collegeCode: "3014", city: "Mumbai", stream: "PCM", fees: 310000, autonomousStatus: 'Autonomous', naacGrade: 'A+', placement: 9.0, seatIntake: 840 },
      { collegeName: "Yeshwantrao Chavan College of Engineering (YCCE), Nagpur", collegeCode: "4118", city: "Nagpur", stream: "PCM", fees: 145000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 4.5, seatIntake: 1200 },
      
      // Pharmacy PCB
      { collegeName: "Government College of Pharmacy, Karad", collegeCode: "6008", city: "Karad", stream: "PCB", fees: 35000, autonomousStatus: 'Non-Autonomous', naacGrade: 'A', placement: 3.5, seatIntake: 60 },
      { collegeName: "Bombay College of Pharmacy, Mumbai", collegeCode: "3002", city: "Mumbai", stream: "PCB", fees: 95000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 5.2, seatIntake: 100 },
      { collegeName: "Government College of Pharmacy, Aurangabad", collegeCode: "2009", city: "Aurangabad", stream: "PCB", fees: 32000, autonomousStatus: 'Autonomous', naacGrade: 'A', placement: 3.8, seatIntake: 60 }
    ];

    const createdColleges = [];
    for (const rawCol of rawColleges) {
      const col = await College.create(rawCol);
      createdColleges.push({
        id: col.id,
        collegeName: col.collegeName,
        collegeCode: col.collegeCode,
        city: col.city,
        stream: col.stream,
        basePercentile: col.stream === 'PCM' ? 95.0 + Math.random()*4.5 : 94.0 + Math.random()*5.0,
        gender: col.collegeName.includes('Cummins') ? 'Female' : 'Co-Ed'
      });
    }

    console.log("Seeding CollegeCutoffs...");
    const branchesPCM = [
      { name: "CS/IT", offset: 0.0 },
      { name: "Electrical", offset: -1.5 },
      { name: "Mechanical", offset: -3.8 },
      { name: "Civil", offset: -5.2 }
    ];

    const branchesPCB = [
      { name: "Pharmacy", offset: 0.0 }
    ];

    const categories = [
      { name: "Open", offset: 0.0 },
      { name: "OBC", offset: -0.5 },
      { name: "EWS", offset: -0.2 },
      { name: "SC", offset: -2.8 },
      { name: "ST", offset: -6.5 },
      { name: "VJ/NT", offset: -1.8 }
    ];

    const cutoffRecords = [];

    for (const college of createdColleges) {
      const branches = college.stream === 'PCM' ? branchesPCM : branchesPCB;
      for (const branch of branches) {
        for (const category of categories) {
          // 1. MHT-CET Cutoffs
          const cetPercentile = Math.max(50.0, parseFloat((college.basePercentile + branch.offset + category.offset).toFixed(4)));
          const cetRank = Math.max(1, Math.round((100.0 - cetPercentile) * 3000));

          cutoffRecords.push({
            collegeId: college.id,
            branch: branch.name,
            category: category.name,
            examType: 'MHT-CET',
            gender: college.gender,
            cutoffPercentile: cetPercentile,
            cutoffRank: cetRank,
            capRound: 'CAP Round 1'
          });

          // 2. JEE Main Cutoffs
          const jeePercentile = Math.max(50.0, parseFloat((college.basePercentile - 1.2 + branch.offset + category.offset).toFixed(4)));
          const jeeRank = Math.max(1, Math.round((100.0 - jeePercentile) * 12000));

          cutoffRecords.push({
            collegeId: college.id,
            branch: branch.name,
            category: category.name,
            examType: 'JEE Main',
            gender: college.gender,
            cutoffPercentile: jeePercentile,
            cutoffRank: jeeRank,
            capRound: 'CAP Round 1'
          });
        }
      }
    }

    await CollegeCutoff.bulkCreate(cutoffRecords);
    console.log(`Seeded ${cutoffRecords.length} college cutoff rows linked to ${createdColleges.length} colleges.`);

    console.log("Seeding RankPredictorData maps...");
    // Estimate mappings for PCM (300k candidates) and PCB (120k candidates)
    const rankSeed = [];
    for (let p = 100; p >= 50; p -= 1) {
      rankSeed.push({
        branch: 'CS/IT',
        stream: 'PCM',
        percentile: parseFloat(p.toFixed(2)),
        rank: Math.round((100.0 - p) * 3000) + 1
      });
      rankSeed.push({
        branch: 'Pharmacy',
        stream: 'PCB',
        percentile: parseFloat(p.toFixed(2)),
        rank: Math.round((100.0 - p) * 1200) + 1
      });
    }
    await RankPredictorData.bulkCreate(rankSeed);

    console.log('✅ Database Seeded Successfully!');
    process.exit(0);
  } catch (err) {
    console.error('❌ Failed to seed database:', err);
    process.exit(1);
  }
};

seedData();
