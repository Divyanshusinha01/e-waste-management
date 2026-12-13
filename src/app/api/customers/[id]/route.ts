import { jsonError, jsonOk } from "@/lib/api";
import {
  deleteCustomer,
  getCustomer,
  updateCustomer,
} from "@/lib/services/customers";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const customer = await getCustomer(Number(id));
    return jsonOk(customer);
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const customer = await updateCustomer(Number(id), body);
    return jsonOk(customer);
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteCustomer(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
