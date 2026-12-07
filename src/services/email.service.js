import nodemailer from "nodemailer";
import config from "../config/config.js";

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    type: 'OAuth2',
    user: config.GOOGLE_USER,
    clientId: config.GOOGLE_CLIENT_ID,
    clientSecret: config.GOOGLE_CLIENT_SECRET,
    refreshToken: config.GOOGLE_REFRESH_TOKEN,
  },
});

// Verify the connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.error('Error connecting to email server:', error);
  } else {
    console.log('Email server is ready to send messages');
  }
});

// Function to send email
const sendEmail = async (to, subject, text, html) => {
  try {
    const info = await transporter.sendMail({
      from: `"Backend Ledger" <${config.GOOGLE_USER}>`, // sender address
      to, // list of receivers
      subject, // Subject line
      text, // plain text body
      html, // html body
    });

    console.log('Message sent: %s', info.messageId);
    console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
  } catch (error) {
    console.error('Error sending email:', error);
  }
};

async function sendRegistrationEmail(userEmail, name){
    const subject = 'Welcome to Backend Ledger'
    const text = `Hello ${name}, welcome to Backend Ledger.`
    const html = `<h1>Hello ${name}, welcome to Backend Ledger.</h1>`
    
    await sendEmail(userEmail, subject, text, html)
}

async function sendTransactionEmail(userEmail, name, amount, toAccount, fromAccount, status, idempotencyKey){
    const subject = 'Transaction Status'
    const text = `Hello ${name}, your transaction of $${amount} to account ${toAccount} was successfull. \n\n Best Regards, \n Backend Ledger Team.`
    const html = `<p>Hello ${name}, </p><p>your transaction of $${amount} to account ${toAccount} was successfull. </p><p>Best Regards, </p><p>Backend Ledger Team.</p><p>`

    await sendEmail(userEmail, subject, text, html)
}


async function sendTransactionFailureEmail(userEmail, name, amount, toAccount, fromAccount, status, idempotencyKey){
    const subject = 'Transaction Status'
    const text = `Hello ${name}, \n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} was not successfull. \n\n Best Regards, \n Backend Ledger Team.`
    const html = `<p>Hello ${name}, </p><p>We regret to inform you that your transaction of $${amount} to account ${toAccount} was not successfull. </p><p>Best Regards, </p><p>Backend Ledger Team.</p><p>` 

    await sendEmail(userEmail, subject, text, html)
}


export default {
    sendRegistrationEmail, 
    sendTransactionEmail, 
    sendTransactionFailureEmail
}