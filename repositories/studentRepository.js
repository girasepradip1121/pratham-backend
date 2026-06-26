const { Student } = require('../models'); // assuming index.js exports models

module.exports = {
  findAll: (options = {}) => Student.findAll(options),
  findById: id => Student.findByPk(id),
  update: (id, data) => Student.update(data, { where: { id } }),
  delete: id => Student.destroy({ where: { id } }),
  // add more specific queries as needed
};
