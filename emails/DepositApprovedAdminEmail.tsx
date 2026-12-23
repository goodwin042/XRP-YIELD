import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface DepositApprovedAdminEmailProps {
  username: string;
  userEmail: string;
  amount: number;
  paymentMethod: string;
  transactionId: string;
}

export const DepositApprovedAdminEmail: React.FC<DepositApprovedAdminEmailProps> = ({ 
  username,
  userEmail,
  amount,
  paymentMethod,
  transactionId
}) => {
  return (
    <Html>
      <Head>
        <style>
          {`
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
              margin: 0;
              padding: 0;
              background-color: #f9fafb;
              color: #000000;
            }
            .container {
              max-width: 600px;
              margin: 0 auto;
              padding: 40px 32px;
              background-color: #ffffff;
              border: 1px solid #e5e7eb;
              border-radius: 24px;
            }
            .logo {
              margin-bottom: 40px;
            }
            .title {
              font-size: 24px;
              font-weight: 600;
              color: #111827;
              margin-bottom: 16px;
            }
            .status {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              background-color: #ecfdf5;
              color: #047857;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 1px;
            }
            .amount {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              background-color: #f0fdf4;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 1px;
            }
            .footer {
              margin-top: 60px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              font-size: 12px;
              color: #6b7280;
            }
            .details {
              margin: 20px 0;
              font-size: 14px;
              line-height: 1.6;
            }
          `}
        </style>
      </Head>
      <Preview>Deposit Approved</Preview>
      <Body style={{ backgroundColor: '#f9fafb', margin: 0, padding: '40px 16px' }}>
        <Container className="container">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
            <Img
              src={`${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`}
              alt="XRP Yield"
              width="44"
              height="44"
            />
            <Text style={{ flex: 1, textAlign: 'center', fontSize: '18px', fontWeight: 800, letterSpacing: '0.12em', color: '#111827', margin: 0 }}>
              XRP YIELD
            </Text>
            <div style={{ width: '44px', flexShrink: 0 }} />
          </div>
          
          <Text className="title">Deposit Approved</Text>
          
          <Text>
            A user deposit has been approved and processed:
          </Text>
          
          <div className="status">
            <strong>APPROVED</strong>
          </div>
          
          <div className="amount">
            <strong>${amount.toLocaleString()} XRP</strong>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '0', fontSize: '14px', opacity: 0.9 }}>
            {paymentMethod}
          </Text>
          
          <div className="details">
            <Text>
              User: <strong>{username}</strong><br />
              Email: {userEmail}<br />
              Transaction ID: {transactionId}<br />
              Payment Method: <strong>{paymentMethod}</strong>
            </Text>
          </div>
          
          <Text style={{ textAlign: 'center', margin: '24px 0' }}>
            The funds have been added to the user's account balance.
          </Text>
          
          <Text>
            Best,<br />
            The XRP Yield team
          </Text>
          
          <Section className="footer">
            <Text>
              XRP Yield<br />
              <a href="#" style={{ color: '#6b7280', textDecoration: 'underline' }}>Dashboard</a> • <a href="#" style={{ color: '#6b7280', textDecoration: 'underline' }}>Help Center</a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
