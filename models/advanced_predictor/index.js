const AdvInstitute = require('./AdvInstitute');
const AdvBranch = require('./AdvBranch');
const AdvCutoff = require('./AdvCutoff');

// Associations
AdvInstitute.hasMany(AdvCutoff, { foreignKey: 'instituteId' });
AdvCutoff.belongsTo(AdvInstitute, { foreignKey: 'instituteId' });

AdvBranch.hasMany(AdvCutoff, { foreignKey: 'branchId' });
AdvCutoff.belongsTo(AdvBranch, { foreignKey: 'branchId' });

module.exports = {
  AdvInstitute,
  AdvBranch,
  AdvCutoff
};
