import { Text } from '@react-email/components';
import * as React from 'react';

import { Layout } from '../components/layout';

interface AccountLockedEmailProps {
  userName: string;
  lockDuration: string;
  ipAddress: string;
}

export function AccountLockedEmail({
  userName,
  lockDuration,
  ipAddress,
}: AccountLockedEmailProps) {
  return (
    <Layout>
      <Text style={{ fontSize: '16px', color: '#333' }}>Hi {userName},</Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        Your account has been temporarily locked due to multiple failed login
        attempts. The lock will expire in {lockDuration}.
      </Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        Failed attempts originated from IP: {ipAddress}
      </Text>
      <Text style={{ fontSize: '14px', color: '#555' }}>
        If this wasn't you, we recommend changing your password after the lock
        expires.
      </Text>
    </Layout>
  );
}
