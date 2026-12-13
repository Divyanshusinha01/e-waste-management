"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Button,
  ConfirmDialog,
  DataTable,
  ErrorState,
  Field,
  FormGrid,
  Input,
  LoadingState,
  PageHeader,
  Panel,
  SearchBar,
  useAsyncAction,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { apiFetch } from "@/lib/utils";

type Center = {
  centerId: number;
  centerName: string;
  location: string;
  contact: string;
  _count?: { collectors: number; requests: number };
};

const emptyForm = { centerName: "", location: "", contact: "" };

export default function CentersPage() {
  const [search, setSearch] = useState("");
  const query = useMemo(
    () => `/api/centers${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    [search],
  );
  const { data, loading, error, reload } = useApiData<Center[]>(query);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const action = useAsyncAction();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      if (editingId) {
        await apiFetch(`/api/centers/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/centers", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setForm(emptyForm);
      setEditingId(null);
      await reload();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collection centers"
        description="Manage hubs that receive and dispatch collectors."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">
          {editingId ? "Edit center" : "Add center"}
        </h2>
        <FormGrid onSubmit={onSubmit}>
          <Field label="Center name">
            <Input required value={form.centerName} onChange={(e) => setForm({ ...form, centerName: e.target.value })} />
          </Field>
          <Field label="Location">
            <Input required value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          </Field>
          <Field label="Contact">
            <Input required value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          </Field>
          <div className="flex items-end gap-2">
            <Button type="submit" disabled={action.loading}>
              {editingId ? "Update" : "Create"}
            </Button>
            {editingId ? (
              <Button type="button" variant="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>
                Cancel
              </Button>
            ) : null}
          </div>
        </FormGrid>
        {action.error ? <div className="mt-3"><ErrorState message={action.error} /></div> : null}
      </Panel>

      <SearchBar value={search} onChange={setSearch} placeholder="Search centers..." />
      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "name", header: "Name" },
            { key: "location", header: "Location" },
            { key: "contact", header: "Contact" },
            { key: "counts", header: "Collectors / Requests" },
            { key: "actions", header: "Actions" },
          ]}
          rows={data.map((center) => ({
            name: center.centerName,
            location: center.location,
            contact: center.contact,
            counts: `${center._count?.collectors ?? 0} / ${center._count?.requests ?? 0}`,
            actions: (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(center.centerId);
                    setForm({
                      centerName: center.centerName,
                      location: center.location,
                      contact: center.contact,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setDeleteId(center.centerId)}>
                  Delete
                </Button>
              </div>
            ),
          }))}
        />
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete center?"
        description="Centers with collectors or requests cannot be deleted."
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await action.run(async () => {
            await apiFetch(`/api/centers/${deleteId}`, { method: "DELETE" });
            setDeleteId(null);
            await reload();
          });
        }}
        loading={action.loading}
      />
    </div>
  );
}
