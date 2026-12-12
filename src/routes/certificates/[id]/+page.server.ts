import { error } from "@sveltejs/kit";
import { eq } from "drizzle-orm";
import { db, hasDatabase } from "$lib/server/db";
import { certificatesTable } from "$lib/server/db/schema";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(params.id)) {
    error(404, "Certificate not found");
  }

  if (!hasDatabase) error(503, "Certificate service is temporarily unavailable");

  const [certificate] = await db
    .select({
      id: certificatesTable.id,
      participantName: certificatesTable.participantName,
      eventSlug: certificatesTable.eventSlug,
      issuedAt: certificatesTable.issuedAt,
      status: certificatesTable.status,
    })
    .from(certificatesTable)
    .where(eq(certificatesTable.id, params.id))
    .limit(1);

  if (!certificate || certificate.status !== "approved" || !certificate.issuedAt) {
    error(404, "Certificate not found");
  }

  // Deliberately omit participant email, submission ID, and itch.io URL.
  return {
    certificate: {
      id: certificate.id,
      participantName: certificate.participantName,
      eventName: certificate.eventSlug === "jakarta" ? "Haven Jakarta" : "Hack Club Haven",
      issuedAt: certificate.issuedAt.toISOString(),
    },
  };
};
