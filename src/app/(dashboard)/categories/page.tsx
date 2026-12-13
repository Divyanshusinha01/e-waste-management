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
  Textarea,
  useAsyncAction,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { apiFetch } from "@/lib/utils";

type Category = {
  categoryId: number;
  categoryName: string;
  description: string;
  _count?: { items: number };
};

const emptyForm = { categoryName: "", description: "" };

export default function CategoriesPage() {
  const [search, setSearch] = useState("");
  const query = useMemo(
    () => `/api/categories${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    [search],
  );
  const { data, loading, error, reload } = useApiData<Category[]>(query);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const action = useAsyncAction();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      if (editingId) {
        await apiFetch(`/api/categories/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/categories", {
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
        title="Waste categories"
        description="Classify e-waste items for requests and reporting."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">
          {editingId ? "Edit category" : "Add category"}
        </h2>
        <FormGrid onSubmit={onSubmit}>
          <Field label="Category name">
            <Input required value={form.categoryName} onChange={(e) => setForm({ ...form, categoryName: e.target.value })} />
          </Field>
          <Field label="Description">
            <Textarea required rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </Field>
          <div className="md:col-span-2 flex gap-2">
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

      <SearchBar value={search} onChange={setSearch} placeholder="Search categories..." />
      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "name", header: "Name" },
            { key: "description", header: "Description" },
            { key: "items", header: "Items" },
            { key: "actions", header: "Actions" },
          ]}
          rows={data.map((category) => ({
            name: category.categoryName,
            description: category.description,
            items: category._count?.items ?? 0,
            actions: (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(category.categoryId);
                    setForm({
                      categoryName: category.categoryName,
                      description: category.description,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setDeleteId(category.categoryId)}>
                  Delete
                </Button>
              </div>
            ),
          }))}
        />
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete category?"
        description="Categories used by request items cannot be deleted."
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (!deleteId) return;
          await action.run(async () => {
            await apiFetch(`/api/categories/${deleteId}`, { method: "DELETE" });
            setDeleteId(null);
            await reload();
          });
        }}
        loading={action.loading}
      />
    </div>
  );
}
