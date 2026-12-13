"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  Button,
  DataTable,
  ErrorState,
  Field,
  Input,
  LoadingState,
  PageHeader,
  Panel,
  Select,
  useAsyncAction,
} from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { apiFetch, formatDate, formatNumber } from "@/lib/utils";

type Facility = { facilityId: number; facilityName: string };
type RequestItem = {
  itemId: number;
  quantity: number;
  weight: string | number;
  category: { categoryName: string };
  request: { requestId: number; customer: { name: string }; status: string };
};
type RecyclingRecord = {
  recordId: number;
  processingDate: string;
  recoveredWeight: string | number;
  facility: Facility;
  disposal: { disposalId: number } | null;
  item: RequestItem;
};

export default function RecyclingPage() {
  const { data, loading, error, reload } = useApiData<RecyclingRecord[]>("/api/recycling");
  const { data: facilities } = useApiData<Facility[]>("/api/facilities");
  const { data: items } = useApiData<RequestItem[]>("/api/request-items");
  const [form, setForm] = useState({
    itemId: "",
    facilityId: "",
    processingDate: "",
    recoveredWeight: "",
  });
  const action = useAsyncAction();

  useEffect(() => {
    setForm((current) =>
      current.processingDate
        ? current
        : {
            ...current,
            processingDate: new Date().toISOString().slice(0, 10),
          },
    );
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      await apiFetch("/api/recycling", {
        method: "POST",
        body: JSON.stringify({
          itemId: Number(form.itemId),
          facilityId: Number(form.facilityId),
          processingDate: form.processingDate,
          recoveredWeight: Number(form.recoveredWeight),
        }),
      });
      setForm({
        itemId: "",
        facilityId: "",
        processingDate: new Date().toISOString().slice(0, 10),
        recoveredWeight: "",
      });
      await reload();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Recycling records"
        description="Record processing outcomes for collected request items."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">Create recycling record</h2>
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <Field label="Request item">
            <Select
              required
              value={form.itemId}
              onChange={(e) => setForm({ ...form, itemId: e.target.value })}
            >
              <option value="">Select item</option>
              {(items ?? []).map((item) => (
                <option key={item.itemId} value={item.itemId}>
                  #{item.itemId} — {item.category.categoryName} /{" "}
                  {item.request.customer.name} ({item.request.status})
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Facility">
            <Select
              required
              value={form.facilityId}
              onChange={(e) => setForm({ ...form, facilityId: e.target.value })}
            >
              <option value="">Select facility</option>
              {(facilities ?? []).map((facility) => (
                <option key={facility.facilityId} value={facility.facilityId}>
                  {facility.facilityName}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Processing date">
            <Input
              required
              type="date"
              value={form.processingDate}
              onChange={(e) => setForm({ ...form, processingDate: e.target.value })}
            />
          </Field>
          <Field label="Recovered weight (kg)">
            <Input
              required
              type="number"
              min="0"
              step="0.01"
              value={form.recoveredWeight}
              onChange={(e) => setForm({ ...form, recoveredWeight: e.target.value })}
            />
          </Field>
          <div className="md:col-span-2">
            <Button type="submit" disabled={action.loading}>
              Save recycling record
            </Button>
          </div>
        </form>
        {action.error ? <div className="mt-3"><ErrorState message={action.error} /></div> : null}
      </Panel>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error} /> : null}
      {data ? (
        <DataTable
          columns={[
            { key: "id", header: "Record" },
            { key: "item", header: "Item / Customer" },
            { key: "facility", header: "Facility" },
            { key: "date", header: "Processed" },
            { key: "weight", header: "Recovered kg" },
            { key: "disposal", header: "Disposal" },
          ]}
          rows={data.map((record) => ({
            id: `#${record.recordId}`,
            item: `#${record.item.itemId} ${record.item.category.categoryName} / ${record.item.request.customer.name}`,
            facility: record.facility.facilityName,
            date: formatDate(record.processingDate),
            weight: formatNumber(record.recoveredWeight),
            disposal: record.disposal ? "Recorded" : "None",
          }))}
        />
      ) : null}
    </div>
  );
}
