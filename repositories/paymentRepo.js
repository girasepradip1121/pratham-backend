const Payment = require('../models/Payment');

class PaymentRepo {
  async create(paymentData) {
    return Payment.create(paymentData);
  }

  async findByOrderId(razorpayOrderId) {
    return Payment.findOne({ where: { razorpayOrderId } });
  }

  async findByStudentAndOrderId(studentId, razorpayOrderId) {
    return Payment.findOne({ where: { studentId, razorpayOrderId } });
  }

  async update(id, updateData) {
    const payment = await Payment.findByPk(id);
    if (!payment) return null;
    return payment.update(updateData);
  }

  async updateStatusByOrderId(studentId, razorpayOrderId, status) {
    return Payment.update(
      { status },
      { where: { studentId, razorpayOrderId } }
    );
  }

  async findAllByStudent(studentId) {
    return Payment.findAll({
      where: { studentId },
      order: [['createdAt', 'DESC']]
    });
  }

  async findAll(options = {}) {
    return Payment.findAll(options);
  }
}

module.exports = new PaymentRepo();
