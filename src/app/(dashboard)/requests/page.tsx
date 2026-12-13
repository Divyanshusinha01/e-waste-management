"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  Button,
  DataTable,
  ErrorState,
  Field,
  Input,
  LoadingState,
  PageHeader,
  Panel,
  SearchBar,
  Select,
  StatusBadge,
  useAsyncAction,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { apiFetch, formatDate, formatNumber } from "@/lib/utils";

type Customer = { customerId: number; name: string };
type Category = { categoryId: number; categoryName: string };
type Center = { centerId: number; centerName: string };
type Collector = { collectorId: number; name: string; centerId: number };
type RequestRow = {
  requestId: number;
  requestDate: string;
  status: string;
  customer: Customer;
  center: Center | null;
  collector: Collector | null;
  _count: { items: number };
};

type ItemDraft = { categoryId: string; quantity: string; weight: string };

const statuses = ["", "PENDING", "ASSIGNED", "COLLECTED", "PROCESSING", "COMPLETED", "CANCELLED"];

export default function RequestsPage() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const query = useMemo(() => {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (status) params.set("status", status);
    const qs = params.toString();
    return `/api/requests${qs ? `?${qs}` : ""}`;
  }, [search, status]);

  const { data, loading, error, reload } = useApiData<RequestRow[]>(query);
  const { data: customers } = useApiData<Customer[]>("/api/customers");
  const { data: categories } = useApiData<Category[]>("/api/categories");
  const { data: centers } = useApiData<Center[]>("/api/centers");
  const { data: collectors } = useApiData<Collector[]>("/api/collectors");

  const [customerId, setCustomerId] = useState("");
  const [items, setItems] = useState<ItemDraft[]>([
    { categoryId: "", quantity: "1", weight: "0.5" },
  ]);
  const [assignForm, setAssignForm] = useState({
    requestId: "",
    centerId: "",
    collectorId: "",
  });
  const [statusForm, setStatusForm] = useState({ requestId: "", status: "" });
  const action = useAsyncAction();

  const filteredCollectors = (collectors ?? []).filter(
    (collector) =>
      !assignForm.centerId || collector.centerId === Number(assignForm.centerId),
  );

  async function createRequest(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify({
          customerId: Number(customerId),
          items: items.map((item) => ({
            categoryId: Number(item.categoryId),
            quantity: Number(item.quantity),
            weight: Number(item.weight),
          })),
        }),
      });
      setCustomerId("");
      setItems([{ categoryId: "", quantity: "1", weight: "0.5" }]);
      await reload();
    });
  }

  async function assignRequest(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      await apiFetch(`/api/requests/${assignForm.requestId}/assign`, {
        method: "POST",
        body: JSON.stringify({
          centerId: Number(assignForm.centerId),
          collectorId: Number(assignForm.collectorId),
        }),
      });
      setAssignForm({ requestId: "", centerId: "", collectorId: "" });
      await reload();
    });
  }

  async function updateStatus(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      await apiFetch(`/api/requests/${statusForm.requestId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: statusForm.status }),
      });
      setStatusForm({ requestId: "", status: "" });
      await reload();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Collection requests"
        description="Create pickup requests, assign teams, and track status through processing."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">Create request</h2>
        <form onSubmit={createRequest} className="space-y-4">
          <Field label="Customer">
            <Select required value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select customer</option>
              {(customers ?? []).map((customer) => (
                <option key={customer.customerId} value={customer.customerId}>
                  {customer.name}
                </option>
              ))}
            </Select>
          </Field>

          <div className="space-y-3">
            {items.map((item, index) => (
              <div key={index} className="grid gap-3 md:grid-cols-4">
                <Field label="Category">
                  <Select
                    required
                    value={item.categoryId}
                    onChange={(e) => {
                      const next = [...items];
                      next[index] = { ...item, categoryId: e.target.value };
                      setItems(next);
                    }}
                  >
                    <option value="">Select category</option>
                    {(categories ?? []).map((category) => (
                      <option key={category.categoryId} value={category.categoryId}>
                        {category.categoryName}
                      </option>
                    ))}
                  </Select>
                </Field>
                <Field label="Quantity">
                  <Input
                    required
                    type="number"
                    min="0"
                    value={item.quantity}
                    onChange={(e) => {
                      const next = [...items];
                      next[index] = { ...item, quantity: e.target.value };
                      setItems(next);
                    }}
                  />
                </Field>
                <Field label="Weight (kg)">
                  <Input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.weight}
                    onChange={(e) => {
                      const next = [...items];
                      next[index] = { ...item, weight: e.target.value };
                      setItems(next);
                    }}
                  />
                </Field>
                <div className="flex items-end">
                  <Button
                    type="button"
                    variant="ghost"
                    disabled={items.length === 1}
                    onClick={() => setItems(items.filter((_, i) => i !== index))}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() =>
                setItems([...items, { categoryId: "", quantity: "1", weight: "0.5" }])
              }
            >
              Add item
            </Button>
            <Button type="submit" disabled={action.loading}>
              Create request
            </Button>
          </div>
        </form>
      </Panel>

      <div className="grid gap-4 lg:grid-cols-2">
        <Panel>
          <h2 className="mb-4 font-display text-xl">Assign center & collector</h2>
          <form onSubmit={assignRequest} className="grid gap-3">
            <Field label="Request">
              <Select
                required
                value={assignForm.requestId}
                onChange={(e) => setAssignForm({ ...assignForm, requestId: e.target.value })}
              >
                <option value="">Select request</option>
                {(data ?? [])
                  .filter((request) => request.status === "PENDING")
                  .map((request) => (
                    <option key={request.requestId} value={request.requestId}>
                      #{request.requestId} — {request.customer.name}
                    </option>
                  ))}
              </Select>
            </Field>
            <Field label="Center">
              <Select
                required
                value={assignForm.centerId}
                onChange={(e) =>
                  setAssignForm({ ...assignForm, centerId: e.target.value, collectorId: "" })
                }
              >
                <option value="">Select center</option>
                {(centers ?? []).map((center) => (
                  <option key={center.centerId} value={center.centerId}>
                    {center.centerName}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="Collector">
              <Select
                required
                value={assignForm.collectorId}
                onChange={(e) => setAssignForm({ ...assignForm, collectorId: e.target.value })}
              >
                <option value="">Select collector</option>
                {filteredCollectors.map((collector) => (
                  <option key={collector.collectorId} value={collector.collectorId}>
                    {collector.name}
                  </option>
                ))}
              </Select>
            </Field>
            <Button type="submit" disabled={action.loading}>
              Assign
            </Button>
          </form>
        </Panel>

        <Panel>
          <h2 className="mb-4 font-display text-xl">Update status</h2>
          <form onSubmit={updateStatus} className="grid gap-3">
            <Field label="Request">
              <Select
                required
                value={statusForm.requestId}
                onChange={(e) => setStatusForm({ ...statusForm, requestId: e.target.value })}
              >
                <option value="">Select request</option>
                {(data ?? []).map((request) => (
                  <option key={request.requestId} value={request.requestId}>
                    #{request.requestId} — {request.status}
                  </option>
                ))}
              </Select>
            </Field>
            <Field label="New status">
              <Select
                required
                value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}
              >
                <option value="">Select status</option>
                {["ASSIGNED", "COLLECTED", "PROCESSING", "COMPLETED", "CANCELLED"].map(
                  (value) => (
                    <option key={value} value={value}>
                      {value}
                    </option>
                  ),
                )}
              </Select>
            </Field>
            <Button type="submit" disabled={action.loading}>
              Update status
            </Button>
          </form>
        </Panel>
      </div>

      {action.error ? <ErrorState message={action.error} /> : null}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchBar value={search} onChange={setSearch} placeholder="Search by customer..." />
        <Select className="max-w-xs" value={status} onChange={(e) => setStatus(e.target.value)}>
          {statuses.map((value) => (
            <option key={value || "all"} value={value}>
              {value || "All statuses"}
            </option>
          ))}
        </Select>
      </div>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "id", header: "ID" },
            { key: "customer", header: "Customer" },
            { key: "date", header: "Date" },
            { key: "status", header: "Status" },
            { key: "assignment", header: "Center / Collector" },
            { key: "items", header: "Items" },
          ]}
          rows={data.map((request) => ({
            id: `#${request.requestId}`,
            customer: request.customer.name,
            date: formatDate(request.requestDate),
            status: <StatusBadge status={request.status} />,
            assignment: request.center
              ? `${request.center.centerName} / ${request.collector?.name ?? "—"}`
              : "Unassigned",
            items: formatNumber(request._count.items, 0),
          }))}
        />
      ) : null}
    </div>
  );
}
