const Student = require('../models/Student');
const { Op } = require('sequelize');

class StudentRepo {
  async findById(id) {
    return Student.findByPk(id);
  }

  async findByEmail(email) {
    if (!email) return null;
    return Student.findOne({
      where: {
        email: {
          [Op.iLike]: email.trim()
        }
      }
    });
  }

  async findByGoogleId(googleId) {
    return Student.findOne({ where: { googleId } });
  }

  async findByEmailOrGoogleId(email, googleId) {
    const conditions = [];
    if (email) {
      conditions.push({
        email: {
          [Op.iLike]: email.trim()
        }
      });
    }
    if (googleId) conditions.push({ googleId });
    
    if (conditions.length === 0) return null;
    return Student.findOne({
      where: {
        [Op.or]: conditions
      }
    });
  }

  async create(studentData) {
    return Student.create(studentData);
  }

  async update(id, updateData) {
    const student = await Student.findByPk(id);
    if (!student) return null;
    return student.update(updateData);
  }

  async findAll(options = {}) {
    return Student.findAll(options);
  }
}

module.exports = new StudentRepo();
