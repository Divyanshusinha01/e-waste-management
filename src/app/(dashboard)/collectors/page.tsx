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
  Select,
  useAsyncAction,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { apiFetch } from "@/lib/utils";

type Center = { centerId: number; centerName: string };
type Collector = {
  collectorId: number;
  name: string;
  phone: string;
  centerId: number;
  center: Center;
};

const emptyForm = { name: "", phone: "", centerId: "" };

export default function CollectorsPage() {
  const [search, setSearch] = useState("");
  const query = useMemo(
    () => `/api/collectors${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    [search],
  );
  const { data, loading, error, reload } = useApiData<Collector[]>(query);
  const { data: centers } = useApiData<Center[]>("/api/centers");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const action = useAsyncAction();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      const payload = {
        name: form.name,
        phone: form.phone,
        centerId: Number(form.centerId),
      };
      if (editingId) {
        await apiFetch(`/api/collectors/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/collectors", {
          method: "POST",
          body: JSON.stringify(payload),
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
        title="Collectors"
        description="Assign field collectors to collection centers."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">
          {editingId ? "Edit collector" : "Add collector"}
        </h2>
        <FormGrid onSubmit={onSubmit}>
          <Field label="Name">
            <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </Field>
          <Field label="Phone">
            <Input required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          </Field>
          <Field label="Center">
            <Select
              required
              value={form.centerId}
              onChange={(e) => setForm({ ...form, centerId: e.target.value })}
            >
              <option value="">Select center</option>
              {(centers ?? []).map((center) => (
                <option key={center.centerId} value={center.centerId}>
                  {center.centerName}
                </option>
              ))}
            </Select>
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

      <SearchBar value={search} onChange={setSearch} placeholder="Search collectors..." />
      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "name", header: "Name" },
            { key: "phone", header: "Phone" },
            { key: "center", header: "Center" },
            { key: "actions", header: "Actions" },
          ]}
          rows={data.map((collector) => ({
            name: collector.name,
            phone: collector.phone,
            center: collector.center.centerName,
            actions: (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(collector.collectorId);
                    setForm({
                      name: collector.name,
                      phone: collector.phone,
                      centerId: String(collector.centerId),
                    });
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setDeleteId(collector.collectorId)}>
                  Delete
                </Button>
              </div>
            ),
          }))}
        />
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete collector?"
        description="Collectors assigned to requests cannot be deleted."
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await action.run(async () => {
            await apiFetch(`/api/collectors/${deleteId}`, { method: "DELETE" });
            setDeleteId(null);
            await reload();
          });
        }}
        loading={action.loading}
      />
    </div>
  );
}
