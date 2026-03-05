import { createFileRoute, Link, useSearch } from '@tanstack/react-router';
import { useEffect, useState } from 'react';

import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_auth/verify-email')({
  component: VerifyEmailPage,
  validateSearch: (search: Record<string, unknown>) => ({
    token: (search['token'] as string) || '',
  }),
});

function VerifyEmailPage() {
  const { token } = useSearch({ from: '/_auth/verify-email' });
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [error, setError] = useState('');

  const verifyMutation = trpc.auth.verifyEmail.useMutation({
    onSuccess: () => setStatus('success'),
    onError: (err) => {
      setError(err.message);
      setStatus('error');
    },
  });

  useEffect(() => {
    if (token) {
      verifyMutation.mutate({ token });
    } else {
      setError('No verification token provided.');
      setStatus('error');
    }
  }, [token]);

  if (status === 'loading') {
    return (
      <>
        <h1 className="text-2xl font-bold">Verifying your email...</h1>
        <p className="mt-2 text-sm text-muted-foreground">Please wait.</p>
      </>
    );
  }

  if (status === 'success') {
    return (
      <>
        <h1 className="text-2xl font-bold">Email verified</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your email has been verified successfully.
        </p>
        <Link
          to="/login"
          className="mt-6 flex h-10 w-full items-center justify-center rounded-md bg-primary text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
        >
          Sign in
        </Link>
      </>
    );
  }

  return (
    <>
      <h1 className="text-2xl font-bold">Verification failed</h1>
      <div className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
        {error || 'The verification link is invalid or has expired.'}
      </div>
      <Link
        to="/login"
        className="mt-6 flex h-10 w-full items-center justify-center rounded-md border text-sm font-medium shadow-sm hover:bg-accent"
      >
        Back to sign in
      </Link>
    </>
  );
}
