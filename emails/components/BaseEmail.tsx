import { Html, Head, Preview, Body, Container, Text, Img, Section } from '@react-email/components';
import { LOGO_URL, DASHBOARD_URL, HELP_CENTER_URL } from './brand';
import type { ReactNode } from 'react';

interface BaseEmailProps {
  preview: string;
  title: string;
  children: ReactNode;
}

export const BaseEmail: React.FC<BaseEmailProps> = ({ preview, title, children }) => {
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
            .subtitle {
              font-size: 14px;
              color: #6b7280;
              margin-bottom: 24px;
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
            .details {
              margin: 20px 0;
              font-size: 14px;
              line-height: 1.6;
            }
            .rejection-reason {
              background-color: #fef2f2;
              padding: 16px;
              border-radius: 8px;
              margin: 20px 0;
              font-size: 14px;
            }
            .disclaimer {
              font-size: 13px;
              color: #6b7280;
              margin-top: 20px;
            }
            .full-width-image {
              width: 100%;
              max-width: 560px;
              height: auto;
              margin: 30px 0;
              border-radius: 12px;
            }
            .proof-image {
              width: 100%;
              max-width: 560px;
              height: auto;
              margin: 30px 0;
              border-radius: 8px;
            }
            .address {
              font-family: monospace;
              background-color: #f0fdf4;
              padding: 12px;
              border-radius: 6px;
              word-break: break-all;
              margin: 10px 0;
            }
            .progress {
              background-color: #f0fdf4;
              padding: 24px;
              border-radius: 8px;
              margin: 24px 0;
            }
            .progress-title {
              font-size: 14px;
              font-weight: 600;
              margin-bottom: 16px;
            }
            .progress-bar {
              background-color: #e5e7eb;
              height: 8px;
              border-radius: 4px;
              margin: 16px 0;
              overflow: hidden;
            }
            .progress-fill {
              background-color: #059669;
              height: 100%;
              border-radius: 4px;
            }
            .progress-info {
              display: flex;
              justify-content: space-between;
              margin-top: 8px;
              font-size: 12px;
              color: #6b7280;
            }
            .returns {
              background-color: #f0fdf4;
              padding: 24px;
              border-radius: 8px;
              margin: 24px 0;
            }
            .returns-title {
              font-size: 16px;
              font-weight: 600;
              margin-bottom: 16px;
            }
            .return-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 12px;
              font-size: 14px;
            }
            .return-row:last-child {
              margin-bottom: 0;
              padding-top: 12px;
              border-top: 1px solid #e5e7eb;
            }
            .return-label {
              color: #6b7280;
            }
            .return-value {
              font-weight: 600;
            }
            .positive {
              color: #059669;
            }
            .credit-box {
              background-color: #d1fae5;
              border: 2px solid #059669;
              padding: 24px;
              border-radius: 8px;
              margin: 24px 0;
              text-align: center;
            }
            .credit-amount {
              font-size: 36px;
              font-weight: 800;
              color: #059669;
              margin: 12px 0;
            }
            .credit-label {
              font-size: 14px;
              color: #047857;
              text-transform: uppercase;
              letter-spacing: 0.1em;
            }
            .highlight-box {
              background: linear-gradient(135deg, #059669 0%, #047857 100%);
              color: white;
              padding: 32px;
              border-radius: 16px;
              margin: 32px 0;
              text-align: center;
            }
            .highlight-amount {
              font-size: 48px;
              font-weight: 800;
              margin: 16px 0;
              letter-spacing: 2px;
            }
            .highlight-label {
              font-size: 12px;
              text-transform: uppercase;
              letter-spacing: 2px;
              opacity: 0.9;
              margin-bottom: 8px;
            }
            .badge {
              display: inline-block;
              background-color: #059669;
              color: white;
              padding: 4px 12px;
              border-radius: 12px;
              font-size: 11px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 1px;
              margin-bottom: 16px;
            }
            .feature-list {
              margin: 24px 0;
              padding-left: 20px;
            }
            .feature-item {
              margin-bottom: 8px;
              font-size: 14px;
            }
            .info-box {
              background-color: #f0fdf4;
              border: 1px solid #e5e7eb;
              border-radius: 12px;
              padding: 24px;
              margin: 24px 0;
            }
            .info-label {
              font-size: 11px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.1em;
              color: #6b7280;
              margin-bottom: 4px;
            }
            .info-value {
              font-size: 15px;
              font-weight: 600;
              color: #111827;
              word-break: break-all;
            }
            .info-row {
              margin-bottom: 16px;
              padding-bottom: 16px;
              border-bottom: 1px solid #e5e7eb;
            }
            .info-row:last-child {
              margin-bottom: 0;
              padding-bottom: 0;
              border-bottom: none;
            }
            .message-content {
              font-size: 15px;
              line-height: 1.6;
              color: #111827;
              white-space: pre-wrap;
            }
            .reason-badge {
              display: inline-block;
              background-color: #059669;
              color: white;
              padding: 8px 16px;
              border-radius: 20px;
              font-size: 13px;
              font-weight: 600;
              text-transform: uppercase;
              letter-spacing: 0.05em;
              margin: 16px 0;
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
          `}
        </style>
      </Head>
      <Preview>{preview}</Preview>
      <Body style={{ backgroundColor: '#f9fafb', margin: 0, padding: '40px 16px' }}>
        <Container className="container">
          <div style={{ display: 'flex', alignItems: 'center', marginBottom: '32px' }}>
            <Img
              src={LOGO_URL}
              alt="XRP Yield Platform"
              width="44"
              height="44"
            />
            <Text style={{ flex: 1, textAlign: 'center', fontSize: '18px', fontWeight: 800, letterSpacing: '0.12em', color: '#111827', margin: 0 }}>
              XRP YIELD PLATFORM
            </Text>
            <div style={{ width: '44px', flexShrink: 0 }} />
          </div>

          <Text className="title">{title}</Text>

          {children}

          <Text>
            Best,<br />
            The XRP Yield Platform team
          </Text>

          <Section className="footer">
            <Text>
              XRP Yield Platform<br />
              <a href={DASHBOARD_URL} style={{ color: '#6b7280', textDecoration: 'underline' }}>Dashboard</a> • <a href={HELP_CENTER_URL} style={{ color: '#6b7280', textDecoration: 'underline' }}>Help Center</a>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
};
