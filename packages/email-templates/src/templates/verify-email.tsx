import { Text, Button } from '@react-email/components';
import * as React from 'react';

import { Layout } from '../components/layout';

interface VerifyEmailProps {
  userName: string;
  verifyUrl: string;
}

export function VerifyEmail({ userName, verifyUrl }: VerifyEmailProps) {
  return (
    <Layout>
      <Text style={{ fontSize: '16px', color: '#333' }}>Hi {userName},</Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        Please verify your email address by clicking the button below.
      </Text>
      <Button
        href={verifyUrl}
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
        Verify Email
      </Button>
      <Text style={{ fontSize: '12px', color: '#999' }}>
        If you didn't create an account, you can safely ignore this email.
      </Text>
    </Layout>
  );
}
