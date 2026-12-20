import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function resolveBackendBaseUrl(): string {
  const raw = (process.env.API_INTERNAL_URL || "http://127.0.0.1:8000").trim().replace(/\/+$/, "");
  if (raw.startsWith("http://") || raw.startsWith("https://")) {
    return raw;
  }
  if (raw.includes(":") && !raw.includes(".onrender.com")) {
    return `http://${raw}`;
  }
  if (!raw.includes(".") && !raw.includes(":")) {
    // Render Blueprint `fromService.property: host` injects bare service slug (e.g. proofai-api-1lpd)
    return `https://${raw}.onrender.com`;
  }
  return `https://${raw}`;
}

async function proxyRequest(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<NextResponse> {
  const { path } = await context.params;
  const search = request.nextUrl.search || "";
  const targetUrl = `${resolveBackendBaseUrl()}/api/v1/${path.join("/")}${search}`;

  const forwardHeaders = new Headers();
  for (const [key, value] of request.headers.entries()) {
    const low = key.toLowerCase();
    if (["host", "connection", "content-length", "transfer-encoding"].includes(low)) {
      continue;
    }
    forwardHeaders.set(key, value);
  }

  const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase());
  const bodyBuffer = hasBody ? await request.arrayBuffer() : undefined;

  try {
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers: forwardHeaders,
      body: bodyBuffer,
      redirect: "manual",
    });

    const respHeaders = new Headers();
    upstream.headers.forEach((value, key) => {
      const low = key.toLowerCase();
      if (["transfer-encoding", "connection", "content-encoding", "set-cookie"].includes(low)) {
        return;
      }
      respHeaders.set(key, value);
    });
    const setCookies =
      typeof upstream.headers.getSetCookie === "function"
        ? upstream.headers.getSetCookie()
        : [];
    for (const cookie of setCookies) {
      respHeaders.append("set-cookie", cookie);
    }

    const respBody = await upstream.arrayBuffer();
    return new NextResponse(respBody, {
      status: upstream.status,
      headers: respHeaders,
    });
  } catch (err) {
    return NextResponse.json(
      {
        detail: "Unable to reach PROOFAI API backend service.",
        error: err instanceof Error ? err.message : "Upstream connection error",
      },
      { status: 502 }
    );
  }
}

export const GET = proxyRequest;
export const POST = proxyRequest;
export const PUT = proxyRequest;
export const PATCH = proxyRequest;
export const DELETE = proxyRequest;
export const OPTIONS = proxyRequest;
