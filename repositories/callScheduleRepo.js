const CallSchedule = require('../models/CallSchedule');

class CallScheduleRepo {
  async create(scheduleData) {
    return CallSchedule.create(scheduleData);
  }

  async findById(id) {
    return CallSchedule.findByPk(id);
  }

  async findAllByStudent(studentId) {
    return CallSchedule.findAll({
      where: { studentId },
      order: [['scheduledAt', 'ASC']]
    });
  }

  async update(id, updateData) {
    const meeting = await CallSchedule.findByPk(id);
    if (!meeting) return null;
    return meeting.update(updateData);
  }

  async destroy(id) {
    const meeting = await CallSchedule.findByPk(id);
    if (!meeting) return false;
    await meeting.destroy();
    return true;
  }
}

module.exports = new CallScheduleRepo();
