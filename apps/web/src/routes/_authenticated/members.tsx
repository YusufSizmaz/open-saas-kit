import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { InviteMemberSchema, type InviteMemberInput } from '@opensaas/api-contract';

import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/members')({
  component: MembersPage,
});

function MembersPage() {
  const [showInviteForm, setShowInviteForm] = useState(false);

  const utils = trpc.useUtils();
  const membersQuery = trpc.organization.members.useQuery();
  const invitationsQuery = trpc.organization.invitations.useQuery();

  const invalidateAll = () => {
    utils.organization.members.invalidate();
    utils.organization.invitations.invalidate();
  };

  const updateRoleMutation = trpc.organization.updateMemberRole.useMutation({
    onSuccess: invalidateAll,
  });

  const removeMemberMutation = trpc.organization.removeMember.useMutation({
    onSuccess: invalidateAll,
  });

  const revokeInvitationMutation = trpc.organization.revokeInvitation.useMutation({
    onSuccess: invalidateAll,
  });

  const handleRoleChange = (memberId: string, role: 'admin' | 'member') => {
    updateRoleMutation.mutate({ memberId, role });
  };

  const handleRemoveMember = (memberId: string, name: string) => {
    if (window.confirm(`Are you sure you want to remove ${name} from the organization?`)) {
      removeMemberMutation.mutate({ memberId });
    }
  };

  const handleRevokeInvitation = (invitationId: string, email: string) => {
    if (window.confirm(`Revoke the invitation for ${email}?`)) {
      revokeInvitationMutation.mutate({ invitationId });
    }
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Members</h1>
        <button
          onClick={() => setShowInviteForm((v) => !v)}
          className="inline-flex h-9 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors"
        >
          {showInviteForm ? 'Cancel' : 'Invite Member'}
        </button>
      </div>

      {showInviteForm && (
        <InviteForm
          onSuccess={() => {
            setShowInviteForm(false);
            invalidateAll();
          }}
        />
      )}

      <div className="mt-6 space-y-2">
        {membersQuery.isLoading && (
          <p className="text-sm text-muted-foreground">Loading members...</p>
        )}
        {membersQuery.data?.map((member: any) => (
          <div
            key={member.id}
            className="flex items-center justify-between rounded-lg border p-4"
          >
            <div>
              <p className="font-medium">{member.userName || member.email}</p>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </div>
            <div className="flex items-center gap-3">
              <select
                value={member.role}
                onChange={(e) =>
                  handleRoleChange(member.id, e.target.value as 'admin' | 'member')
                }
                disabled={updateRoleMutation.isPending}
                className="h-9 rounded-md border bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
              >
                <option value="admin">Admin</option>
                <option value="member">Member</option>
              </select>
              <button
                onClick={() =>
                  handleRemoveMember(member.id, member.userName || member.email)
                }
                disabled={removeMemberMutation.isPending}
                className="inline-flex h-9 items-center justify-center rounded-md border border-destructive px-3 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
              >
                Remove
              </button>
            </div>
          </div>
        ))}
        {membersQuery.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">No members found.</p>
        )}
      </div>

      <div className="mt-10">
        <h2 className="text-lg font-semibold">Pending Invitations</h2>
        <div className="mt-4 space-y-2">
          {invitationsQuery.isLoading && (
            <p className="text-sm text-muted-foreground">Loading invitations...</p>
          )}
          {invitationsQuery.data?.map((invitation: any) => (
            <div
              key={invitation.id}
              className="flex items-center justify-between rounded-lg border p-4"
            >
              <div>
                <p className="font-medium">{invitation.email}</p>
                <span className="rounded-full border px-3 py-1 text-xs font-medium capitalize">
                  {invitation.role}
                </span>
              </div>
              <button
                onClick={() => handleRevokeInvitation(invitation.id, invitation.email)}
                disabled={revokeInvitationMutation.isPending}
                className="inline-flex h-9 items-center justify-center rounded-md border border-destructive px-3 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors disabled:opacity-50"
              >
                Revoke
              </button>
            </div>
          ))}
          {invitationsQuery.data?.length === 0 && (
            <p className="text-sm text-muted-foreground">No pending invitations.</p>
          )}
        </div>
      </div>
    </>
  );
}

function InviteForm({ onSuccess }: { onSuccess: () => void }) {
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InviteMemberInput>({
    resolver: zodResolver(InviteMemberSchema),
    defaultValues: { role: 'member' },
  });

  const inviteMutation = trpc.organization.invite.useMutation({
    onSuccess: () => {
      setError('');
      onSuccess();
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const onSubmit = (data: InviteMemberInput) => {
    setError('');
    inviteMutation.mutate(data);
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="mt-4 rounded-lg border p-4 space-y-4"
    >
      {error && (
        <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="flex items-end gap-3">
        <div className="flex-1">
          <label className="text-sm font-medium" htmlFor="invite-email">
            Email
          </label>
          <input
            {...register('email')}
            type="email"
            id="invite-email"
            placeholder="colleague@example.com"
            className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          />
          {errors.email && (
            <p className="mt-1 text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <div>
          <label className="text-sm font-medium" htmlFor="invite-role">
            Role
          </label>
          <select
            {...register('role')}
            id="invite-role"
            className="mt-1 flex h-10 rounded-md border bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          {errors.role && (
            <p className="mt-1 text-sm text-destructive">{errors.role.message}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || inviteMutation.isPending}
          className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 transition-colors disabled:opacity-50"
        >
          {inviteMutation.isPending ? 'Sending...' : 'Send Invite'}
        </button>
      </div>
    </form>
  );
}
