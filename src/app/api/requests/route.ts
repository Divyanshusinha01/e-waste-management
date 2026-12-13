import { RequestStatus } from "@prisma/client";
import { jsonError, jsonOk } from "@/lib/api";
import { createRequest, listRequests } from "@/lib/services/requests";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as RequestStatus | null;
    const customerId = searchParams.get("customerId");
    const centerId = searchParams.get("centerId");
    const data = await listRequests({
      status: status ?? undefined,
      customerId: customerId ? Number(customerId) : undefined,
      centerId: centerId ? Number(centerId) : undefined,
      search: searchParams.get("search") ?? undefined,
    });
    return jsonOk(data);
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createRequest(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
