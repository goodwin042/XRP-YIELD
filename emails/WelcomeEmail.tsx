import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';

interface WelcomeEmailProps {
  username: string;
  userEmail: string;
}

export const WelcomeEmail: React.FC<WelcomeEmailProps> = ({ username, userEmail }) => {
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
            .code {
              font-size: 32px;
              font-weight: 700;
              margin: 24px 0;
              padding: 20px;
              background-color: #f0fdf4;
              border-radius: 8px;
              text-align: center;
              letter-spacing: 2px;
            }
            .footer {
              margin-top: 60px;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
              font-size: 12px;
              color: #6b7280;
            }
            .full-width-image {
              width: 100%;
              max-width: 560px;
              height: auto;
              margin: 30px 0;
              border-radius: 12px;
            }
          `}
        </style>
      </Head>
      <Preview>Welcome to XRP Yield</Preview>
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
          
          <Text className="title">Welcome to XRP Yield</Text>
          
          <Text>
            Hi {username},
          </Text>
          
          <Text>
            Welcome to XRP Yield! Your account has been successfully created and you're ready to start your investment journey.
          </Text>
          
          <Text>
            Your dashboard is ready — explore earn products, track your portfolio, and start putting your assets to work.
          </Text>
          
          <Img 
            src={`${process.env.NEXT_PUBLIC_APP_URL || 'https://xrpyield.vercel.app'}/logo.png`} 
            alt="XRP Yield" 
            className="full-width-image"
          />
          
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
