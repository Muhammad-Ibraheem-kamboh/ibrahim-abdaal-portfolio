export interface ProblemErrorDetail {
  field: string;
  message: string;
}

export interface ProblemDetails {
  type: string;
  title: string;
  status: number;
  detail: string;
  instance: string;
  errors?: ProblemErrorDetail[];
}

export function buildProblemBody(input: ProblemDetails): ProblemDetails {
  const body: ProblemDetails = {
    type: input.type,
    title: input.title,
    status: input.status,
    detail: input.detail,
    instance: input.instance,
  };
  if (input.errors && input.errors.length > 0) {
    body.errors = input.errors;
  }
  return body;
}

export function createProblemResponse(
  input: ProblemDetails,
  extraHeaders?: Record<string, string>
): Response {
  const body = buildProblemBody(input);
  return new Response(JSON.stringify(body), {
    status: input.status,
    headers: {
      "Content-Type": "application/problem+json; charset=utf-8",
      "Cache-Control": "no-store",
      ...extraHeaders,
    },
  });
}
