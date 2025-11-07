const welcomeEmailTemplate = (userName, verificationLink) => `
<!DOCTYPE html>
<html>
<head>
  <style>
    body {
      font-family: Arial, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .container {
      max-width: 600px;
      margin: 0 auto;
      padding: 20px;
    }
    .header {
      background: linear-gradient(135deg, #6B73FF 0%, #000DFF 100%);
      color: white;
      padding: 30px;
      text-align: center;
      border-radius: 10px 10px 0 0;
    }
    .content {
      background: #fff;
      padding: 30px;
      border-radius: 0 0 10px 10px;
      box-shadow: 0 4px 15px rgba(0, 0, 0, 0.1);
    }
    .button {
      background: #6B73FF;
      color: white;
      padding: 12px 30px;
      text-decoration: none;
      border-radius: 5px;
      display: inline-block;
      margin: 20px 0;
    }
    .footer {
      text-align: center;
      margin-top: 20px;
      color: #666;
      font-size: 14px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>Welcome to Road Hazard Reporter!</h1>
    </div>
    <div class="content">
      <h2>Hello ${userName}!</h2>
      <p>Thank you for joining Road Hazard Reporter. We're excited to have you on board!</p>
      <p>To start using our service and ensure the security of your account, please verify your email address by clicking the button below:</p>
      
      <div style="text-align: center;">
        <a href="${verificationLink}" class="button">Verify Email Address</a>
      </div>
      
      <p>This link will expire in 24 hours for security reasons.</p>
      
      <p>If you didn't create an account, you can safely ignore this email.</p>
      
      <div class="footer">
        <p>Road Hazard Reporter Team</p>
        <p>Need help? Contact us at support@roadhazardreporter.com</p>
      </div>
    </div>
  </div>
</body>
</html>
`;

export default welcomeEmailTemplate;