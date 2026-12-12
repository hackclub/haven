import { timingSafeEqual } from "node:crypto";
import { json, type RequestHandler } from "@sveltejs/kit";
import { env } from "$env/dynamic/private";
import { eq } from "drizzle-orm";
import { db, hasDatabase } from "$lib/server/db";
import { certificatesTable } from "$lib/server/db/schema";

/**
 * Fillout's Advanced webhook can send a custom Authorization header.
 * Fillout does not sign webhook payloads, so this endpoint requires a
 * high-entropy bearer secret configured on both sides.
 */
function isAuthorized(header: string | null, secret: string | undefined) {
  if (!secret || !header) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const received = Buffer.from(header);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

function answerValue(questions: unknown, label: string): string | null {
  if (!Array.isArray(questions)) return null;
  const item = questions.find((entry) => {
    if (!entry || typeof entry !== "object") return false;
    const question = entry as { name?: unknown; label?: unknown };
    return question.name === label || question.label === label;
  }) as { value?: unknown } | undefined;
  return typeof item?.value === "string" ? item.value.trim() : null;
}

export const POST: RequestHandler = async ({ request }) => {
  if (!isAuthorized(request.headers.get("authorization"), env.FILLOUT_WEBHOOK_SECRET)) {
    return json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!hasDatabase) {
    return json({ error: "Certificate database is not configured" }, { status: 503 });
  }

  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
  } catch {
    return json({ error: "Request body must be valid JSON" }, { status: 400 });
  }

  const submissionId =
    typeof payload.submissionId === "string" ? payload.submissionId.trim() : "";
  const formId = typeof payload.formId === "string" ? payload.formId : "";
  const expectedFormId = env.FILLOUT_FORM_ID;

  if (!submissionId || !Array.isArray(payload.questions)) {
    return json({ error: "Missing submissionId or questions array" }, { status: 400 });
  }
  if (expectedFormId && formId !== expectedFormId) {
    return json({ error: "Unexpected Fillout form" }, { status: 403 });
  }

  const participantName = answerValue(payload.questions, "Full Name");
  const participantEmail = answerValue(payload.questions, "Email Address");
  const projectName = answerValue(payload.questions, "Project Name");
  const itchProjectUrl = answerValue(payload.questions, "itch.io Project Link");

  if (!participantName || !participantEmail || !projectName || !itchProjectUrl) {
    return json({ error: "One or more required certificate fields are missing" }, { status: 400 });
  }
  if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(participantEmail)) {
    return json({ error: "Email address is invalid" }, { status: 400 });
  }

  let parsedProjectUrl: URL;
  try {
    parsedProjectUrl = new URL(itchProjectUrl);
  } catch {
    return json({ error: "The project link is not a valid URL" }, { status: 400 });
  }
  if (
    parsedProjectUrl.protocol !== "https:" ||
    !(parsedProjectUrl.hostname === "itch.io" || parsedProjectUrl.hostname.endsWith(".itch.io"))
  ) {
    return json({ error: "Project link must be an HTTPS itch.io URL" }, { status: 400 });
  }

  const existing = await db
    .select({ id: certificatesTable.id })
    .from(certificatesTable)
    .where(eq(certificatesTable.submissionId, submissionId))
    .limit(1);

  if (existing.length) {
    return json({ accepted: true, duplicate: true });
  }

  try {
    await db.insert(certificatesTable).values({
      submissionId,
      participantName,
      participantEmail,
      projectName,
      itchProjectUrl: parsedProjectUrl.toString(),
      eventSlug: "jakarta",
      status: "pending",
    });
  } catch (cause) {
    // The unique submissionId index is the final guard against concurrent retries.
    if (cause && typeof cause === "object" && "code" in cause && cause.code === "23505") {
      return json({ accepted: true, duplicate: true });
    }
    throw cause;
  }

  return json({ accepted: true, status: "pending" }, { status: 202 });
};
