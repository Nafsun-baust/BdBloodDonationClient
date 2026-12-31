import { getAuth, resetAuthInstance } from "@/lib/auth";
import { toNextJsHandler } from "better-auth/next-js";

async function handleWithRecovery(method: "GET" | "POST", request: Request) {
  // Clone request before first attempt so we can cleanly replay if MongoDB topology was closed
  const cloned = method === "POST" ? request.clone() : request;

  try {
    const handler = toNextJsHandler(getAuth());
    const response = await handler[method](request);

    if (response.status >= 500) {
      resetAuthInstance();
      const retryHandler = toNextJsHandler(getAuth());
      return await retryHandler[method](cloned);
    }

    return response;
  } catch (err) {
    console.warn(`[Auth ${method}] Recovering from error:`, err instanceof Error ? err.message : err);
    resetAuthInstance();
    const retryHandler = toNextJsHandler(getAuth());
    return await retryHandler[method](cloned);
  }
}

export async function GET(request: Request) {
  return handleWithRecovery("GET", request);
}

export async function POST(request: Request) {
  return handleWithRecovery("POST", request);
}
