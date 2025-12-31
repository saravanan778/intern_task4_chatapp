const resend = require("../config/resend");

const sendWelcomeEmail = async (email, username) => {
  await resend.emails.send({
    from: process.env.FROM_EMAIL,
    to: email,
    subject: "Welcome to Chat App",
    html: `<h3>Welcome ${username}</h3><p>Your account is ready.</p>`,
  });
};

module.exports = sendWelcomeEmail;
