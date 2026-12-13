import { jsonError, jsonOk } from "@/lib/api";
import { deleteCenter, getCenter, updateCenter } from "@/lib/services/centers";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return jsonOk(await getCenter(Number(id)));
  } catch (error) {
    return jsonError(error);
  }
}

export async function PUT(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    return jsonOk(await updateCenter(Number(id), body));
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await deleteCenter(Number(id));
    return jsonOk({ success: true });
  } catch (error) {
    return jsonError(error);
  }
}
