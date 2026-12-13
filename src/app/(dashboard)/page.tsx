"use client";

import { ErrorState, LoadingState, PageHeader, Panel, StatusBadge } from "@/components/ui";
import { useApiData } from "@/hooks/use-api-data";
import { formatNumber } from "@/lib/utils";

type DashboardData = {
  totals: {
    customers: number;
    requests: number;
    quantityCollected: number;
    weightCollected: number;
    recyclingRecords: number;
    recoveredWeight: number;
    disposals: number;
  };
  requestsByStatus: Array<{ status: string; count: number }>;
  quantityByCategory: Array<{
    categoryName: string;
    totalQuantity: number;
    totalWeight: number;
  }>;
  recoveredByFacility: Array<{
    facilityName: string;
    recoveredWeight: number;
    recordCount: number;
  }>;
};

export default function DashboardPage() {
  const { data, loading, error } = useApiData<DashboardData>("/api/dashboard");

  if (loading) return <LoadingState label="Loading dashboard..." />;
  if (error) return <ErrorState message={error} />;
  if (!data) return <ErrorState message="No dashboard data" />;

  const cards = [
    { label: "Customers", value: data.totals.customers },
    { label: "Requests", value: data.totals.requests },
    { label: "Items quantity", value: data.totals.quantityCollected },
    { label: "Collected kg", value: formatNumber(data.totals.weightCollected) },
    { label: "Recycling records", value: data.totals.recyclingRecords },
    { label: "Recovered kg", value: formatNumber(data.totals.recoveredWeight) },
    { label: "Disposal records", value: data.totals.disposals },
  ];

  return (
    <div>
      <PageHeader
        title="Operations dashboard"
        description="Live collection, recycling, and disposal statistics from PostgreSQL."
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Panel key={card.label}>
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">
              {card.label}
            </p>
            <p className="mt-2 font-display text-3xl text-[var(--ink)]">{card.value}</p>
          </Panel>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        <Panel>
          <h2 className="font-display text-xl text-[var(--ink)]">Requests by status</h2>
          <ul className="mt-4 space-y-3">
            {data.requestsByStatus.map((row) => (
              <li key={row.status} className="flex items-center justify-between gap-3">
                <StatusBadge status={row.status} />
                <span className="text-sm font-semibold text-[var(--ink)]">{row.count}</span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <h2 className="font-display text-xl text-[var(--ink)]">Quantity by category</h2>
          <ul className="mt-4 space-y-3">
            {data.quantityByCategory.slice(0, 6).map((row) => (
              <li key={row.categoryName} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-[var(--ink)]">{row.categoryName}</span>
                <span className="font-semibold text-[var(--muted)]">
                  {row.totalQuantity} / {formatNumber(row.totalWeight)} kg
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel>
          <h2 className="font-display text-xl text-[var(--ink)]">Recovered by facility</h2>
          <ul className="mt-4 space-y-3">
            {data.recoveredByFacility.map((row) => (
              <li key={row.facilityName} className="flex items-center justify-between gap-3 text-sm">
                <span className="text-[var(--ink)]">{row.facilityName}</span>
                <span className="font-semibold text-[var(--muted)]">
                  {formatNumber(row.recoveredWeight)} kg
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
