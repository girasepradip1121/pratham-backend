const Admin = require('../models/admin');

class AdminRepo {
  async findById(id) {
    return Admin.findByPk(id);
  }

  async findByEmail(email) {
    return Admin.findOne({ where: { email } });
  }

  async create(adminData) {
    return Admin.create(adminData);
  }

  async update(id, updateData) {
    const admin = await Admin.findByPk(id);
    if (!admin) return null;
    return admin.update(updateData);
  }
}

module.exports = new AdminRepo();
