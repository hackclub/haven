<script lang="ts">
  import CertificateCard from "$lib/components/CertificateCard.svelte";
  import type { PageProps } from "./$types";

  let { data }: PageProps = $props();

  const issuedDate = new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(data.certificate.issuedAt));

  async function shareCertificate() {
    const shareData = {
      title: `${data.certificate.participantName} — Haven Jakarta Certificate`,
      text: "View my Haven Jakarta certificate.",
      url: window.location.href,
    };

    if (navigator.share) {
      await navigator.share(shareData);
    } else if (navigator.clipboard) {
      await navigator.clipboard.writeText(window.location.href);
    }
  }
</script>

<svelte:head>
  <meta name="theme-color" content="#9e3e12" />
</svelte:head>

<main>
  <header class="page-heading">
    <a class="brand" href="/jakarta" aria-label="Haven Jakarta homepage">haven <span>×</span> Jakarta</a>
    <p>Official participant certificate</p>
  </header>

  <CertificateCard
    participantName={data.certificate.participantName}
    eventName={data.certificate.eventName}
    issuedDate={issuedDate}
  />

  <div class="actions">
    <button type="button" onclick={shareCertificate}>Share certificate</button>
    <a href="/jakarta">Haven Jakarta</a>
    <a href="/">Haven homepage</a>
  </div>

  <p class="verification">Verified certificate · {data.certificate.id}</p>
</main>

<style>
  main {
    min-height: 100vh;
    padding: 1.5rem 1rem 3rem;
    color: #fff8e8;
    background:
      radial-gradient(ellipse at 50% 42%, rgb(184 91 18 / 38%), transparent 58%),
      linear-gradient(145deg, #321b12 0%, #65280f 48%, #261711 100%);
  }

  .page-heading {
    text-align: center;
  }

  .brand {
    color: #fff3d4;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(1.5rem, 4vw, 2.2rem);
    font-weight: 700;
    text-decoration: none;
  }

  .brand span {
    color: #e9b85c;
    padding-inline: 0.2em;
  }

  .page-heading p {
    margin: 0.4rem 0 0;
    color: rgb(255 248 232 / 72%);
    font-size: 0.9rem;
  }

  .actions {
    display: flex;
    justify-content: center;
    align-items: center;
    flex-wrap: wrap;
    gap: 1rem;
    margin-top: 0.5rem;
  }

  .actions button,
  .actions a {
    border: 1px solid rgb(255 220 150 / 65%);
    border-radius: 999px;
    padding: 0.65rem 1.1rem;
    color: #fff8e8;
    background: rgb(255 255 255 / 7%);
    font: inherit;
    text-decoration: none;
    cursor: pointer;
  }

  .actions button:hover,
  .actions a:hover {
    background: rgb(255 255 255 / 15%);
  }

  .verification {
    margin: 1.5rem 0 0;
    color: rgb(255 248 232 / 55%);
    font-size: 0.72rem;
    text-align: center;
    overflow-wrap: anywhere;
  }
</style>
