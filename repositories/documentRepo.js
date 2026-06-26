const Document = require('../models/Document');
const { Op } = require('sequelize');

class DocumentRepo {
  async create(docData) {
    return Document.create(docData);
  }

  async findById(id) {
    return Document.findByPk(id);
  }

  async findAllByStudentOrVisibility(studentId, allowedVisibilities) {
    return Document.findAll({
      where: {
        [Op.or]: [
          { studentId }, // Uploaded by student
          { studentId: null, visibility: { [Op.in]: allowedVisibilities } } // Uploaded by admin with valid visibility
        ]
      },
      order: [['createdAt', 'DESC']]
    });
  }

  async update(id, updateData) {
    const doc = await Document.findByPk(id);
    if (!doc) return null;
    return doc.update(updateData);
  }

  async destroy(id) {
    const doc = await Document.findByPk(id);
    if (!doc) return false;
    await doc.destroy();
    return true;
  }

  async findAll(options = {}) {
    return Document.findAll(options);
  }
}

module.exports = new DocumentRepo();
