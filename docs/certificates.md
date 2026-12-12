# Haven Jakarta certificates

## Flow

1. Fillout sends each submission to `POST /api/fillout`.
2. The webhook inserts the participant into `certificates` with status `pending`.
3. An organizer checks the submitted itch.io project.
4. The organizer approves the row in PostgreSQL.
5. The public certificate route becomes available at `/certificates/<uuid>`.

The public page deliberately returns only the participant name, event name, issue date, and certificate UUID. Email, Fillout submission ID, project name, and itch.io URL remain server-side.

## Environment

Set these on the server:

- `DATABASE_URL`
- `ENCRYPTION_KEY` (32 random bytes, base64 encoded; required because participant email uses the existing encryptedText column)
- `FILLOUT_FORM_ID` (the ID at the end of the Fillout form URL)
- `FILLOUT_WEBHOOK_SECRET` (a long random secret)

Configure the Fillout form's Advanced webhook as:

- Method: `POST`
- URL: `https://haven.hackclub.com/api/fillout`
- Header: `Authorization: Bearer <the same FILLOUT_WEBHOOK_SECRET>`
- Body: the full submission JSON, including `submissionId`, `formId`, and `questions`

Fillout does not sign webhook requests. The shared bearer secret is therefore required. Keep it private and do not put it in browser code or commit it to Git.

## Database migration

After pulling this branch and configuring `DATABASE_URL`, generate and apply the migration:

```bash
npm run db:generate
npm run db:migrate
```

Review the generated SQL before applying it to the production database.

## Manual organizer approval

To review the queue before approving, run:

```sql
SELECT
  id,
  "participantName",
  "projectName",
  "itchProjectUrl",
  status
FROM certificates
WHERE status = 'pending';
```

The email column is encrypted at rest, so do not expect its value to be readable in a raw SQL query.


Review the project first. Then run the following query in the authorized PostgreSQL admin tool, replacing the UUID with the row's actual `id`:

```sql
UPDATE certificates
SET status = 'approved',
    "issuedAt" = NOW()
WHERE id = '<certificate-uuid>'
  AND status = 'pending';
```

To revoke an already approved certificate:

```sql
UPDATE certificates
SET status = 'revoked'
WHERE id = '<certificate-uuid>'
  AND status = 'approved';
```

A certificate is publicly visible only when its status is `approved` and `issuedAt` is set.

## Current implementation boundary

The webhook intake, pending database record, and approved-only public certificate page are implemented. PDF/PNG export and email delivery are separate follow-up work and are not active yet. Do not announce certificates as issued until those delivery steps have been configured and tested.
