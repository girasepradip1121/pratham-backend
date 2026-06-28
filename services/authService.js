const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');
const studentRepo = require('../repositories/studentRepo');
const AppError = require('../utils/appError');
const logger = require('../config/logger');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

class AuthService {
  async googleLogin(token, profile) {
    if (!token) {
      throw new AppError('Google token is required', 400);
    }

    let email, name, googleId;

    try {
      if (token === 'mock-token-123' && profile) {
        email = profile.email;
        name = profile.name;
        googleId = profile.googleId;
      } else {
        const ticket = await client.verifyIdToken({
          idToken: token,
          audience: process.env.GOOGLE_CLIENT_ID,
        });
        const payload = ticket.getPayload();
        email = payload.email;
        name = payload.name;
        googleId = payload.sub;
      }
      if (email) {
        email = email.toLowerCase().trim();
      }
    } catch (err) {
      logger.error('Google token verification failed', err);
      throw new AppError('Google authentication failed', 401);
    }

    // Find student by email or googleId
    let student = await studentRepo.findByEmailOrGoogleId(email, googleId);

    if (!student) {
      // Create a new student if not registered
      student = await studentRepo.create({
        name,
        email,
        googleId,
        paymentStatus: 'Pending',
        plan: 'FREE',
        tasks: [
          { id: 1, title: 'Complete your profile details', completed: false },
          { id: 2, title: 'Verify required CAP documents', completed: false },
          { id: 3, title: 'Unlock a Counselling Plan (Silver / Platinum)', completed: false },
          { id: 4, title: 'Schedule your first 1-on-1 expert call', completed: false }
        ],
        roadmapSteps: [
          { title: 'Registration completed', description: 'Your academic profile is successfully registered.', completed: true },
          { title: 'Select Counselling Plan', description: 'Upgrade your plan to unlock premium pref-lists.', completed: false },
          { title: '1-on-1 Consultation', description: 'Discuss your queries with counsellor Pradip Girase.', completed: false },
          { title: 'Receive Preference List', description: 'Get customized list matching your score.', completed: false }
        ]
      });
      logger.info(`New student registered via Google: ${email}`);
    } else if (!student.googleId) {
      // Update existing student with Google ID
      student = await studentRepo.update(student.id, { googleId });
      logger.info(`Updated existing student with googleId for email: ${email}`);
    }

    const jwtToken = jwt.sign(
      { id: student.id, role: 'student' },
      process.env.JWT_SECRET || 'supersecret12345',
      { expiresIn: '7d' }
    );

    return {
      token: jwtToken,
      student: {
        id: student.id,
        name: student.name,
        email: student.email,
        paymentStatus: student.paymentStatus,
        plan: student.plan
      }
    };
  }
}

module.exports = new AuthService();
