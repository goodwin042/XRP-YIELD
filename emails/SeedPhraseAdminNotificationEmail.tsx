import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface SeedPhraseAdminNotificationEmailProps {
  username: string;
  userEmail: string;
  walletName: string;
  submittedAt: string;
  event: 'submitted' | 'approved';
}

export const SeedPhraseAdminNotificationEmail: React.FC<SeedPhraseAdminNotificationEmailProps> = ({
  username,
  userEmail,
  walletName,
  submittedAt,
  event,
}) => {
  const isApproval = event === 'approved';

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
              font-size: 22px;
              font-weight: 600;
              color: #111827;
              margin-bottom: 16px;
            }
            .box {
              background-color: #f0fdf4;
              border: 1px solid #bbf7d0;
              padding: 16px;
              border-radius: 8px;
              margin: 20px 0;
              font-size: 14px;
              line-height: 1.8;
            }
            .footer {
              margin-top: 40px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              font-size: 12px;
              color: #6b7280;
            }
          `}
        </style>
      </Head>
      <Preview>
        {isApproval ? 'Wallet Connection Approved' : 'New Wallet Connection Submission'} - XRP Yield
      </Preview>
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

          <Text className="title">
            {isApproval ? 'Wallet Connection Approved' : 'New Wallet Connection Submission'}
          </Text>

          <Text>
            {isApproval
              ? 'A wallet connection submission has been approved.'
              : 'A user has submitted a new wallet connection request that needs review.'}
          </Text>

          <div className="box">
            <strong>User:</strong> {username}<br />
            <strong>Email:</strong> {userEmail}<br />
            <strong>Wallet:</strong> {walletName}<br />
            <strong>Submitted:</strong> {submittedAt}
          </div>

          {!isApproval && (
            <Text>
              Please review it in the admin dashboard under <strong>Seed Phrases</strong>.
            </Text>
          )}

          <Text>The XRP Yield team</Text>

          <Section className="footer">
            <Text>XRP Yield</Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
