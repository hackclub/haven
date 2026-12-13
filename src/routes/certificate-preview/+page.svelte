<script lang="ts">
    import CertificateCard from "$lib/components/CertificateCard.svelte";
</script>

<svelte:head>
    <title>Certificate Preview - Haven Jakarta</title>
    <link
  href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@600&display=swap"
  rel="stylesheet"
/>
</svelte:head>

<main>
  <header>
    <p>HAVEN JAKARTA · 2026</p>
    <h1>Certificate Preview</h1>
    <span>Sample participant certificate</span>
  </header>

    <CertificateCard
        participantName="John Bin Doe"
        eventName="Haven Jakarta"
        issuedDate="November 14-15, 2026"
        certificateId="HVN-2026-001"
    />
</main>

<style>
    main {
  position: relative;
  isolation: isolate;
  min-height: 100vh;
  padding: 64px 24px;
  overflow: hidden;

  background:
    radial-gradient(
      ellipse at 10% 15%,
      rgb(115 151 105 / 22%),
      transparent 35%
    ),
    radial-gradient(
      ellipse at 90% 80%,
      rgb(181 151 91 / 16%),
      transparent 35%
    ),
    linear-gradient(
      135deg,
      #102b23 0%,
      #193c30 48%,
      #10271f 100%
    );

  color: #f7f0df;
}

main::before {
  content: "";
  position: absolute;
  inset: 22px;
  border: 1px solid rgb(211 188 130 / 25%);
  border-radius: 18px;
  pointer-events: none;
  z-index: -1;
}

main::after {
  content: "";
  position: absolute;
  width: 420px;
  height: 420px;
  top: -180px;
  right: -120px;
  border-radius: 50%;
  background: rgb(155 183 128 / 9%);
  filter: blur(50px);
  pointer-events: none;
  z-index: -1;
}

header {
  position: relative;
  z-index: 1;
}

header p {
  color: #d7bd83;
}

header span {
  color: #c4cdbd;
}
</style>