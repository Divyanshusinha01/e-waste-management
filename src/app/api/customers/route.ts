import { jsonError, jsonOk } from "@/lib/api";
import { createCustomer, listCustomers } from "@/lib/services/customers";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search") ?? undefined;
    const customers = await listCustomers(search);
    return jsonOk(customers);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const customer = await createCustomer(body);
    return jsonOk(customer, 201);
  } catch (error) {
    return jsonError(error);
  }
}
