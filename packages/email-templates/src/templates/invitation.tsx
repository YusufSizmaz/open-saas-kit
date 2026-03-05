import { Text, Button, Hr } from '@react-email/components';
import * as React from 'react';

import { Layout } from '../components/layout';

interface InvitationEmailProps {
  inviterName: string;
  organizationName: string;
  role: string;
  acceptUrl: string;
  expiresIn: string;
}

export function InvitationEmail({
  inviterName,
  organizationName,
  role,
  acceptUrl,
  expiresIn,
}: InvitationEmailProps) {
  return (
    <Layout>
      <Text style={{ fontSize: '16px', color: '#333' }}>
        {inviterName} invited you to join{' '}
        <strong>{organizationName}</strong> as a {role}.
      </Text>
      <Button
        href={acceptUrl}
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
        Accept Invitation
      </Button>
      <Hr style={{ borderColor: '#e6ebf1', margin: '20px 0' }} />
      <Text style={{ color: '#666', fontSize: '14px' }}>
        This invitation expires in {expiresIn}.
      </Text>
    </Layout>
  );
}
