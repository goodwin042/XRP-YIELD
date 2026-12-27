import { Text, Section, Hr } from '@react-email/components';
import { BaseEmail } from './components/BaseEmail';
import { APP_URL } from './components/brand';

interface ContactFormEmailProps {
  firstName: string;
  lastName: string;
  email: string;
  contactReason: string;
  message: string;
  submittedAt: string;
}

export const ContactFormEmail: React.FC<ContactFormEmailProps> = ({
  firstName,
  lastName,
  email,
  contactReason,
  message,
  submittedAt
}) => {
  const fullName = `${firstName} ${lastName}`;

  return (
    <BaseEmail preview={`New Contact Form Submission - ${fullName}`} title="New Contact Inquiry">
      <Text className="subtitle">
        A user has submitted a contact form on the XRP Yield Platform.
      </Text>

      <div className="info-box">
        <div className="info-row">
          <Text className="info-label">Contact Information</Text>
          <Text className="info-value">{fullName}</Text>
          <Text className="info-value" style={{ marginTop: '4px' }}>{email}</Text>
        </div>

        <div className="info-row">
          <Text className="info-label">Inquiry Reason</Text>
          <div style={{ marginTop: '8px' }}>
            <div className="reason-badge">
              {contactReason}
            </div>
          </div>
        </div>

        <div className="info-row">
          <Text className="info-label">Message</Text>
          <Text className="message-content" style={{ marginTop: '8px' }}>{message}</Text>
        </div>

        <div className="info-row">
          <Text className="info-label">Submitted At</Text>
          <Text className="info-value" style={{ marginTop: '4px' }}>{submittedAt}</Text>
        </div>
      </div>

      <Hr style={{ margin: '32px 0', border: 'none', borderTop: '1px solid #e5e7eb' }} />

      <Text style={{ fontSize: '14px', color: '#6b7280', textAlign: 'center' }}>
        Please review this inquiry and respond to the user as soon as possible.
      </Text>

      <Section style={{ textAlign: 'center', marginTop: '24px' }}>
        <a
          href={`${APP_URL}/admin/dashboard`}
          style={{ color: '#059669', textDecoration: 'none', fontWeight: 600, fontSize: '14px' }}
        >
          Open Admin Dashboard
        </a>
      </Section>
    </BaseEmail>
  );
};
