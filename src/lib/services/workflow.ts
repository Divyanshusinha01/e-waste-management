import { RequestStatus } from "@prisma/client";
import { AppError } from "@/lib/api";

const transitions: Record<RequestStatus, RequestStatus[]> = {
  PENDING: ["ASSIGNED", "CANCELLED"],
  ASSIGNED: ["COLLECTED", "CANCELLED"],
  COLLECTED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["COMPLETED", "CANCELLED"],
  COMPLETED: [],
  CANCELLED: [],
};

export function assertStatusTransition(
  from: RequestStatus,
  to: RequestStatus,
) {
  if (from === to) return;
  if (!transitions[from].includes(to)) {
    throw new AppError(
      `Invalid status transition from ${from} to ${to}`,
      400,
    );
  }
}

export function assertCollectorMatchesCenter(
  collectorCenterId: number,
  requestCenterId: number,
) {
  if (collectorCenterId !== requestCenterId) {
    throw new AppError(
      "Collector must belong to the assigned collection center",
      400,
    );
  }
}
