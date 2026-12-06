import createMailTransporter from "./createMailTransporter.js";

const sendVerificationEmail = async (user) => {
  const transporter = createMailTransporter();

  const clientURL = process.env.CLIENT_URL || "http://localhost:5173";

  const mailOptions = {
    from: '"Gym Nutrition Calculator" <gymnutrition01@gmail.com>',
    to: user.email,
    subject: "[Gym Nutrition Calculator] Email Verification Link",
    html: `<p>Hello ${user.username}, verify your email by clicking this link...</p>
        <a href='${clientURL}/verify-email?emailToken=${user.emailToken}'>Verify Your Email</a>`,
  };

  await new Promise((resolve, reject) => {
    transporter.sendMail(mailOptions, (err, info) => {
      if (err) {
        console.log(err);
        reject(err);
      } else {
        console.log("Verification Email Sent!", info.response);
        resolve(info);
      }
    });
  });
};

export default sendVerificationEmail;
