require('dotenv').config();
const nodemailer = require('nodemailer');
const path = require('path');

// ---- generate PDF from HTML report ----
async function generateTestReportPDF() {
  const { chromium } = require('playwright');
  const reportPath = path.join(__dirname, "playwright-report", "index.html");

  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto("file://" + reportPath, { waitUntil: "networkidle" });

  const pdfBuffer = await page.pdf({
    format: "A4",
    printBackground: true
  });

  await browser.close();
  return pdfBuffer;
}

// -------------------- BREVO EMAIL SENDER --------------------
async function sendTestReportEmail() {
  const emailConfig = {
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT),
    secure: process.env.EMAIL_SECURE === 'true',
    user: process.env.EMAIL_USER,
    password: process.env.EMAIL_PASS,
    from: process.env.EMAIL_FROM,
  };

  if (!emailConfig.user || !emailConfig.password) {
    console.error('❌ Missing Brevo SMTP credentials in .env file');
    process.exit(1);
  }

//  const recipientEmail = [
//   "shubhambandkar08@gmail.com",
//   "sb@enpointe.io",
//   "uzer.sayed@enpointe.io",
//   "farhanah.warsi@enpointe.io",
//   "priyanshu.singh@enpointe.io",
//   "oshi.pandey@enpointe.io"
// ];


//sb@enpointe.io,uzer.sayed@enpointe.io,farhanah.warsi@enpointe.io,priyanshu.singh@enpointe.io,oshi.pandey@enpointe.io


const recipientEmail = process.env.RECIPIENT_EMAILS
  ? process.env.RECIPIENT_EMAILS.split(",").map(e => e.trim())
  : [];

console.log("Emails:", recipientEmail);

  console.log('Preparing to send report email through Brevo...');

  try {
    const transporter = nodemailer.createTransport({
      host: emailConfig.host,
      port: emailConfig.port,
      secure: emailConfig.secure,
      auth: {
        user: emailConfig.user,
        pass: emailConfig.password,
      },
    });

    await transporter.verify();
    console.log('Brevo SMTP Verified ✔');

    // Generate PDF from HTML report
    const pdfBuffer = await generateTestReportPDF();
    console.log(`PDF Generated (${(pdfBuffer.length / 1024).toFixed(2)} KB)`);

    // const mailOptions = {
    //   from: emailConfig.from,
    //   to: recipientEmail,
    //   subject: 'Test Report - Automated Testing System',
    //   text: 'Attached is your automated Playwright test report.',

    //   attachments: [
    //     {
    //       filename: `Test_Report_${new Date().toISOString().split('T')[0]}.pdf`,
    //       content: pdfBuffer,
    //       contentType: 'application/pdf',
    //     },
    //   ],
    // };

    const mailOptions = {
  from: emailConfig.from,
  to: recipientEmail,
  subject: 'People Matters Website Automation Testing Report',

  text: `Hi Team,

I have attached the People Matters website automation testing report in PDF format.
Please check and let me know if anything else is needed.

Thanks & Regards,
Shubham Bandkar`,
  
  attachments: [
    {
      filename: `PeopleMatters_Test_Report_${new Date().toISOString().split('T')[0]}.pdf`,
      content: pdfBuffer,
      contentType: 'application/pdf',
    },
  ],
};

    const info = await transporter.sendMail(mailOptions);

    console.log('✔ Email sent via Brevo');
    console.log(`Message ID: ${info.messageId}`);
    console.log(`Sent To: ${recipientEmail}`);

  } catch (error) {
    console.error('❌ Brevo email error:', error.message);
    process.exit(1);
  }
}

// Run
if (require.main === module) {
  sendTestReportEmail()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Fatal Error:', error);
      process.exit(1);
    });
}

module.exports = { sendTestReportEmail };
