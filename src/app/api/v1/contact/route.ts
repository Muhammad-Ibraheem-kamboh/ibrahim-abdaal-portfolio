import { NextRequest } from "next/server";
import { buildProblemBody } from "@/lib/api/problem";
import { MAX_CONTACT_BODY_BYTES, sharedContactService } from "@/lib/api/contact-service";

const VALID_IP_REGEX = /^[a-fA-F0-9:.]{3,64}$/;

function sanitizeIpCandidate(raw?: string | null): string | null {
  const candidate = raw?.trim();
  if (!candidate || !VALID_IP_REGEX.test(candidate)) return null;
  return candidate;
}

function extractClientIp(request: NextRequest): string {
  // Prefer platform-set proxy headers before generic x-forwarded-for
  const vercelIp = sanitizeIpCandidate(request.headers.get("x-vercel-forwarded-for")?.split(",")[0]);
  if (vercelIp) return vercelIp;

  const cfIp = sanitizeIpCandidate(request.headers.get("cf-connecting-ip"));
  if (cfIp) return cfIp;

  const realIp = sanitizeIpCandidate(request.headers.get("x-real-ip"));
  if (realIp) return realIp;

  const xff = request.headers.get("x-forwarded-for");
  if (xff) {
    const hops = xff.split(",").map((s) => s.trim()).filter(Boolean);
    const rightmost = sanitizeIpCandidate(hops[hops.length - 1]);
    if (rightmost) return rightmost;
  }

  return "127.0.0.1";
}

async function readBoundedTextBody(request: NextRequest, maxBytes: number): Promise<string | null> {
  const contentLengthHeader = request.headers.get("content-length");
  if (contentLengthHeader) {
    const declaredBytes = Number(contentLengthHeader);
    if (Number.isFinite(declaredBytes) && declaredBytes > maxBytes) {
      return null;
    }
  }

  if (!request.body) {
    return "";
  }

  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value) {
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel().catch(() => {});
        return null;
      }
      chunks.push(value);
    }
  }

  const merged = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: false }).decode(merged);
}

export async function POST(request: NextRequest) {
  const instance = request.nextUrl.pathname;

  try {
    const rawBody = await readBoundedTextBody(request, MAX_CONTACT_BODY_BYTES);
    if (rawBody === null) {
      return new Response(
        JSON.stringify(
          buildProblemBody({
            type: "https://ibrahimabdaal.dev/problems/payload-too-large",
            title: "Payload Too Large",
            status: 413,
            detail: `Request payload exceeds the ${MAX_CONTACT_BODY_BYTES} byte limit.`,
            instance,
          })
        ),
        {
          status: 413,
          headers: {
            "Content-Type": "application/problem+json; charset=utf-8",
            "Cache-Control": "no-store",
          },
        }
      );
    }

    const result = await sharedContactService.handleSubmission({
      rawBody,
      contentType: request.headers.get("content-type"),
      clientIp: extractClientIp(request),
      idempotencyKey: request.headers.get("idempotency-key"),
      instancePath: instance,
    });

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: result.headers,
    });
  } catch {
    return new Response(
      JSON.stringify(
        buildProblemBody({
          type: "https://ibrahimabdaal.dev/problems/internal-error",
          title: "Internal Server Error",
          status: 500,
          detail: "An unexpected error occurred while processing your message.",
          instance,
        })
      ),
      {
        status: 500,
        headers: {
          "Content-Type": "application/problem+json; charset=utf-8",
          "Cache-Control": "no-store",
        },
      }
    );
  }
}
