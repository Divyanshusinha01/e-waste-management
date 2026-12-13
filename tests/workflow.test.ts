import { describe, expect, it } from "vitest";
import { RequestStatus } from "@prisma/client";
import {
  assertCollectorMatchesCenter,
  assertStatusTransition,
} from "@/lib/services/workflow";
import { AppError } from "@/lib/api";
import {
  customerSchema,
  requestItemInputSchema,
} from "@/lib/validations";

describe("workflow rules", () => {
  it("allows valid status transitions", () => {
    expect(() =>
      assertStatusTransition(RequestStatus.PENDING, RequestStatus.ASSIGNED),
    ).not.toThrow();
    expect(() =>
      assertStatusTransition(RequestStatus.ASSIGNED, RequestStatus.COLLECTED),
    ).not.toThrow();
  });

  it("rejects invalid status transitions", () => {
    expect(() =>
      assertStatusTransition(RequestStatus.PENDING, RequestStatus.COMPLETED),
    ).toThrow(AppError);
  });

  it("enforces collector/center consistency", () => {
    expect(() => assertCollectorMatchesCenter(1, 1)).not.toThrow();
    expect(() => assertCollectorMatchesCenter(1, 2)).toThrow(AppError);
  });
});

describe("validation", () => {
  it("validates customer payloads", () => {
    const parsed = customerSchema.parse({
      name: "Test User",
      email: "test@example.com",
      phone: "+91-90000-00000",
      address: "Test Address",
    });
    expect(parsed.email).toBe("test@example.com");
  });

  it("rejects negative quantity and weight", () => {
    expect(() =>
      requestItemInputSchema.parse({
        categoryId: 1,
        quantity: -1,
        weight: 1,
      }),
    ).toThrow();
    expect(() =>
      requestItemInputSchema.parse({
        categoryId: 1,
        quantity: 1,
        weight: -0.5,
      }),
    ).toThrow();
  });
});
