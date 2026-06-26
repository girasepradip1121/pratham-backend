const Notification = require('../models/Notification');

class NotificationRepo {
  async create(notificationData) {
    return Notification.create(notificationData);
  }

  async findAllByStudent(studentId) {
    return Notification.findAll({
      where: { studentId },
      order: [['createdAt', 'DESC']]
    });
  }

  async markAsRead(id, studentId) {
    return Notification.update(
      { isRead: true },
      { where: { id, studentId } }
    );
  }

  async markAllAsRead(studentId) {
    return Notification.update(
      { isRead: true },
      { where: { studentId, isRead: false } }
    );
  }
}

module.exports = new NotificationRepo();
