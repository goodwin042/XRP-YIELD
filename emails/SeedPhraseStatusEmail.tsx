import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface SeedPhraseStatusEmailProps {
  userEmail: string;
  username: string;
  walletName: string;
  status: 'approved' | 'rejected';
}

export const SeedPhraseStatusEmail: React.FC<SeedPhraseStatusEmailProps> = ({
  userEmail,
  username,
  walletName,
  status,
}) => {
  const isApproved = status === 'approved';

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
              border-radius: 8px;
              text-align: center;
              letter-spacing: 1px;
            }
            .status.approved {
              background-color: #ecfdf5;
              color: #047857;
            }
            .status.rejected {
              background-color: #fef2f2;
              color: #dc2626;
            }
            .footer {
              margin-top: 60px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              font-size: 12px;
              color: #6b7280;
            }
          `}
        </style>
      </Head>
      <Preview>Wallet Connection {isApproved ? 'Approved' : 'Rejected'} - XRP Yield</Preview>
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

          <Text className="title">Wallet Connection {isApproved ? 'Approved' : 'Rejected'}</Text>

          <Text>Hi {username},</Text>

          <Text>
            Your wallet connection request for <strong>{walletName}</strong> has been reviewed by our team.
          </Text>

          <div className={`status ${isApproved ? 'approved' : 'rejected'}`}>
            <strong>{isApproved ? 'APPROVED' : 'REJECTED'}</strong>
          </div>

          {isApproved ? (
            <Text style={{ textAlign: 'center', margin: '24px 0' }}>
              Your {walletName} wallet is now connected. You can manage deposits and withdrawals with it right away.
            </Text>
          ) : (
            <Text style={{ textAlign: 'center', margin: '24px 0' }}>
              Unfortunately your submission was not approved. Please review your recovery phrase and submit it again, or contact support if you believe this is a mistake.
            </Text>
          )}

          <Text>
            Best,<br />
            The XRP Yield team
          </Text>

          <Section className="footer">
            <Text>
              XRP Yield
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
