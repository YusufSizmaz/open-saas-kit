import {
  Html,
  Head,
  Body,
  Container,
  Section,
  Text,
  Hr,
} from '@react-email/components';
import * as React from 'react';

import { emailConfig } from '../config';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  return (
    <Html>
      <Head />
      <Body
        style={{
          backgroundColor: '#f6f9fc',
          fontFamily:
            '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
        }}
      >
        <Container
          style={{
            backgroundColor: '#ffffff',
            margin: '0 auto',
            padding: '20px 0 48px',
            marginBottom: '64px',
            maxWidth: '580px',
          }}
        >
          <Section style={{ padding: '0 48px' }}>
            <Text
              style={{
                fontSize: '24px',
                fontWeight: 'bold',
                color: emailConfig.brandColor,
              }}
            >
              {emailConfig.brandName}
            </Text>
            {children}
            <Hr style={{ borderColor: '#e6ebf1', margin: '20px 0' }} />
            <Text style={{ color: '#8898aa', fontSize: '12px' }}>
              {emailConfig.companyName}
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}
