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

type Facility = {
  facilityId: number;
  facilityName: string;
  location: string;
  contact: string;
  _count?: { records: number };
};

const emptyForm = { facilityName: "", location: "", contact: "" };

export default function FacilitiesPage() {
  const [search, setSearch] = useState("");
  const query = useMemo(
    () => `/api/facilities${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    [search],
  );
  const { data, loading, error, reload } = useApiData<Facility[]>(query);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const action = useAsyncAction();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      if (editingId) {
        await apiFetch(`/api/facilities/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/facilities", {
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
        title="Recycling facilities"
        description="Facilities that process collected e-waste items."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">
          {editingId ? "Edit facility" : "Add facility"}
        </h2>
        <FormGrid onSubmit={onSubmit}>
          <Field label="Facility name">
            <Input required value={form.facilityName} onChange={(e) => setForm({ ...form, facilityName: e.target.value })} />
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

      <SearchBar value={search} onChange={setSearch} placeholder="Search facilities..." />
      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "name", header: "Name" },
            { key: "location", header: "Location" },
            { key: "contact", header: "Contact" },
            { key: "records", header: "Records" },
            { key: "actions", header: "Actions" },
          ]}
          rows={data.map((facility) => ({
            name: facility.facilityName,
            location: facility.location,
            contact: facility.contact,
            records: facility._count?.records ?? 0,
            actions: (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(facility.facilityId);
                    setForm({
                      facilityName: facility.facilityName,
                      location: facility.location,
                      contact: facility.contact,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setDeleteId(facility.facilityId)}>
                  Delete
                </Button>
              </div>
            ),
          }))}
        />
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete facility?"
        description="Facilities with recycling records cannot be deleted."
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await action.run(async () => {
            await apiFetch(`/api/facilities/${deleteId}`, { method: "DELETE" });
            setDeleteId(null);
            await reload();
          });
        }}
        loading={action.loading}
      />
    </div>
  );
}
