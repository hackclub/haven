<script lang="ts">
  let {
    participantName,
    certificateTitle = "Certificate of Participation",
    eventName = "Haven Jakarta",
    issuedDate = "November 14–15, 2026",
    frontSrc = "/certificates/haven-certificate-front.webp",
    backSrc = "/certificates/haven-certificate-back.webp"
  }: {
    participantName: string;
    certificateTitle?: string;
    eventName?: string;
    issuedDate?: string;
    frontSrc?: string;
    backSrc?: string;
  } = $props();

  let rotateX = $state(0);
  let rotateY = $state(0);
  let flipped = $state(false);

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;
    const element = event.currentTarget as HTMLElement;
    const bounds = element.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    rotateY = (x - 0.5) * 10;
    rotateX = (0.5 - y) * 10;
  }

  function resetTilt() {
    rotateX = 0;
    rotateY = 0;
  }

  function toggleSide() {
    flipped = !flipped;
    resetTilt();
  }
</script>

<svelte:head>
  <title>{certificateTitle} — {eventName}</title>
  <meta name="description" content="View your {eventName} certificate." />
</svelte:head>

<section class="certificate-shell" aria-label="Interactive certificate">
  <div
    class="tilt-stage"
    onpointermove={handlePointerMove}
    onpointerleave={resetTilt}
    onpointercancel={resetTilt}
  >
    <div
      class:flipped
      class="certificate"
      style="--rotate-x: {rotateX}deg; --rotate-y: {rotateY}deg"
    >
      <div class="face front" aria-hidden={flipped}>
        <img src={frontSrc} alt="" draggable="false" />
        <h1>{participantName}</h1>
      </div>

      <div class="face back" aria-hidden={!flipped}>
        <img src={backSrc} alt="Haven Jakarta certificate artwork" draggable="false" />
      </div>
    </div>
  </div>

  <div class="controls">
    <button type="button" class="flip-button" onclick={toggleSide}>
      {flipped ? "View front" : "View back"}
    </button>
    <p class="hint">Move your cursor to tilt the certificate, or flip it to view the back.</p>
  </div>
</section>

<style>
  .certificate-shell {
    width: min(100%, 1120px);
    margin-inline: auto;
    padding: clamp(1.25rem, 4vw, 3rem) 1rem;
    perspective: 1600px;
  }

  .tilt-stage {
    width: 100%;
    touch-action: pan-y;
  }

  .certificate {
    position: relative;
    width: 100%;
    aspect-ratio: 2047 / 1447;
    transform-style: preserve-3d;
    transform: rotateX(var(--rotate-x)) rotateY(var(--rotate-y)) rotateY(0deg);
    transition: transform 220ms ease-out, filter 220ms ease-out;
    will-change: transform;
    filter: drop-shadow(0 28px 32px rgb(0 0 0 / 30%));
  }

  .certificate.flipped {
    transform: rotateX(var(--rotate-x)) rotateY(calc(var(--rotate-y) + 180deg));
  }

  .face {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: 1.1%;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
  }

  .face img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
    user-select: none;
    pointer-events: none;
  }

  .back {
    transform: rotateY(180deg);
  }

  .front h1 {
    position: absolute;
    top: 43.5%;
    left: 15%;
    width: 70%;
    margin: 0;
    color: #805116;
    font-family: Georgia, "Times New Roman", serif;
    font-size: clamp(1rem, 3.15vw, 2.8rem);
    font-weight: 600;
    line-height: 1.12;
    text-align: center;
    overflow-wrap: anywhere;
    text-wrap: balance;
    pointer-events: none;
  }

  .controls {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.7rem;
    margin-top: 1.5rem;
  }

  .flip-button {
    border: 1px solid rgb(255 220 150 / 75%);
    border-radius: 999px;
    padding: 0.7rem 1.4rem;
    background: #9e3e12;
    color: #fff8e8;
    font: inherit;
    font-weight: 650;
    cursor: pointer;
    transition: background 160ms ease, transform 160ms ease;
  }

  .flip-button:hover {
    background: #7d2e0c;
    transform: translateY(-2px);
  }

  .flip-button:focus-visible {
    outline: 3px solid #f7d98d;
    outline-offset: 3px;
  }

  .hint {
    margin: 0;
    color: rgb(255 248 232 / 72%);
    font-size: 0.85rem;
    text-align: center;
  }

  @media (max-width: 600px) {
    .certificate-shell {
      padding-inline: 0.5rem;
    }

    .front h1 {
      top: 43.5%;
      font-size: clamp(0.8rem, 4vw, 1.4rem);
    }

    .controls {
      margin-top: 1rem;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .certificate,
    .flip-button {
      transition: none;
    }
  }
</style>
