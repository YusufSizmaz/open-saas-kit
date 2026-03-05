import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  ChangePasswordSchema,
  type ChangePasswordInput,
  DeleteAccountSchema,
  type DeleteAccountInput,
} from '@opensaas/api-contract';

import { trpc } from '../../lib/trpc';
import { useAuthStore } from '../../stores/auth.store';

export const Route = createFileRoute('/_authenticated/settings')({
  component: SettingsPage,
});

function SettingsPage() {
  const meQuery = trpc.user.me.useQuery();

  return (
    <>
      <h1 className="text-2xl font-bold">Settings</h1>

      <div className="mt-8 space-y-8">
        <ProfileSection name={meQuery.data?.name ?? ''} email={meQuery.data?.email ?? ''} />

        <ChangePasswordSection />

        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Data Export</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Download all your data in JSON format (GDPR compliant).
          </p>
          <ExportButton />
        </section>

        <DeleteAccountSection />
      </div>
    </>
  );
}

function ProfileSection({ name, email }: { name: string; email: string }) {
  const [editName, setEditName] = useState('');
  const [initialized, setInitialized] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');
  const utils = trpc.useUtils();

  // Sync initial value once loaded
  if (name && !initialized) {
    setEditName(name);
    setInitialized(true);
  }

  const updateMutation = trpc.user.update.useMutation({
    onSuccess: () => {
      utils.user.me.invalidate();
      setSuccessMsg('Profile updated successfully.');
      setError('');
    },
    onError: (err) => {
      setError(err.message);
      setSuccessMsg('');
    },
  });

  const handleSave = () => {
    setSuccessMsg('');
    setError('');
    if (editName.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    updateMutation.mutate({ name: editName.trim() });
  };

  return (
    <section className="rounded-lg border p-6">
      <h2 className="text-lg font-semibold">Profile</h2>
      <div className="mt-4 space-y-4">
        <div>
          <label className="text-sm font-medium" htmlFor="profile-name">
            Name
          </label>
          <div className="mt-1 flex gap-2">
            <input
              id="profile-name"
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="flex h-10 w-full max-w-sm rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            <button
              onClick={handleSave}
              disabled={updateMutation.isPending}
              className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save'}
            </button>
          </div>
          {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
          {successMsg && <p className="mt-1 text-sm text-green-600">{successMsg}</p>}
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <p className="mt-1 text-sm text-muted-foreground">{email || '-'}</p>
        </div>
      </div>
    </section>
  );
}

function ChangePasswordSection() {
  const [successMsg, setSuccessMsg] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ChangePasswordInput & { confirmPassword: string }>({
    resolver: zodResolver(ChangePasswordSchema),
  });

  const changePasswordMutation = trpc.user.changePassword.useMutation({
    onSuccess: () => {
      setSuccessMsg('Password changed successfully.');
      setError('');
      reset();
    },
    onError: (err) => {
      setError(err.message);
      setSuccessMsg('');
    },
  });

  const onSubmit = (data: ChangePasswordInput & { confirmPassword: string }) => {
    setSuccessMsg('');
    setError('');
    if (data.newPassword !== data.confirmPassword) {
      setError('New passwords do not match.');
      return;
    }
    changePasswordMutation.mutate({
      currentPassword: data.currentPassword,
      newPassword: data.newPassword,
    });
  };

  return (
    <section className="rounded-lg border p-6">
      <h2 className="text-lg font-semibold">Change Password</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Update your password to keep your account secure.
      </p>

      {error && (
        <div className="mt-4 rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}
      {successMsg && (
        <div className="mt-4 rounded-md bg-green-50 p-3 text-sm text-green-700">
          {successMsg}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="mt-4 space-y-4 max-w-sm">
        <div>
          <label className="text-sm font-medium" htmlFor="currentPassword">
            Current Password
          </label>
          <input
            {...register('currentPassword')}
            type="password"
            id="currentPassword"
            className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.currentPassword && (
            <p className="mt-1 text-sm text-destructive">{errors.currentPassword.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium" htmlFor="newPassword">
            New Password
          </label>
          <input
            {...register('newPassword')}
            type="password"
            id="newPassword"
            className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.newPassword && (
            <p className="mt-1 text-sm text-destructive">{errors.newPassword.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium" htmlFor="confirmPassword">
            Confirm New Password
          </label>
          <input
            {...register('confirmPassword')}
            type="password"
            id="confirmPassword"
            className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.confirmPassword && (
            <p className="mt-1 text-sm text-destructive">{errors.confirmPassword.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || changePasswordMutation.isPending}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
        >
          {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
        </button>
      </form>
    </section>
  );
}

function DeleteAccountSection() {
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState('');
  const logout = useAuthStore((s) => s.logout);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeleteAccountInput>({
    resolver: zodResolver(DeleteAccountSchema),
  });

  const deleteMutation = trpc.user.deleteAccount.useMutation({
    onSuccess: () => {
      logout();
      navigate({ to: '/login' });
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const onSubmit = (data: DeleteAccountInput) => {
    setError('');
    deleteMutation.mutate(data);
  };

  return (
    <section className="rounded-lg border border-destructive/50 p-6">
      <h2 className="text-lg font-semibold text-destructive">Danger Zone</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Permanently delete your account. This action cannot be undone after the 30-day grace period.
      </p>

      {!showConfirm ? (
        <button
          onClick={() => setShowConfirm(true)}
          className="mt-4 inline-flex h-9 items-center justify-center rounded-md border border-destructive px-4 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
        >
          Delete Account
        </button>
      ) : (
        <div className="mt-4 space-y-4 max-w-sm">
          <p className="text-sm font-medium text-destructive">
            Enter your password to confirm account deletion.
          </p>

          {error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="text-sm font-medium" htmlFor="delete-password">
                Password
              </label>
              <input
                {...register('password')}
                type="password"
                id="delete-password"
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {errors.password && (
                <p className="mt-1 text-sm text-destructive">{errors.password.message}</p>
              )}
            </div>

            <div className="flex gap-2">
              <button
                type="submit"
                disabled={deleteMutation.isPending}
                className="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow hover:bg-destructive/90 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Confirm Delete'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowConfirm(false);
                  setError('');
                }}
                className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium shadow-sm hover:bg-accent transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}

function ExportButton() {
  const exportQuery = trpc.user.exportData.useQuery(undefined, { enabled: false });

  const handleExport = async () => {
    const result = await exportQuery.refetch();
    if (result.data) {
      const blob = new Blob([JSON.stringify(result.data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `data-export-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <button
      onClick={handleExport}
      disabled={exportQuery.isFetching}
      className="mt-4 inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium shadow-sm hover:bg-accent transition-colors disabled:opacity-50"
    >
      {exportQuery.isFetching ? 'Exporting...' : 'Export My Data'}
    </button>
  );
}
