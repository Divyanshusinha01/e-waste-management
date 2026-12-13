"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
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

type RecyclingRecord = {
  recordId: number;
  recoveredWeight: string | number;
  disposal: { disposalId: number } | null;
  facility: { facilityName: string };
  item: {
    itemId: number;
    category: { categoryName: string };
    request: { customer: { name: string } };
  };
};

type DisposalRecord = {
  disposalId: number;
  disposalMethod: string;
  disposalDate: string;
  recycling: RecyclingRecord;
};

export default function DisposalPage() {
  const { data, loading, error, reload } = useApiData<DisposalRecord[]>("/api/disposal");
  const { data: recycling } = useApiData<RecyclingRecord[]>("/api/recycling");
  const availableRecords = useMemo(
    () => (recycling ?? []).filter((record) => !record.disposal),
    [recycling],
  );
  const [form, setForm] = useState({
    recordId: "",
    disposalMethod: "",
    disposalDate: "",
  });
  const action = useAsyncAction();

  useEffect(() => {
    setForm((current) =>
      current.disposalDate
        ? current
        : {
            ...current,
            disposalDate: new Date().toISOString().slice(0, 10),
          },
    );
  }, []);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    await action.run(async () => {
      await apiFetch("/api/disposal", {
        method: "POST",
        body: JSON.stringify({
          recordId: Number(form.recordId),
          disposalMethod: form.disposalMethod,
          disposalDate: form.disposalDate,
        }),
      });
      setForm({
        recordId: "",
        disposalMethod: "",
        disposalDate: new Date().toISOString().slice(0, 10),
      });
      await reload();
    });
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Disposal records"
        description="At most one disposal record per recycling record (1:0..1)."
      />

      <Panel>
        <h2 className="mb-4 font-display text-xl">Create disposal record</h2>
        <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-2">
          <Field label="Recycling record">
            <Select
              required
              value={form.recordId}
              onChange={(e) => setForm({ ...form, recordId: e.target.value })}
            >
              <option value="">Select recycling record</option>
              {availableRecords.map((record) => (
                <option key={record.recordId} value={record.recordId}>
                  #{record.recordId} — {record.item.category.categoryName} /{" "}
                  {record.facility.facilityName}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Disposal method">
            <Input
              required
              value={form.disposalMethod}
              onChange={(e) => setForm({ ...form, disposalMethod: e.target.value })}
              placeholder="Secure shredding"
            />
          </Field>
          <Field label="Disposal date">
            <Input
              required
              type="date"
              value={form.disposalDate}
              onChange={(e) => setForm({ ...form, disposalDate: e.target.value })}
            />
          </Field>
          <div className="flex items-end">
            <Button type="submit" disabled={action.loading}>
              Save disposal record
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
            { key: "id", header: "Disposal" },
            { key: "recycling", header: "Recycling record" },
            { key: "customer", header: "Customer" },
            { key: "method", header: "Method" },
            { key: "date", header: "Date" },
            { key: "weight", header: "Recovered kg" },
          ]}
          rows={data.map((record) => ({
            id: `#${record.disposalId}`,
            recycling: `#${record.recycling.recordId} / ${record.recycling.facility.facilityName}`,
            customer: record.recycling.item.request.customer.name,
            method: record.disposalMethod,
            date: formatDate(record.disposalDate),
            weight: formatNumber(record.recycling.recoveredWeight),
          }))}
        />
      ) : null}
    </div>
  );
}
