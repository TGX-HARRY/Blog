const nodemailer = require("nodemailer");
const config = require("../config");
const ApiError = require("../utils/ApiError");

let transporter;

const getTransporter = () => {
  const required = [
    config.SMTP_HOST,
    config.SMTP_USER,
    config.SMTP_PASSWORD,
    config.SMTP_FROM,
  ];
  if (required.some((value) => !value)) {
    throw new ApiError(503, "Email delivery is not configured.", {
      code: "EMAIL_NOT_CONFIGURED",
    });
  }

  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.SMTP_HOST,
      port: config.SMTP_PORT,
      secure: config.SMTP_SECURE,
      auth: {
        user: config.SMTP_USER,
        pass: config.SMTP_PASSWORD,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
  }
  return transporter;
};

const sendAccountEmail = async ({ to, subject, heading, token, action }) => {
  const url = new URL(action, config.FRONTEND_URL);
  url.searchParams.set("token", token);
  await getTransporter().sendMail({
    from: config.SMTP_FROM,
    to,
    subject,
    text: `${heading}\n\nContinue here: ${url.toString()}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>${heading}</p><p><a href="${url.toString()}">Continue</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
};

const sendVerificationEmail = (to, token) =>
  sendAccountEmail({
    to,
    token,
    action: "/verify-email",
    subject: "Verify your InkSpace email",
    heading: "Verify your email address to activate your InkSpace account.",
  });

const sendPasswordResetEmail = (to, token) =>
  sendAccountEmail({
    to,
    token,
    action: "/reset-password",
    subject: "Reset your InkSpace password",
    heading: "Use this link to reset your InkSpace password.",
  });

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
