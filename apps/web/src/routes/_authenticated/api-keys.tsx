import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CreateApiKeySchema, type CreateApiKeyInput } from '@opensaas/api-contract';

import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/api-keys')({
  component: ApiKeysPage,
});

function ApiKeysPage() {
  const [showForm, setShowForm] = useState(false);
  const [createdKey, setCreatedKey] = useState<{ name: string; key: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const keysQuery = trpc.apiKey.list.useQuery();
  const utils = trpc.useUtils();

  const revokeMutation = trpc.apiKey.revoke.useMutation({
    onSuccess: () => utils.apiKey.list.invalidate(),
  });

  const createMutation = trpc.apiKey.create.useMutation({
    onSuccess: (data) => {
      setCreatedKey({ name: data.name, key: data.key });
      setShowForm(false);
    },
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateApiKeyInput>({
    resolver: zodResolver(CreateApiKeySchema),
  });

  const onSubmit = (data: CreateApiKeyInput) => {
    createMutation.mutate(data);
  };

  const handleDismissCreated = () => {
    setCreatedKey(null);
    setCopied(false);
    reset();
    utils.apiKey.list.invalidate();
  };

  const handleCopy = async (key: string) => {
    await navigator.clipboard.writeText(key);
    setCopied(true);
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">API Keys</h1>
        {!showForm && !createdKey && (
          <button
            onClick={() => setShowForm(true)}
            className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90"
          >
            Create API Key
          </button>
        )}
      </div>

      <p className="mt-2 text-sm text-muted-foreground">
        Manage API keys for programmatic access to your organization.
      </p>

      {createdKey && (
        <div className="mt-6 rounded-lg border border-yellow-500/50 bg-yellow-50 p-4 dark:bg-yellow-950/20">
          <h2 className="font-medium text-yellow-800 dark:text-yellow-200">
            API Key Created
          </h2>
          <p className="mt-1 text-sm text-yellow-700 dark:text-yellow-300">
            Copy your API key now. You will not be able to see it again.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <code className="flex-1 rounded-md bg-yellow-100 px-3 py-2 font-mono text-sm text-yellow-900 dark:bg-yellow-900/40 dark:text-yellow-100">
              {createdKey.key}
            </code>
            <button
              onClick={() => handleCopy(createdKey.key)}
              className="flex h-9 items-center rounded-md border bg-background px-3 text-sm font-medium shadow-sm hover:bg-accent"
            >
              {copied ? 'Copied!' : 'Copy'}
            </button>
          </div>
          <button
            onClick={handleDismissCreated}
            className="mt-3 text-sm text-yellow-700 hover:underline dark:text-yellow-300"
          >
            I have saved my key
          </button>
        </div>
      )}

      {showForm && (
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 rounded-lg border p-4 space-y-4">
          <h2 className="font-medium">Create a new API key</h2>

          {createMutation.error && (
            <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive">
              {createMutation.error.message}
            </div>
          )}

          <div>
            <label className="text-sm font-medium" htmlFor="name">
              Name
            </label>
            <input
              {...register('name')}
              type="text"
              id="name"
              placeholder="e.g. CI/CD Pipeline"
              className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.name && (
              <p className="mt-1 text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="text-sm font-medium" htmlFor="expiresAt">
              Expiration date (optional)
            </label>
            <input
              {...register('expiresAt', {
                setValueAs: (v: string) => (v ? new Date(v) : undefined),
              })}
              type="date"
              id="expiresAt"
              className="mt-1 flex h-10 w-full rounded-md border bg-background px-3 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            />
            {errors.expiresAt && (
              <p className="mt-1 text-sm text-destructive">{errors.expiresAt.message}</p>
            )}
          </div>

          <div className="flex gap-2">
            <button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="flex h-10 items-center rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground shadow hover:bg-primary/90 disabled:opacity-50"
            >
              {createMutation.isPending ? 'Creating...' : 'Create'}
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                reset();
              }}
              className="flex h-10 items-center rounded-md border bg-background px-4 text-sm font-medium shadow-sm hover:bg-accent"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mt-6 space-y-2">
        {keysQuery.data?.map((key: any) => (
          <div key={key.id} className="flex items-center justify-between rounded-lg border p-4">
            <div>
              <p className="font-medium">{key.name}</p>
              <p className="text-sm text-muted-foreground font-mono">{key.keyPrefix}...</p>
              <p className="text-xs text-muted-foreground">
                Created {new Date(key.createdAt).toLocaleDateString()}
                {key.lastUsedAt && ` | Last used ${new Date(key.lastUsedAt).toLocaleDateString()}`}
              </p>
            </div>
            <button
              onClick={() => {
                if (confirm('Revoke this API key? This cannot be undone.')) {
                  revokeMutation.mutate({ id: key.id });
                }
              }}
              className="text-sm text-destructive hover:underline"
            >
              Revoke
            </button>
          </div>
        ))}
        {keysQuery.isLoading && <p className="text-sm text-muted-foreground">Loading...</p>}
        {keysQuery.data?.length === 0 && (
          <p className="text-sm text-muted-foreground">No API keys. Create one to get started.</p>
        )}
      </div>
    </>
  );
}
