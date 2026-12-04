// sendVerificationEmail: in dev mode (default) print the code in the terminal;
// in smtp mode send a real email with nodemailer (optional install).
async function sendVerificationEmail(to, code) {
    if (process.env.EMAIL_MODE === 'smtp') {
        const nodemailer = require('nodemailer');
        const transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST,
            port: Number(process.env.SMTP_PORT) || 587,
            auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
        });
        await transporter.sendMail({
            from: process.env.MAIL_FROM || process.env.SMTP_USER,
            to,
            subject: 'GIU Smart Bike Rental - verification code',
            text: `Your verification code is ${code}. It expires in 10 minutes.`
        });
        return;
    }
    console.log(`[DEV] Verification code for ${to}: ${code}`);
}

module.exports = { sendVerificationEmail };