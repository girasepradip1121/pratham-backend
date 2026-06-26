const nodemailer = require('nodemailer');
const logger = require('../config/logger');

const {
  SMTP_HOST,
  SMTP_PORT,
  SMTP_USER,
  SMTP_PASS,
  EMAIL_FROM,
} = process.env;

const createTransporter = () => {
  if (!SMTP_HOST || !SMTP_PORT || !SMTP_USER || !SMTP_PASS || !EMAIL_FROM) {
    throw new Error('Missing SMTP configuration in environment variables');
  }

  return nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: {
      user: SMTP_USER,
      pass: SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();

  try {
    const info = await transporter.sendMail({
      from: EMAIL_FROM,
      to,
      subject,
      html,
      text,
    });

    logger.info('Email sent', { to, subject, messageId: info.messageId });
    return info;
  } catch (error) {
    logger.error('Email send failed', { error });
    throw error;
  }
};

const sendWelcomeEmail = async ({ to, name }) => {
  const subject = 'Welcome to iOpen Counselling';
  const html = `
    <div style="font-family:Arial,sans-serif;color:#333;line-height:1.5">
      <h2>Welcome, ${name || 'Student'}!</h2>
      <p>Thank you for joining iOpen Counselling. Your dashboard is ready and premium features are waiting for you.</p>
      <p>Log in anytime to continue your journey.</p>
    </div>
  `;
  return sendEmail({ to, subject, html });
};

const sendPaymentReceipt = async ({ to, name, amount, orderId, paymentId, planName }) => {
  const subject = 'Your iOpen Counselling payment receipt';
  const html = `
    <div style="font-family:Arial,sans-serif;color:#333;line-height:1.5">
      <h2>Payment confirmed</h2>
      <p>Hi ${name || 'Student'},</p>
      <p>Thank you for purchasing the <strong>${planName || 'Premium'}</strong> plan.</p>
      <ul>
        <li><strong>Amount:</strong> ₹${(amount / 100).toFixed(2)}</li>
        <li><strong>Order ID:</strong> ${orderId}</li>
        <li><strong>Payment ID:</strong> ${paymentId}</li>
      </ul>
      <p>If you need any help, reply to this email.</p>
    </div>
  `;
  return sendEmail({ to, subject, html });
};

const sendAdminNotification = async ({ subject, message }) => {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL || EMAIL_FROM;
  const html = `
    <div style="font-family:Arial,sans-serif;color:#333;line-height:1.5">
      <h2>${subject}</h2>
      <p>${message}</p>
    </div>
  `;
  return sendEmail({ to, subject, html });
};

// sendMail is an alias for sendEmail (used in paymentService)
const sendMail = async (to, subject, html) => sendEmail({ to, subject, html });

module.exports = {
  sendEmail,
  sendMail,
  sendWelcomeEmail,
  sendPaymentReceipt,
  sendAdminNotification,
};