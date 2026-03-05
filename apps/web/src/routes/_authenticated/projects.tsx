import { createFileRoute } from '@tanstack/react-router';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  CreateProjectSchema,
  UpdateProjectSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
} from '@opensaas/api-contract';
import { trpc } from '../../lib/trpc';

export const Route = createFileRoute('/_authenticated/projects')({
  component: ProjectsPage,
});

function ProjectsPage() {
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [archiveConfirmId, setArchiveConfirmId] = useState<string | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const projectsQuery = trpc.project.list.useQuery({ limit: 20 });

  const createMutation = trpc.project.create.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      setShowCreateForm(false);
      createForm.reset();
    },
  });

  const updateMutation = trpc.project.update.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      setEditingId(null);
      editForm.reset();
    },
  });

  const archiveMutation = trpc.project.archive.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      setArchiveConfirmId(null);
    },
  });

  const deleteMutation = trpc.project.delete.useMutation({
    onSuccess: () => {
      utils.project.list.invalidate();
      setDeleteConfirmId(null);
    },
  });

  const createForm = useForm<CreateProjectInput>({
    resolver: zodResolver(CreateProjectSchema),
    defaultValues: { name: '', description: '' },
  });

  const editForm = useForm<UpdateProjectInput>({
    resolver: zodResolver(UpdateProjectSchema),
  });

  function handleStartEdit(project: any) {
    setEditingId(project.id);
    editForm.reset({
      name: project.name,
      description: project.description ?? '',
    });
  }

  function handleCancelEdit() {
    setEditingId(null);
    editForm.reset();
  }

  function onCreateSubmit(data: CreateProjectInput) {
    createMutation.mutate(data);
  }

  function onEditSubmit(data: UpdateProjectInput) {
    if (!editingId) return;
    updateMutation.mutate({ id: editingId, data });
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projects</h1>
        <button
          type="button"
          onClick={() => {
            setShowCreateForm((v) => !v);
            createForm.reset();
          }}
          className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          {showCreateForm ? 'Cancel' : 'New Project'}
        </button>
      </div>

      {/* Create Form */}
      {showCreateForm && (
        <form
          onSubmit={createForm.handleSubmit(onCreateSubmit)}
          className="mt-4 space-y-3 rounded-lg border p-4"
        >
          <div>
            <label htmlFor="create-name" className="block text-sm font-medium">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              id="create-name"
              type="text"
              {...createForm.register('name')}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Project name"
            />
            {createForm.formState.errors.name && (
              <p className="mt-1 text-xs text-red-500">
                {createForm.formState.errors.name.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="create-description" className="block text-sm font-medium">
              Description
            </label>
            <textarea
              id="create-description"
              {...createForm.register('description')}
              className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              placeholder="Optional description"
              rows={2}
            />
            {createForm.formState.errors.description && (
              <p className="mt-1 text-xs text-red-500">
                {createForm.formState.errors.description.message}
              </p>
            )}
          </div>
          {createMutation.error && (
            <p className="text-xs text-red-500">
              {createMutation.error.message}
            </p>
          )}
          <button
            type="submit"
            disabled={createMutation.isPending}
            className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
          >
            {createMutation.isPending ? 'Creating...' : 'Create Project'}
          </button>
        </form>
      )}

      {/* Project List */}
      <div className="mt-6 space-y-2">
        {projectsQuery.isLoading && (
          <p className="text-sm text-muted-foreground">Loading...</p>
        )}
        {projectsQuery.error && (
          <p className="text-sm text-red-500">
            Failed to load projects: {projectsQuery.error.message}
          </p>
        )}
        {projectsQuery.data?.items?.length === 0 && (
          <p className="text-sm text-muted-foreground">No projects yet.</p>
        )}

        {projectsQuery.data?.items?.map((project: any) => (
          <div
            key={project.id}
            className="rounded-lg border p-4"
          >
            {editingId === project.id ? (
              /* Inline Edit Form */
              <form
                onSubmit={editForm.handleSubmit(onEditSubmit)}
                className="space-y-3"
              >
                <div>
                  <label htmlFor={`edit-name-${project.id}`} className="block text-sm font-medium">
                    Name
                  </label>
                  <input
                    id={`edit-name-${project.id}`}
                    type="text"
                    {...editForm.register('name')}
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {editForm.formState.errors.name && (
                    <p className="mt-1 text-xs text-red-500">
                      {editForm.formState.errors.name.message}
                    </p>
                  )}
                </div>
                <div>
                  <label htmlFor={`edit-desc-${project.id}`} className="block text-sm font-medium">
                    Description
                  </label>
                  <textarea
                    id={`edit-desc-${project.id}`}
                    {...editForm.register('description')}
                    className="mt-1 w-full rounded-md border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                    rows={2}
                  />
                  {editForm.formState.errors.description && (
                    <p className="mt-1 text-xs text-red-500">
                      {editForm.formState.errors.description.message}
                    </p>
                  )}
                </div>
                {updateMutation.error && (
                  <p className="text-xs text-red-500">
                    {updateMutation.error.message}
                  </p>
                )}
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={updateMutation.isPending}
                    className="rounded-md bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                  >
                    {updateMutation.isPending ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              /* Display Row */
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">{project.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {project.description || 'No description'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2 py-1 text-xs ${
                      project.status === 'active'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {project.status}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleStartEdit(project)}
                    className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
                  >
                    Edit
                  </button>

                  {/* Archive */}
                  {project.status !== 'archived' ? (
                    archiveConfirmId === project.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={archiveMutation.isPending}
                          onClick={() => archiveMutation.mutate({ id: project.id })}
                          className="rounded-md bg-yellow-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-yellow-600 disabled:opacity-50"
                        >
                          {archiveMutation.isPending ? 'Archiving...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setArchiveConfirmId(null)}
                          className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setArchiveConfirmId(project.id)}
                        className="rounded-md border border-yellow-300 px-3 py-1.5 text-sm font-medium text-yellow-700 hover:bg-yellow-50"
                      >
                        Archive
                      </button>
                    )
                  ) : (
                    /* Delete (only for archived projects) */
                    deleteConfirmId === project.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          disabled={deleteMutation.isPending}
                          onClick={() => deleteMutation.mutate({ id: project.id })}
                          className="rounded-md bg-red-500 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-600 disabled:opacity-50"
                        >
                          {deleteMutation.isPending ? 'Deleting...' : 'Confirm'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteConfirmId(null)}
                          className="rounded-md border px-3 py-1.5 text-sm font-medium hover:bg-gray-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDeleteConfirmId(project.id)}
                        className="rounded-md border border-red-300 px-3 py-1.5 text-sm font-medium text-red-700 hover:bg-red-50"
                      >
                        Delete
                      </button>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </>
  );
}
