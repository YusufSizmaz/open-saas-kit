import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  UpdateOrganizationSchema,
  TransferOwnershipSchema,
  DeleteOrganizationSchema,
  type UpdateOrganizationInput,
  type TransferOwnershipInput,
  type DeleteOrganizationInput,
} from '@opensaas/api-contract';
import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/org-settings')({
  component: OrgSettingsPage,
});

function OrgSettingsPage() {
  const navigate = useNavigate();
  const utils = trpc.useUtils();

  const orgQuery = trpc.organization.get.useQuery();
  const meQuery = trpc.user.me.useQuery();
  const membersQuery = trpc.organization.members.useQuery();

  const [showTransferForm, setShowTransferForm] = useState(false);
  const [showDeleteForm, setShowDeleteForm] = useState(false);

  const [generalSuccess, setGeneralSuccess] = useState('');
  const [brandingSuccess, setBrandingSuccess] = useState('');
  const [transferSuccess, setTransferSuccess] = useState('');

  // --- General form ---
  const generalForm = useForm<UpdateOrganizationInput>({
    resolver: zodResolver(UpdateOrganizationSchema),
    values: {
      name: orgQuery.data?.name || '',
    },
  });

  const updateGeneralMutation = trpc.organization.update.useMutation({
    onSuccess: () => {
      utils.organization.get.invalidate();
      setGeneralSuccess('Organization name updated.');
      setTimeout(() => setGeneralSuccess(''), 3000);
    },
  });

  function onGeneralSubmit(data: UpdateOrganizationInput) {
    setGeneralSuccess('');
    updateGeneralMutation.mutate({ name: data.name });
  }

  // --- Branding form ---
  const brandingForm = useForm<{ logoUrl: string }>({
    values: {
      logoUrl: orgQuery.data?.logoUrl || '',
    },
  });

  const updateBrandingMutation = trpc.organization.update.useMutation({
    onSuccess: () => {
      utils.organization.get.invalidate();
      setBrandingSuccess('Logo updated.');
      setTimeout(() => setBrandingSuccess(''), 3000);
    },
  });

  function onBrandingSubmit(data: { logoUrl: string }) {
    setBrandingSuccess('');
    const logoUrl = data.logoUrl.trim() === '' ? null : data.logoUrl.trim();
    updateBrandingMutation.mutate({ logoUrl });
  }

  // --- Transfer Ownership form ---
  const transferForm = useForm<TransferOwnershipInput>({
    resolver: zodResolver(TransferOwnershipSchema),
    defaultValues: {
      targetMemberId: '',
      password: '',
    },
  });

  const transferMutation = trpc.organization.transferOwnership.useMutation({
    onSuccess: () => {
      utils.organization.get.invalidate();
      utils.organization.members.invalidate();
      setShowTransferForm(false);
      transferForm.reset();
      setTransferSuccess('Ownership transferred successfully.');
      setTimeout(() => setTransferSuccess(''), 5000);
    },
  });

  function onTransferSubmit(data: TransferOwnershipInput) {
    transferMutation.mutate(data);
  }

  // --- Delete Organization form ---
  const deleteForm = useForm<DeleteOrganizationInput>({
    resolver: zodResolver(DeleteOrganizationSchema),
    defaultValues: {
      password: '',
    },
  });

  const deleteMutation = trpc.organization.delete.useMutation({
    onSuccess: () => {
      navigate({ to: '/dashboard' });
    },
  });

  function onDeleteSubmit(data: DeleteOrganizationInput) {
    deleteMutation.mutate(data);
  }

  // Filter out current user from members list for transfer dropdown
  const transferCandidates = (membersQuery.data ?? []).filter(
    (m: any) => m.userId !== meQuery.data?.id && m.email !== meQuery.data?.email,
  );

  return (
    <>
      <h1 className="text-2xl font-bold">Organization Settings</h1>

      <div className="mt-8 space-y-8">
        {/* General */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">General</h2>
          <form onSubmit={generalForm.handleSubmit(onGeneralSubmit)} className="mt-4 space-y-4">
            <div>
              <label htmlFor="org-name" className="text-sm font-medium">
                Organization Name
              </label>
              <input
                id="org-name"
                type="text"
                {...generalForm.register('name')}
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {generalForm.formState.errors.name && (
                <p className="mt-1 text-xs text-red-500">
                  {generalForm.formState.errors.name.message}
                </p>
              )}
            </div>
            <div>
              <label className="text-sm font-medium">Slug</label>
              <p className="mt-1 text-sm text-muted-foreground font-mono">
                {orgQuery.data?.slug || '-'}
              </p>
            </div>
            {updateGeneralMutation.error && (
              <p className="text-xs text-red-500">{updateGeneralMutation.error.message}</p>
            )}
            {generalSuccess && (
              <p className="text-xs text-green-600">{generalSuccess}</p>
            )}
            <button
              type="submit"
              disabled={updateGeneralMutation.isPending}
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {updateGeneralMutation.isPending ? 'Saving...' : 'Save Changes'}
            </button>
          </form>
        </section>

        {/* Branding */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Branding</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Custom branding is available on the Enterprise plan.
          </p>
          <form onSubmit={brandingForm.handleSubmit(onBrandingSubmit)} className="mt-4 space-y-4">
            <div>
              <label htmlFor="logo-url" className="text-sm font-medium">
                Logo URL
              </label>
              <input
                id="logo-url"
                type="text"
                {...brandingForm.register('logoUrl')}
                placeholder="https://example.com/logo.png"
                className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
            </div>
            {updateBrandingMutation.error && (
              <p className="text-xs text-red-500">{updateBrandingMutation.error.message}</p>
            )}
            {brandingSuccess && (
              <p className="text-xs text-green-600">{brandingSuccess}</p>
            )}
            <button
              type="submit"
              disabled={updateBrandingMutation.isPending}
              className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {updateBrandingMutation.isPending ? 'Updating...' : 'Update Branding'}
            </button>
          </form>
        </section>

        {/* Transfer Ownership */}
        <section className="rounded-lg border p-6">
          <h2 className="text-lg font-semibold">Transfer Ownership</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Transfer ownership to another admin member.
          </p>
          {transferSuccess && (
            <p className="mt-2 text-xs text-green-600">{transferSuccess}</p>
          )}
          {!showTransferForm ? (
            <button
              type="button"
              onClick={() => {
                setShowTransferForm(true);
                transferForm.reset();
                transferMutation.reset();
              }}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent transition-colors"
            >
              Transfer Ownership
            </button>
          ) : (
            <form
              onSubmit={transferForm.handleSubmit(onTransferSubmit)}
              className="mt-4 space-y-4"
            >
              <div>
                <label htmlFor="transfer-member" className="block text-sm font-medium">
                  New Owner
                </label>
                <select
                  id="transfer-member"
                  {...transferForm.register('targetMemberId')}
                  className="mt-1 h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">Select a member...</option>
                  {transferCandidates.map((member: any) => (
                    <option key={member.id} value={member.id}>
                      {member.userName || member.email} ({member.email})
                    </option>
                  ))}
                </select>
                {transferForm.formState.errors.targetMemberId && (
                  <p className="mt-1 text-xs text-red-500">
                    {transferForm.formState.errors.targetMemberId.message}
                  </p>
                )}
              </div>
              <div>
                <label htmlFor="transfer-password" className="block text-sm font-medium">
                  Your Password
                </label>
                <input
                  id="transfer-password"
                  type="password"
                  {...transferForm.register('password')}
                  placeholder="Enter your password to confirm"
                  className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {transferForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-500">
                    {transferForm.formState.errors.password.message}
                  </p>
                )}
              </div>
              {transferMutation.error && (
                <p className="text-xs text-red-500">{transferMutation.error.message}</p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={transferMutation.isPending}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
                >
                  {transferMutation.isPending ? 'Transferring...' : 'Confirm Transfer'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowTransferForm(false);
                    transferForm.reset();
                    transferMutation.reset();
                  }}
                  className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Danger Zone */}
        <section className="rounded-lg border border-destructive/50 p-6">
          <h2 className="text-lg font-semibold text-destructive">Danger Zone</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Permanently delete this organization and all its data. This action cannot be undone
            after the 90-day grace period.
          </p>
          {!showDeleteForm ? (
            <button
              type="button"
              onClick={() => {
                setShowDeleteForm(true);
                deleteForm.reset();
                deleteMutation.reset();
              }}
              className="mt-4 inline-flex h-9 items-center justify-center rounded-md border border-destructive px-4 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors"
            >
              Delete Organization
            </button>
          ) : (
            <form
              onSubmit={deleteForm.handleSubmit(onDeleteSubmit)}
              className="mt-4 space-y-4"
            >
              <div>
                <label htmlFor="delete-password" className="block text-sm font-medium">
                  Your Password
                </label>
                <input
                  id="delete-password"
                  type="password"
                  {...deleteForm.register('password')}
                  placeholder="Enter your password to confirm deletion"
                  className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                {deleteForm.formState.errors.password && (
                  <p className="mt-1 text-xs text-red-500">
                    {deleteForm.formState.errors.password.message}
                  </p>
                )}
              </div>
              {deleteMutation.error && (
                <p className="text-xs text-red-500">{deleteMutation.error.message}</p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={deleteMutation.isPending}
                  className="inline-flex h-9 items-center justify-center rounded-md bg-destructive px-4 text-sm font-medium text-destructive-foreground shadow hover:bg-destructive/90 disabled:opacity-50"
                >
                  {deleteMutation.isPending ? 'Deleting...' : 'Confirm Deletion'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteForm(false);
                    deleteForm.reset();
                    deleteMutation.reset();
                  }}
                  className="inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-accent transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}
        </section>
      </div>
    </>
  );
}
