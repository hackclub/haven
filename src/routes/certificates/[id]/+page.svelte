
<script lang="ts">
  import CertificateCard from "$lib/components/CertificateCard.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const certificate = $derived(data.certificate);
  const certificateId = $derived(data.certificate.id);

  const issuedDate = $derived(
    new Intl.DateTimeFormat("en", {
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }).format(new Date(data.certificate.issuedAt)),
  );

  let copied = $state(false);

  async function copyCertificateId() {
    try {
      await navigator.clipboard.writeText(certificateId);
      copied = true;
    } catch (error) {
      console.error("Unable to copy certificate ID:", error);
    }
  }
</script>

<svelte:head>
  <title>Certificate — {certificate.participantName}</title>
  <meta
    name="description"
    content="Official participant certificate for {certificate.eventName}."
  />
  <meta name="theme-color" content="#18382d" />
</svelte:head>

<main>
  <header class="page-heading">
    <p class="eyebrow">OFFICIAL CERTIFICATE</p>
    <h1>Certificate of Participation</h1>
    <p class="subtitle">{certificate.eventName}</p>
  </header>

  <CertificateCard
  participantName={certificate.participantName}
  certificateId={certificate.id}
  eventName={certificate.eventName}
  issuedDate={issuedDate}
/>

  <section class="certificate-info">
    <p class="label">CERTIFICATE ID</p>

    <div class="id-container">
      <span class="certificate-id">{certificateId}</span>

      <button
        type="button"
        class="copy-button"
        onclick={copyCertificateId}
        aria-label="Copy certificate ID"
      >
        {copied ? "Copied" : "Copy ID"}
      </button>
    </div>

    <p class="verification">
      This certificate is officially issued to {certificate.participantName}.
    </p>
  </section>
</main>

<style>
  main {
    min-height: 100vh;
    padding: 3rem 1rem 4rem;
    color: #f8f3e7;
    background:
      radial-gradient(
        ellipse at 50% 35%,
        rgb(116 153 109 / 22%),
        transparent 55%
      ),
      linear-gradient(145deg, #102820, #1b3d30 55%, #10251e);
  }

  .page-heading {
    text-align: center;
    margin-bottom: 1rem;
  }

  .eyebrow {
    color: #c7b77e;
    font-size: 0.72rem;
    letter-spacing: 0.2em;
    font-weight: 700;
  }

  h1 {
    margin: 0.5rem 0;
    font-family: Georgia, serif;
    font-size: clamp(1.5rem, 4vw, 2.3rem);
    color: #f8edcf;
  }

  .subtitle {
    color: #c6d1c5;
    font-size: 0.9rem;
  }

  .certificate-info {
    width: min(100%, 650px);
    margin: 1.5rem auto 0;
    padding: 1.3rem;
    border: 1px solid rgb(220 203 153 / 25%);
    border-radius: 14px;
    background: rgb(255 255 255 / 5%);
  }

  .label {
    margin: 0 0 0.7rem;
    color: #c7b77e;
    font-size: 0.7rem;
    letter-spacing: 0.15em;
    font-weight: 700;
  }

  .id-container {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
  }

  .certificate-id {
    overflow-wrap: anywhere;
    color: #fff8e8;
    font-size: 0.95rem;
    font-weight: 600;
  }

  .copy-button {
    flex-shrink: 0;
    padding: 0.55rem 1rem;
    border: 1px solid #b9a875;
    border-radius: 999px;
    background: transparent;
    color: #f8edcf;
    font: inherit;
    cursor: pointer;
  }

  .copy-button:hover {
    background: rgb(255 255 255 / 10%);
  }

  .verification {
    margin: 1rem 0 0;
    color: #aab9ae;
    font-size: 0.78rem;
    line-height: 1.6;
  }

  @media (max-width: 500px) {
    main {
      padding-top: 2rem;
    }

    .certificate-info {
      padding: 1rem;
    }

    .id-container {
      align-items: flex-start;
    }
  }
</style>