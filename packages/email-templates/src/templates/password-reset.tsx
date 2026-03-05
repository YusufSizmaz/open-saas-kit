import { Text, Button } from '@react-email/components';
import * as React from 'react';

import { Layout } from '../components/layout';

interface PasswordResetEmailProps {
  userName: string;
  resetUrl: string;
}

export function PasswordResetEmail({
  userName,
  resetUrl,
}: PasswordResetEmailProps) {
  return (
    <Layout>
      <Text style={{ fontSize: '16px', color: '#333' }}>Hi {userName},</Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        We received a request to reset your password. Click the button below to
        choose a new password.
      </Text>
      <Button
        href={resetUrl}
        style={{
          backgroundColor: '#1e293b',
          borderRadius: '5px',
          color: '#fff',
          fontSize: '14px',
          fontWeight: 'bold',
          textDecoration: 'none',
          textAlign: 'center' as const,
          display: 'block',
          padding: '12px 20px',
        }}
      >
        Reset Password
      </Button>
      <Text style={{ fontSize: '12px', color: '#999' }}>
        If you didn't request this, you can safely ignore this email. The link
        expires in 1 hour.
      </Text>
    </Layout>
  );
}
