const postmark = require('postmark');

const client = new postmark.ServerClient(process.env.POSTMARK_API_KEY);

async function sendVerificationEmail({ toEmail, toName, verificationToken, userId }) {
  await client.sendEmailWithTemplate({
    From: process.env.FROM_EMAIL,
    To: toEmail,
    TemplateId: parseInt(process.env.POSTMARK_EMAIL_VERIFICATION_TEMPLATE_ID),
    TemplateModel: {
      name: toName,
      return_url: `${process.env.CLIENT_URL}/verify-email?token=${verificationToken}&uid=${userId}`,
    },
  });
}

async function sendPasswordResetEmail({ toEmail, toName, resetToken }) {
  await client.sendEmailWithTemplate({
    From: process.env.FROM_EMAIL,
    To: toEmail,
    TemplateId: parseInt(process.env.POSTMARK_PASSWORD_RESET_TEMPLATE_ID),
    TemplateModel: {
      name: toName,
      return_url: `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`,
    },
  });
}

module.exports = { sendVerificationEmail, sendPasswordResetEmail };
