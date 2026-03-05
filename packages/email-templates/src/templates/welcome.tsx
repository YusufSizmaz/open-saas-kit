import { Text, Button } from '@react-email/components';
import * as React from 'react';

import { Layout } from '../components/layout';

interface WelcomeEmailProps {
  userName: string;
  dashboardUrl: string;
}

export function WelcomeEmail({ userName, dashboardUrl }: WelcomeEmailProps) {
  return (
    <Layout>
      <Text style={{ fontSize: '16px', color: '#333' }}>
        Welcome, {userName}!
      </Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        Thank you for signing up for Open SaaS Kit. Your account is ready to
        go.
      </Text>
      <Button
        href={dashboardUrl}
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
        Go to Dashboard
      </Button>
    </Layout>
  );
}
