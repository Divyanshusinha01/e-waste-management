import { jsonError, jsonOk } from "@/lib/api";
import { createCategory, listCategories } from "@/lib/services/categories";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    return jsonOk(await listCategories(searchParams.get("search") ?? undefined));
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    return jsonOk(await createCategory(body), 201);
  } catch (error) {
    return jsonError(error);
  }
}
