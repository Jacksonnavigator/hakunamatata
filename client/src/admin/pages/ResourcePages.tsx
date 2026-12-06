// Generic list + edit screens driven by admin/resources.ts.
import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FormProvider, useFieldArray, useForm, useFormContext, type FieldValues, type Resolver } from 'react-hook-form';
import NotFoundPage from '@/pages/NotFoundPage';
import { ApiError } from '@/lib/api';
import { inputClass } from '@/components/form/Field';
import { Button } from '@/components/ui/Button';
import { admin } from '../api';
import { AdminHead, ConfirmDialog, Notice, PageHeader, PublishedBadge } from '../ui';
import { RESOURCES, optionLabel, toForm, type FieldDef, type ResourceConfig, type Row } from '../resources';

const useResource = () => {
  const { resource } = useParams<{ resource: string }>();
  return RESOURCES.find((r) => r.path === resource);
};

// ---------------------------------------------------------------- list

export function ResourceListPage() {
  const config = useResource();
  if (!config) return <NotFoundPage />;
  return <ResourceList key={config.path} config={config} />;
}

function ResourceList({ config }: { config: ResourceConfig }) {
  const queryClient = useQueryClient();
  const location = useLocation();
  const [notice, setNotice] = useState<string | null>((location.state as { notice?: string } | null)?.notice ?? null);
  const [target, setTarget] = useState<Row | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const list = useQuery({ queryKey: ['admin', config.path], queryFn: () => admin.get<{ data: Row[] }>(`/${config.path}`) });

  const refresh = () => queryClient.invalidateQueries();
  const remove = useMutation({
    mutationFn: (row: Row) => admin.del(`/${config.path}/${row.id}`),
    onSuccess: async (_d, row) => {
      setTarget(null);
      setNotice(`Deleted "${config.title(row)}".`);
      await refresh();
    },
    onError: (err) => setDeleteError(err instanceof ApiError ? err.message : 'Could not delete.'),
  });
  const setPublished = useMutation({
    mutationFn: ({ row, published }: { row: Row; published: boolean }) => admin.patch(`/tours/${row.id}/published`, { published }),
    onSuccess: async (_d, { row, published }) => {
      setTarget(null);
      setNotice(`${published ? 'Published' : 'Unpublished'} "${config.title(row)}".`);
      await refresh();
    },
  });

  const blocked = config.path === 'tours' && target && Number(target.bookingCount) > 0;
  const openDelete = (row: Row) => {
    setDeleteError(null);
    setTarget(row);
  };

  return (
    <div>
      <AdminHead title={config.label} />
      <PageHeader title={config.label}>
        {!config.fixed && (
          <Link to={`/admin/${config.path}/new`} className="inline-flex items-center rounded-full bg-acacia-800 px-5 py-2.5 text-sm font-medium text-sand-50 hover:bg-acacia-700">
            New {config.singular}
          </Link>
        )}
      </PageHeader>
      {notice && (
        <div className="mb-4">
          <Notice tone="success">{notice}</Notice>
        </div>
      )}
      {list.isPending && <p className="text-ink-500">Loading…</p>}
      {list.isError && <Notice tone="error">Could not load {config.label.toLowerCase()}.</Notice>}
      {list.data && (
        <div className="overflow-x-auto rounded-xl border border-sand-200 bg-white">
          <table className="w-full min-w-[40rem] text-left text-sm">
            <thead className="bg-sand-100 text-ink-700">
              <tr>
                {config.columns.map((c) => (
                  <th key={c.header} className="p-3">
                    {c.header}
                  </th>
                ))}
                {config.publishable && <th className="p-3">Status</th>}
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-sand-200">
              {list.data.data.length === 0 && (
                <tr>
                  <td colSpan={config.columns.length + 2} className="p-4 text-ink-500">
                    Nothing here yet.
                  </td>
                </tr>
              )}
              {list.data.data.map((row) => {
                const url = config.publicUrl?.(row);
                return (
                  <tr key={row.id} data-row={String(row.slug ?? row.id)}>
                    {config.columns.map((c, i) => (
                      <td key={c.header} className="p-3">
                        {i === 0 ? (
                          <Link to={`/admin/${config.path}/${row.id}`} className="font-medium text-earth-700 underline">
                            {c.cell(row)}
                          </Link>
                        ) : (
                          c.cell(row)
                        )}
                      </td>
                    ))}
                    {config.publishable && (
                      <td className="p-3">
                        <PublishedBadge published={Boolean(row.published)} />
                      </td>
                    )}
                    <td className="p-3">
                      <div className="flex flex-wrap justify-end gap-3 whitespace-nowrap">
                        {url && (
                          <a href={url} target="_blank" rel="noopener" className="text-earth-700 underline">
                            View
                          </a>
                        )}
                        {config.path === 'tours' && (
                          <button type="button" className="text-acacia-800 underline" onClick={() => setPublished.mutate({ row, published: !row.published })}>
                            {row.published ? 'Unpublish' : 'Publish'}
                          </button>
                        )}
                        {!config.fixed && (
                          <button type="button" className="text-earth-700 underline" onClick={() => openDelete(row)} aria-label={`Delete ${config.title(row)}`}>
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={target !== null}
        title={blocked ? 'This tour cannot be deleted' : `Delete this ${config.singular}?`}
        onClose={() => setTarget(null)}
        onConfirm={blocked || !target ? undefined : () => remove.mutate(target)}
        busy={remove.isPending}
        extraAction={
          target && (blocked || deleteError) && config.path === 'tours' && target.published ? (
            <Button variant="secondary" onClick={() => setPublished.mutate({ row: target, published: false })} disabled={setPublished.isPending}>
              Unpublish instead
            </Button>
          ) : undefined
        }
      >
        {target &&
          (blocked ? (
            <p>
              “{config.title(target)}” has {String(target.bookingCount)} booking{Number(target.bookingCount) === 1 ? '' : 's'}, so deleting it would break booking
              records. {target.published ? 'Unpublish it instead to hide it from the website.' : 'It is already unpublished and hidden from the website.'}
            </p>
          ) : (
            <p>
              “{config.title(target)}” will be permanently deleted. This cannot be undone.
            </p>
          ))}
        {deleteError && (
          <div className="mt-3">
            <Notice tone="error">{deleteError}</Notice>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}

// ---------------------------------------------------------------- edit

export function ResourceEditPage() {
  const config = useResource();
  const { id } = useParams<{ id: string }>();
  if (!config || !id) return <NotFoundPage />;
  return <ResourceEdit key={`${config.path}/${id}`} config={config} id={id === 'new' ? null : id} />;
}

/** Shared schema resolver that keeps nested paths readable ("Itinerary day 2 › title: Required"). */
function resolverFor(config: ResourceConfig): Resolver<FieldValues> {
  return async (values) => {
    const result = await config.schema.safeParseAsync(values);
    if (result.success) return { values: result.data, errors: {} };
    const errors: Record<string, { type: string; message: string }> = {};
    for (const issue of result.error.issues) {
      const [top, index, sub] = issue.path.map(String);
      const key = top ?? 'root';
      const def = config.fields.find((f) => f.name === key);
      const where = def?.kind === 'list' && index !== undefined ? `${def.itemLabel} ${Number(index) + 1}${sub ? ` › ${sub}` : ''}: ` : '';
      errors[key] ??= { type: issue.code, message: where + issue.message };
    }
    return { values: {}, errors };
  };
}

function ResourceEdit({ config, id }: { config: ResourceConfig; id: string | null }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [formError, setFormError] = useState<string | null>(null);
  const existing = useQuery({
    queryKey: ['admin', config.path, 'detail', id],
    queryFn: () => admin.get<{ data: Row }>(`/${config.path}/${id}`),
    enabled: id !== null,
    retry: false,
  });
  const methods = useForm<FieldValues>({ resolver: resolverFor(config), defaultValues: config.defaults() });
  const { handleSubmit, reset, setError, formState } = methods;

  useEffect(() => {
    if (existing.data) reset({ ...config.defaults(), ...toForm(config.fields, existing.data.data) });
  }, [existing.data, reset, config]);

  async function onSubmit(values: FieldValues) {
    setFormError(null);
    try {
      if (id) await admin.put(`/${config.path}/${id}`, values);
      else await admin.post(`/${config.path}`, values);
      await queryClient.invalidateQueries();
      navigate(`/admin/${config.path}`, { state: { notice: `Saved "${config.title({ ...values, id: id ?? '' } as Row)}".` } });
    } catch (err) {
      if (err instanceof ApiError) {
        const entries = Object.entries(err.fieldErrors);
        for (const [k, msgs] of entries) setError(k, { message: msgs[0] });
        setFormError(entries.length ? 'Please fix the highlighted fields.' : err.message);
      } else setFormError('Could not save. Please try again.');
    }
  }

  if (id && existing.isError)
    return existing.error instanceof ApiError && (existing.error.status === 404 || existing.error.status === 400) ? <NotFoundPage /> : <Notice tone="error">Could not load.</Notice>;
  if (id && !existing.data) return <p className="text-ink-500">Loading…</p>;

  const heading = id ? `Edit ${config.singular}` : `New ${config.singular}`;
  const errorCount = Object.keys(formState.errors).length;
  return (
    <div className="max-w-5xl">
      <AdminHead title={heading} />
      <p className="mb-2 text-sm">
        <Link to={`/admin/${config.path}`} className="text-earth-700 underline">
          ← Back to {config.label.toLowerCase()}
        </Link>
      </p>
      <PageHeader title={heading} />
      <FormProvider {...methods}>
        <form noValidate onSubmit={handleSubmit(onSubmit, () => setFormError('Please fix the highlighted fields.'))} className="space-y-6">
          <div className="grid gap-5 rounded-xl border border-sand-200 bg-white p-5 md:grid-cols-2">
            {config.fields.map((f) => (
              <FieldControl key={f.name} def={f} name={f.name} />
            ))}
          </div>
          {formError && (
            <Notice tone="error">
              {formError}
              {errorCount > 0 && ` (${errorCount} field${errorCount === 1 ? '' : 's'})`}
            </Notice>
          )}
          <div className="flex gap-3">
            <Button type="submit" variant="secondary" disabled={formState.isSubmitting}>
              {formState.isSubmitting ? 'Saving…' : `Save ${config.singular}`}
            </Button>
            <Link to={`/admin/${config.path}`} className="inline-flex items-center rounded-full border border-acacia-800/30 px-5 py-2.5 text-sm font-medium text-acacia-800">
              Cancel
            </Link>
          </div>
        </form>
      </FormProvider>
    </div>
  );
}

const fieldId = (name: string) => `f-${name.replace(/\./g, '-')}`;

function FieldControl({ def, name, nested = false }: { def: FieldDef; name: string; nested?: boolean }) {
  const { register, formState } = useFormContext();
  const id = fieldId(name);
  const error = nested ? undefined : (formState.errors[name]?.message as string | undefined);
  const hint = def.hint;
  const describe = [hint ? `${id}-hint` : '', error ? `${id}-error` : ''].filter(Boolean).join(' ') || undefined;
  const common = { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': describe };
  const wide = def.wide || def.kind === 'list' ? 'md:col-span-2' : '';

  let control;
  switch (def.kind) {
    case 'checkbox':
      return (
        <div className={`flex items-center gap-3 self-end py-2 ${wide}`}>
          <input type="checkbox" className="size-5 accent-acacia-800" {...common} {...register(name)} />
          <label htmlFor={id} className="text-sm font-medium text-ink-700">
            {def.label}
          </label>
        </div>
      );
    case 'textarea':
    case 'lines':
      control = <textarea rows={def.kind === 'lines' ? 5 : (('rows' in def && def.rows) || 4)} className={`${inputClass} h-auto py-2`} {...common} {...register(name)} />;
      break;
    case 'number':
      control = <input type="number" inputMode="numeric" className={inputClass} {...common} {...register(name, { valueAsNumber: true })} />;
      break;
    case 'date':
      control = <input type="date" className={inputClass} {...common} {...register(name)} />;
      break;
    case 'select':
      control = (
        <select className={inputClass} {...common} {...register(name)}>
          {def.options.map((o) => (
            <option key={o} value={o}>
              {optionLabel(o)}
            </option>
          ))}
        </select>
      );
      break;
    case 'image':
      control = <ImageField name={name} common={common} />;
      break;
    case 'parks':
      return <ParksField def={def} name={name} error={error} className={wide} />;
    case 'route':
      control = <RouteSelect name={name} common={common} />;
      break;
    case 'list':
      return <ListField def={def} name={name} error={error} />;
    default:
      control = <input type="text" className={inputClass} {...common} {...register(name)} />;
  }
  return (
    <div className={wide}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-ink-700">
        {def.label}
      </label>
      {control}
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-sm text-ink-500">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1 text-sm font-medium text-earth-700">
          {error}
        </p>
      )}
    </div>
  );
}

type Common = { id: string; 'aria-invalid'?: boolean; 'aria-describedby'?: string };

function ImageField({ name, common }: { name: string; common: Common }) {
  const { register, setValue, watch } = useFormContext();
  const value = watch(name) as string;
  const fileRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<{ tone: 'error' | 'info'; text: string } | null>(null);

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setStatus({ tone: 'info', text: 'Uploading…' });
    try {
      const res = await admin.upload(file);
      setValue(name, res.data.url, { shouldDirty: true, shouldValidate: true });
      setStatus(null);
    } catch (err) {
      setStatus({ tone: 'error', text: err instanceof ApiError ? err.message : 'Upload failed.' });
    }
  }

  return (
    <div className="flex flex-wrap items-start gap-4">
      {value && /^\/(images|uploads)\//.test(value) && <img src={value} alt="" className="h-20 w-32 rounded-lg border border-sand-200 bg-sand-100 object-cover" />}
      <div className="min-w-60 grow space-y-2">
        <input type="text" placeholder="/uploads/… or /images/…" className={inputClass} {...common} {...register(name)} />
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" id={`${common.id}-file`} onChange={onFile} tabIndex={-1} />
          <Button type="button" variant="ghost" onClick={() => fileRef.current?.click()}>
            Upload image
          </Button>
          <span className="text-xs text-ink-500">JPEG, PNG or WebP, up to 5 MB</span>
        </div>
        {status && <Notice tone={status.tone}>{status.text}</Notice>}
      </div>
    </div>
  );
}

function ParksField({ def, name, error, className }: { def: FieldDef; name: string; error?: string; className: string }) {
  const { register } = useFormContext();
  const parks = useQuery({ queryKey: ['admin', 'parks'], queryFn: () => admin.get<{ data: Row[] }>('/parks') });
  return (
    <fieldset className={className} aria-describedby={error ? `${fieldId(name)}-error` : undefined}>
      <legend className="mb-1.5 text-sm font-medium text-ink-700">{def.label}</legend>
      <div className="grid max-h-56 grid-cols-1 gap-1 overflow-y-auto rounded-lg border border-sand-300 p-3 sm:grid-cols-2 lg:grid-cols-3">
        {parks.data?.data.map((p) => (
          <label key={p.id} className="flex items-center gap-2 text-sm">
            <input type="checkbox" value={String(p.slug)} className="size-4 accent-acacia-800" {...register(name)} />
            {String(p.name)}
          </label>
        ))}
      </div>
      {error && (
        <p id={`${fieldId(name)}-error`} className="mt-1 text-sm font-medium text-earth-700">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function RouteSelect({ name, common }: { name: string; common: Common }) {
  const { register } = useFormContext();
  const routes = useQuery({ queryKey: ['admin', 'routes'], queryFn: () => admin.get<{ data: Row[] }>('/routes') });
  return (
    <select className={inputClass} {...common} {...register(name)}>
      <option value="">None</option>
      {routes.data?.data.map((r) => (
        <option key={r.id} value={String(r.slug)}>
          {String(r.name)}
        </option>
      ))}
    </select>
  );
}

function ListField({ def, name, error }: { def: Extract<FieldDef, { kind: 'list' }>; name: string; error?: string }) {
  const { control } = useFormContext();
  const { fields, append, remove, move } = useFieldArray({ control, name });
  return (
    <fieldset className="md:col-span-2" aria-describedby={error ? `${fieldId(name)}-error` : undefined}>
      <legend className="mb-2 text-sm font-medium text-ink-700">
        {def.label} <span className="font-normal text-ink-500">({fields.length})</span>
      </legend>
      {error && (
        <p id={`${fieldId(name)}-error`} className="mb-2 text-sm font-medium text-earth-700">
          {error}
        </p>
      )}
      <ol className="space-y-3">
        {fields.map((item, i) => (
          <li key={item.id} className="rounded-xl border border-sand-200 bg-sand-50 p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <p className="font-medium">
                {def.itemLabel} {i + 1}
              </p>
              <div className="flex gap-3 text-sm">
                <button type="button" className="underline disabled:opacity-40" disabled={i === 0} onClick={() => move(i, i - 1)}>
                  Move up
                </button>
                <button type="button" className="text-earth-700 underline" onClick={() => remove(i)}>
                  Remove
                </button>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              {def.fields.map((sub) => (
                <FieldControl key={sub.name} def={sub} name={`${name}.${i}.${sub.name}`} nested />
              ))}
            </div>
          </li>
        ))}
      </ol>
      <Button
        type="button"
        variant="ghost"
        className="mt-3"
        onClick={() => {
          const item = def.empty();
          if ('day' in item) item.day = fields.length + 1;
          append(item);
        }}
      >
        Add {def.itemLabel.toLowerCase()}
      </Button>
    </fieldset>
  );
}
