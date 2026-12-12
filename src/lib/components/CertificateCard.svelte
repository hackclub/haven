<script lang="ts">
  let {
    participantName,
    certificateTitle = "Certificate of Participation",
    eventName = "Haven Jakarta",
    issuedDate = "November 14–15, 2026",
    templateSrc = "/certificates/haven-jakarta-template.png"
  }: {
    participantName: string;
    certificateTitle?: string;
    eventName?: string;
    issuedDate?: string;
    templateSrc?: string;
  } = $props();

  let rotateX = $state(0);
  let rotateY = $state(0);

  function handlePointerMove(event: PointerEvent) {
    const element = event.currentTarget as HTMLElement;
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    rotateY = (x - 0.5) * 12;
    rotateX = (0.5 - y) * 12;
  }

  function resetTilt() {
    rotateX = 0;
    rotateY = 0;
  }
</script>

<svelte:head>
  <title>{certificateTitle} — {eventName}</title>
  <meta name="description" content="View your {eventName} certificate." />
</svelte:head>

<section class="certificate-shell" aria-label="Interactive certificate">
  <div
    class="certificate"
    style="--rotate-x: {rotateX}deg; --rotate-y: {rotateY}deg"
    onpointermove={handlePointerMove}
    onpointerleave={resetTilt}
    onpointercancel={resetTilt}
  >
    <img class="template" src={templateSrc} alt="" />
    <div class="name-layer">
      <span class="eyebrow">{certificateTitle}</span>
      <h1>{participantName}</h1>
      <span class="event-name">{eventName}</span>
      <span class="issued-date">{issuedDate}</span>
    </div>
  </div>
  <p class="hint">Move your pointer over the certificate</p>
</section>

<style>
  .certificate-shell {
    width: min(100%, 1080px);
    margin-inline: auto;
    padding: clamp(1.5rem, 5vw, 4rem) 1rem;
    perspective: 1400px;
  }

  .certificate {
    position: relative;
    width: 100%;
    aspect-ratio: 1.414 / 1;
    overflow: hidden;
    border-radius: 10px;
    background: #f4ead7;
    box-shadow: 0 28px 70px rgb(0 0 0 / 28%);
    transform: rotateX(var(--rotate-x)) rotateY(var(--rotate-y));
    transform-style: preserve-3d;
    transition: transform 180ms ease-out, box-shadow 180ms ease-out;
    will-change: transform;
  }

  .certificate:hover {
    box-shadow: 0 38px 90px rgb(0 0 0 / 36%);
  }

  .template {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .name-layer {
    position: absolute;
    inset: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 12% 10% 8%;
    color: #30251d;
    text-align: center;
    pointer-events: none;
  }

  .eyebrow {
    margin-bottom: 2.5%;
    font-size: clamp(0.55rem, 1.35vw, 1rem);
    letter-spacing: 0.14em;
    text-transform: uppercase;
  }

  h1 {
    max-width: 90%;
    margin: 0;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(1.2rem, 4.4vw, 3.8rem);
    font-weight: 500;
    line-height: 1.08;
    overflow-wrap: anywhere;
  }

  .event-name {
    margin-top: 2.5%;
    font-size: clamp(0.65rem, 1.5vw, 1.1rem);
  }

  .issued-date {
    margin-top: 1.5%;
    font-size: clamp(0.55rem, 1.1vw, 0.85rem);
  }

  .hint {
    margin-top: 1.25rem;
    color: rgb(255 255 255 / 65%);
    font-size: 0.8rem;
    text-align: center;
  }

  @media (prefers-reduced-motion: reduce) {
    .certificate {
      transition: none;
      transform: none;
    }
  }
</style>
