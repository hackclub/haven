
<script lang="ts">
  import html2canvas from "html2canvas";
  import { jsPDF } from "jspdf";

  let {
    participantName,
    certificateId,
    certificateTitle = "Certificate of Participation",
    eventName = "Haven Jakarta",
    issuedDate = "November 14–15, 2026",
    frontSrc = "/certificates/haven-certificate-front.webp",
    backSrc = "/certificates/haven%20certificate%20back.png"
  }: {
    participantName: string;
    certificateId: string;
    certificateTitle?: string;
    eventName?: string;
    issuedDate?: string;
    frontSrc?: string;
    backSrc?: string;
  } = $props();

  let rotateX = $state(0);
  let rotateY = $state(0);
  let shineX = $state(50);
  let shineY = $state(50);
  let flipped = $state(false);

  let downloading = $state(false);
  let exportElement: HTMLDivElement | undefined = $state();

  function handlePointerMove(event: PointerEvent) {
    if (event.pointerType === "touch") return;

    const element = event.currentTarget as HTMLElement;
    const bounds = element.getBoundingClientRect();

    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;

    rotateY = (x - 0.5) * 12;
    rotateX = (0.5 - y) * 12;

    shineX = x * 100;
    shineY = y * 100;
  }

  function resetTilt() {
    rotateX = 0;
    rotateY = 0;
    shineX = 50;
    shineY = 50;
  }

  function toggleSide() {
    flipped = !flipped;
    resetTilt();
  }

  async function downloadCertificate(format: "png" | "pdf") {
    if (downloading || !exportElement) return;

    downloading = true;

    const originalStyle = exportElement.getAttribute("style");

    try {
      const image = exportElement.querySelector("img");

      if (!image) {
        throw new Error("Certificate image not found.");
      }

      await image.decode();
      await document.fonts.ready;

      // Temporarily move the export element into the viewport.
      Object.assign(exportElement.style, {
        position: "fixed",
        top: "0",
        left: "0",
        width: "2047px",
        height: "1447px",
        opacity: "1",
        visibility: "visible",
        zIndex: "9999",
        pointerEvents: "none"
      });

      const canvas = await html2canvas(exportElement, {
        scale: 2,
        width: 2047,
        height: 1447,
        backgroundColor: "#ffffff",
        useCORS: true,
        logging: false,
        scrollX: 0,
        scrollY: 0
      });

      const imageData = canvas.toDataURL("image/png");
      const filename = `haven-certificate-${certificateId}`;

      if (format === "png") {
        const link = document.createElement("a");
        link.href = imageData;
        link.download = `${filename}.png`;
        link.click();
      } else {
        const pdf = new jsPDF({
          orientation: "landscape",
          unit: "mm",
          format: "a4"
        });

        pdf.addImage(imageData, "PNG", 0, 0, 297, 210);
        pdf.save(`${filename}.pdf`);
      }
    } catch (error) {
      console.error("Certificate download failed:", error);
      alert("Unable to download certificate. Please try again.");
    } finally {
      if (originalStyle === null) {
        exportElement.removeAttribute("style");
      } else {
        exportElement.setAttribute("style", originalStyle);
      }

      downloading = false;
    }
  }
</script>

<section class="certificate-section">
  <div class="viewer">
    <div
      class="tilt-container"
      role="group"
      aria-label="Interactive certificate preview"
      onpointermove={handlePointerMove}
      onpointerleave={resetTilt}
      style={`transform: rotateX(${rotateX}deg) rotateY(${rotateY}deg); --shine-x: ${shineX}%; --shine-y: ${shineY}%;`}
    >
      <div class="certificate" class:flipped>
        <div class="face front">
          <img src={frontSrc} alt="Front of Haven Jakarta certificate" />
          <h1>{participantName}</h1>
        </div>

        <div class="face back">
          <img src={backSrc} alt="Back of Haven Jakarta certificate" />
        </div>
      </div>
    </div>
  </div>

  <div class="controls">
    <button class="side-button" type="button" onclick={toggleSide}>
      {flipped ? "View Front" : "View Back"}
    </button>

    <span class="side-indicator">
      {flipped ? "BACK SIDE" : "FRONT SIDE"}
    </span>
  </div>

  <div class="certificate-info">
    <div class="info-label">CERTIFICATE ID</div>
    <div class="info-value">{certificateId}</div>
    <div class="info-event">{eventName}</div>
  </div>

  <div class="download-actions">
    <button
      class="download-button"
      type="button"
      onclick={() => downloadCertificate("pdf")}
      disabled={downloading}
    >
      {downloading ? "Preparing..." : "Download PDF"}
    </button>

    <button
      class="download-button secondary"
      type="button"
      onclick={() => downloadCertificate("png")}
      disabled={downloading}
    >
      {downloading ? "Preparing..." : "Download PNG"}
    </button>
  </div>

  <p class="download-note">
    Download your official certificate in PDF or PNG format.
  </p>

  <!-- Hidden export element -->
  <div
    class="certificate-export"
    bind:this={exportElement}
    aria-hidden="true"
  >
    <div class="export-face">
      <img src={frontSrc} alt="" />
      <h1>{participantName}</h1>
    </div>
  </div>
