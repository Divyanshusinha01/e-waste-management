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

type Customer = {
  customerId: number;
  name: string;
  email: string;
  phone: string;
  address: string;
};

const emptyForm = { name: "", email: "", phone: "", address: "" };

export default function CustomersPage() {
  const [search, setSearch] = useState("");
  const query = useMemo(
    () => `/api/customers${search ? `?search=${encodeURIComponent(search)}` : ""}`,
    [search],
  );
  const { data, loading, error, reload } = useApiData<Customer[]>(query);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const action = useAsyncAction();

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      if (editingId) {
        await apiFetch(`/api/customers/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/customers", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setForm(emptyForm);
      setEditingId(null);
      await reload();
    });
  }

  async function confirmDelete() {
    if (!deleteId) return;
    await action.run(async () => {
      await apiFetch(`/api/customers/${deleteId}`, { method: "DELETE" });
      setDeleteId(null);
      await reload();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Customers"
        description="Register and manage customer profiles for collection requests."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">
          {editingId ? "Edit customer" : "Register customer"}
        </h2>
        <FormGrid onSubmit={onSubmit}>
          <Field label="Name">
            <Input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </Field>
          <Field label="Email">
            <Input
              required
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </Field>
          <Field label="Phone">
            <Input
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </Field>
          <Field label="Address">
            <Textarea
              required
              rows={2}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2 flex gap-2">
            <Button type="submit" disabled={action.loading}>
              {editingId ? "Update customer" : "Create customer"}
            </Button>
            {editingId ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel edit
              </Button>
            ) : null}
          </div>
        </FormGrid>
        {action.error ? <div className="mt-3"><ErrorState message={action.error} /></div> : null}
      </Panel>

      <div className="flex items-center justify-between gap-3">
        <SearchBar value={search} onChange={setSearch} placeholder="Search customers..." />
      </div>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "name", header: "Name" },
            { key: "email", header: "Email" },
            { key: "phone", header: "Phone" },
            { key: "address", header: "Address" },
            { key: "actions", header: "Actions" },
          ]}
          rows={data.map((customer) => ({
            name: customer.name,
            email: customer.email,
            phone: customer.phone,
            address: customer.address,
            actions: (
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditingId(customer.customerId);
                    setForm({
                      name: customer.name,
                      email: customer.email,
                      phone: customer.phone,
                      address: customer.address,
                    });
                  }}
                >
                  Edit
                </Button>
                <Button variant="danger" onClick={() => setDeleteId(customer.customerId)}>
                  Delete
                </Button>
              </div>
            ),
          }))}
        />
      ) : null}

      <ConfirmDialog
        open={deleteId !== null}
        title="Delete customer?"
        description="This will fail if the customer has collection requests."
        onCancel={() => setDeleteId(null)}
        onConfirm={confirmDelete}
        loading={action.loading}
      />
    </div>
  );
}
