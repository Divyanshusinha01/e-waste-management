import { prisma } from "@/lib/prisma";
import { AppError } from "@/lib/api";
import { customerSchema } from "@/lib/validations";
import { z } from "zod";

export async function listCustomers(search?: string) {
  return prisma.customer.findMany({
    where: search
      ? {
          OR: [
            { name: { contains: search, mode: "insensitive" } },
            { email: { contains: search, mode: "insensitive" } },
            { phone: { contains: search, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { customerId: "desc" },
  });
}

export async function getCustomer(id: number) {
  const customer = await prisma.customer.findUnique({
    where: { customerId: id },
    include: { requests: { orderBy: { requestDate: "desc" } } },
  });
  if (!customer) throw new AppError("Customer not found", 404);
  return customer;
}

export async function createCustomer(input: z.infer<typeof customerSchema>) {
  const data = customerSchema.parse(input);
  try {
    return await prisma.customer.create({ data });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new AppError("Email already registered", 409);
    }
    throw error;
  }
}

export async function updateCustomer(
  id: number,
  input: z.infer<typeof customerSchema>,
) {
  const data = customerSchema.parse(input);
  try {
    return await prisma.customer.update({ where: { customerId: id }, data });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      throw new AppError("Customer not found", 404);
    }
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code: string }).code === "P2002"
    ) {
      throw new AppError("Email already registered", 409);
    }
    throw error;
  }
}

export async function deleteCustomer(id: number) {
  try {
    await prisma.customer.delete({ where: { customerId: id } });
  } catch (error: unknown) {
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code: string }).code === "P2003"
    ) {
      throw new AppError(
        "Cannot delete customer with existing collection requests",
        409,
      );
    }
    if (
      typeof error === "object" &&
      error &&
      "code" in error &&
      (error as { code: string }).code === "P2025"
    ) {
      throw new AppError("Customer not found", 404);
    }
    throw error;
  }
}
