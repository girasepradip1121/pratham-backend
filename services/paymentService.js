const crypto = require('crypto');
const Razorpay = require('razorpay');
const paymentRepo = require('../repositories/paymentRepo');
const studentRepo = require('../repositories/studentRepo');
const notificationRepo = require('../repositories/notificationRepo');
const { sendMail } = require('../utils/mailer');
const AppError = require('../utils/appError');
const logger = require('../config/logger');
const { sequelize } = require('../config/db');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'rzp_test_1234567890',
  key_secret: process.env.RAZORPAY_SECRET || 'secret1234567890',
});

class PaymentService {
  async createOrder(studentId, amount, planName) {
    if (!amount) throw new AppError('Amount is required', 400);
    if (!planName) throw new AppError('Plan name is required', 400);

    const receiptId = `INV-${Date.now()}`;

    // Create entry in Payments ledger as Pending
    const pendingPayment = await paymentRepo.create({
      studentId,
      planName,
      amount,
      status: 'Pending',
      receiptId
    });

    try {
      const options = {
        amount: Math.round(amount * 100), // convert to paise
        currency: 'INR',
        receipt: receiptId
      };
      const order = await razorpay.orders.create(options);
      
      // Save order id
      await paymentRepo.update(pendingPayment.id, { razorpayOrderId: order.id });

      logger.info(`Razorpay order created: ${order.id} for student ID: ${studentId}`);

      return {
        orderId: order.id,
        receiptId,
        amount,
        currency: 'INR',
        paymentId: pendingPayment.id,
        sandbox: false
      };
    } catch (rzpErr) {
      logger.warn(`Razorpay order creation failed, falling back to sandbox: ${rzpErr.message}`);
      
      // Sandbox mode mock order ID
      const sandboxOrderId = `order_sand_${Math.random().toString(36).substring(7)}`;
      await paymentRepo.update(pendingPayment.id, { razorpayOrderId: sandboxOrderId });

      return {
        orderId: sandboxOrderId,
        receiptId,
        amount,
        currency: 'INR',
        paymentId: pendingPayment.id,
        sandbox: true
      };
    }
  }

  async verifyPayment(studentId, paymentDetails) {
    const { 
      razorpay_payment_id, 
      razorpay_order_id, 
      razorpay_signature, 
      planName, 
      amount,
      sandbox 
    } = paymentDetails;

    const student = await studentRepo.findById(studentId);
    if (!student) {
      throw new AppError('Student not found', 404);
    }

    const payment = await paymentRepo.findByStudentAndOrderId(studentId, razorpay_order_id);
    if (!payment) {
      throw new AppError('Payment record not found', 404);
    }

    let verified = false;
    const isSandboxOrder = razorpay_order_id && razorpay_order_id.startsWith('order_sand_');

    if (sandbox) {
      if (isSandboxOrder) {
        verified = true;
      } else {
        logger.warn(`Rejected sandbox signature verification attempt for real Razorpay order ID: ${razorpay_order_id}`);
      }
    } else {
      // Real Razorpay signature verification
      const secret = process.env.RAZORPAY_SECRET || 'secret1234567890';
      const shasum = crypto.createHmac('sha256', secret);
      shasum.update(`${razorpay_order_id}|${razorpay_payment_id}`);
      const digest = shasum.digest('hex');
      
      if (digest === razorpay_signature) {
        verified = true;
      }
    }

    if (!verified) {
      // Mark matching pending payment as Failed
      await payment.update({ status: 'Failed' });
      logger.warn(`Payment signature verification failed. Order ID: ${razorpay_order_id} marked as Failed.`);
      throw new AppError('Signature verification failed', 400);
    }

    // Wrap state updates in a Sequelize transaction for atomicity
    const t = await sequelize.transaction();

    try {
      // Update payment record
      await payment.update({
        razorpayPaymentId: razorpay_payment_id || `pay_sand_${Date.now()}`,
        razorpaySignature: razorpay_signature || 'sandbox_sig',
        status: 'Paid'
      }, { transaction: t });


      // Determine normalized plan type (SILVER or PLATINUM)
      const upperPlan = planName ? planName.toUpperCase() : (amount >= 1999 ? 'PLATINUM' : 'SILVER');

      // Update Student Table plan status
      const currentTasks = student.tasks || [];
      const paymentTask = currentTasks.find(t => t.id === 3);
      if (paymentTask) paymentTask.completed = true;

      const currentRoadmap = student.roadmapSteps || [];
      const pricingStep = currentRoadmap.find(r => r.title.includes('Plan'));
      if (pricingStep) pricingStep.completed = true;

      await student.update({
        paymentStatus: 'Paid',
        plan: upperPlan,
        tasks: currentTasks,
        roadmapSteps: currentRoadmap
      }, { transaction: t });

      // Create Notification record
      await notificationRepo.create({
        studentId: student.id,
        title: 'Payment Successful 🎉',
        message: `Your payment of ₹${amount} was verified. Plan upgraded to ${upperPlan}!`
      }, { transaction: t });

      await t.commit();

      logger.info(`Payment verified and plan upgraded to ${upperPlan} for student: ${student.email}`);

      // Send email receipt to student asynchronously
      const emailHtml = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 8px;">
          <h2 style="color: #2b6cb0;">Payment Successful 🎉</h2>
          <p>Dear ${student.name},</p>
          <p>We are excited to inform you that your payment has been successfully verified, and your premium counselling features are now active!</p>
          <div style="background-color: #f7fafc; padding: 15px; border-radius: 6px; margin: 20px 0;">
            <table style="width: 100%; border-collapse: collapse;">
              <tr>
                <td style="padding: 6px 0; color: #4a5568; font-weight: bold;">Counselling Plan:</td>
                <td style="padding: 6px 0; text-align: right; font-weight: bold; color: #2b6cb0;">${upperPlan}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #4a5568;">Amount Paid:</td>
                <td style="padding: 6px 0; text-align: right;">₹${amount}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #4a5568;">Order ID:</td>
                <td style="padding: 6px 0; text-align: right;">${razorpay_order_id}</td>
              </tr>
              <tr>
                <td style="padding: 6px 0; color: #4a5568;">Receipt:</td>
                <td style="padding: 6px 0; text-align: right;">${payment ? payment.receiptId : 'N/A'}</td>
              </tr>
            </table>
          </div>
          <p>Please log in to your dashboard to book your expert session and download premium files.</p>
          <p style="margin-top: 30px; font-size: 12px; color: #718096; text-align: center;">This is an automated confirmation email. Do not reply directly.</p>
        </div>
      `;

      sendMail(student.email, 'Counselling Plan Payment Receipt', emailHtml)
        .catch(mailErr => logger.error(`Email receipt delivery failed: ${mailErr.message}`));

      return {
        message: `Payment successfully verified. Upgraded to ${upperPlan}`,
        plan: upperPlan
      };
    } catch (err) {
      await t.rollback();
      logger.error(`Failed to verify payment or complete transactional upgrade: ${err.message}`);
      throw err;
    }
  }

  async handlePaymentFailure(studentId, orderId) {
    await paymentRepo.updateStatusByOrderId(studentId, orderId, 'Failed');
    logger.warn(`Payment failure logged for order: ${orderId}, student ID: ${studentId}`);
    return { message: 'Payment failure recorded' };
  }

  async getPayments(studentId) {
    return paymentRepo.findAllByStudent(studentId);
  }
}

module.exports = new PaymentService();