</section>

<style>
  .certificate-section {
    width: 100%;
    max-width: 1100px;
    margin: 0 auto;
    padding: 1rem;
    color: #e8eee9;
  }

  .viewer {
    width: 100%;
    perspective: 1400px;
    padding: 1.5rem 0;
  }

  .tilt-container {
    width: 100%;
    max-width: 900px;
    margin: 0 auto;
    aspect-ratio: 2047 / 1447;
    transition: transform 180ms ease-out;
    transform-style: preserve-3d;
  }

  .certificate {
    position: relative;
    width: 100%;
    height: 100%;
    transform-style: preserve-3d;
    transition: transform 750ms cubic-bezier(0.2, 0.7, 0.2, 1);
  }

  .certificate.flipped {
    transform: rotateY(180deg);
  }

  .face {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: hidden;
    border-radius: 5px;
    backface-visibility: hidden;
    -webkit-backface-visibility: hidden;
    background: #ffffff;
    box-shadow: 0 25px 60px rgba(0, 0, 0, 0.3);
  }

  .face img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }

  .face.front h1 {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 85%;
  margin: 0;
  transform: translate(-50%, -50%);
  color: #8A5B15;;
  font-family: "Cormorant Garamond", serif;
  font-size: clamp(48px, 9.77vw, 200px);
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
}

  .face.back {
    transform: rotateY(180deg);
  }

  .tilt-container::after {
    content: "";
    position: absolute;
    inset: 0;
    z-index: 2;
    pointer-events: none;
    border-radius: 5px;
    background: radial-gradient(
      circle at var(--shine-x) var(--shine-y),
      rgba(255, 255, 255, 0.2),
      transparent 35%
    );
  }

  .controls {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    margin: 1.5rem 0;
  }

  .side-button {
    padding: 0.7rem 1.5rem;
    border: 1px solid #bca66e;
    border-radius: 999px;
    background: transparent;
    color: #e6d7aa;
    font: inherit;
    cursor: pointer;
    transition: background 180ms ease;
  }

  .side-button:hover {
    background: rgba(188, 166, 110, 0.15);
  }

  .side-indicator {
    color: #a8b9ad;
    font-size: 0.7rem;
    letter-spacing: 0.15em;
  }

  .certificate-info {
    max-width: 500px;
    margin: 2rem auto 1.5rem;
    padding: 1.2rem;
    border: 1px solid rgba(196, 180, 128, 0.3);
    border-radius: 12px;
    background: rgba(255, 255, 255, 0.04);
    text-align: center;
  }

  .info-label {
    margin-bottom: 0.5rem;
    color: #c9b77e;
    font-size: 0.7rem;
    letter-spacing: 0.18em;
  }

  .info-value {
    color: #f0ead9;
    font-family: monospace;
    font-size: 1rem;
    overflow-wrap: anywhere;
  }

  .info-event {
    margin-top: 0.6rem;
    color: #a8b9ad;
    font-size: 0.85rem;
  }

  .download-actions {
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 0.8rem;
    margin-top: 1.5rem;
  }

  .download-button {
    min-width: 155px;
    padding: 0.85rem 1.5rem;
    border: 1px solid #c9b77e;
    border-radius: 999px;
    background: #d8c69a;
    color: #18382d;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
    transition: opacity 180ms ease, transform 180ms ease;
  }

  .download-button:hover:not(:disabled) {
    transform: translateY(-2px);
  }

  .download-button.secondary {
    background: transparent;
    color: #e6d7aa;
  }

  .download-button:disabled {
    opacity: 0.5;
    cursor: wait;
  }

  .download-note {
    margin-top: 0.9rem;
    color: #9aaca1;
    font-size: 0.8rem;
    text-align: center;
  }

  .certificate-export {
    position: fixed;
    top: 0;
    left: -10000px;
    width: 2047px;
    height: 1447px;
    overflow: hidden;
    pointer-events: none;
    opacity: 0;
  }

  .export-face {
    position: relative;
    width: 2047px;
    height: 1447px;
    overflow: hidden;
    background: #ffffff;
  }

  .export-face img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: fill;
  }

  .export-face h1 {
  position: absolute;
  top: 45%;
  left: 50%;
  width: 85%;
  margin: 0;
  transform: translate(-50%, -50%);

  color: #8A5B15;
  font-family: "Cormorant Garamond", serif;
  font-size: 200px;
  font-weight: 600;
  line-height: 1.2;
  text-align: center;
}

  @media (max-width: 600px) {
    .certificate-section {
      padding: 0.5rem;
    }

    .viewer {
      padding: 1rem 0;
    }

    .controls {
      margin: 1rem 0;
    }

    .download-actions {
      flex-direction: column;
      align-items: stretch;
    }

    .download-button {
      width: 100%;
    }
  }
</style>