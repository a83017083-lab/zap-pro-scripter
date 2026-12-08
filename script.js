// n8n Webhook URL (POST)
const WEBHOOK_URL = "https://n8nabhi78.app.n8n.cloud/webhook/scripter";

// 1. Confetti Celebration Engine (Warm Palette)
const launchConfetti = (function () {
  const canvas = document.getElementById("confetti-canvas");
  const ctx = canvas.getContext("2d");
  let particles = [];
  let animId = null;

  const colors = ["#ff2f3a", "#ff6b4a", "#ffb347", "#ffffff", "#ffd29d", "#ff8566"];

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  function animate() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.22;
      p.vx *= 0.99;
      p.rot += p.vRot;
      p.alpha -= 0.008;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });

    particles = particles.filter((p) => p.alpha > 0 && p.y < canvas.height + 40);
    if (particles.length > 0) {
      animId = requestAnimationFrame(animate);
    } else {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      animId = null;
    }
  }

  return function trigger() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const originX = canvas.width / 2;
    const originY = canvas.height * 0.45;

    for (let i = 0; i < 110; i++) {
      const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.4;
      const speed = 5 + Math.random() * 11;
      particles.push({
        x: originX + (Math.random() - 0.5) * 140,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2,
        w: 6 + Math.random() * 6,
        h: 4 + Math.random() * 4,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.25,
        alpha: 1
      });
    }

    if (!animId) animate();
  };
})();

// 2. Video File Dropzone Handling
const dropzone = document.getElementById("dropzone");
const videoInput = document.getElementById("video-upload");
const dropzoneEmpty = document.getElementById("dropzone-empty");
const dropzoneSelected = document.getElementById("dropzone-selected");
const fileNameEl = document.getElementById("file-name");
const fileSizeEl = document.getElementById("file-size");
const removeFileBtn = document.getElementById("remove-file-btn");

function formatBytes(bytes) {
  if (!bytes) return "0 MB";
  const mb = bytes / (1024 * 1024);
  return mb >= 1 ? `${mb.toFixed(2)} MB` : `${(bytes / 1024).toFixed(1)} KB`;
}

function updateFileUI(file) {
  if (file) {
    fileNameEl.textContent = file.name;
    fileSizeEl.textContent = formatBytes(file.size);
    dropzoneEmpty.style.display = "none";
    dropzoneSelected.style.display = "flex";
  } else {
    videoInput.value = "";
    dropzoneSelected.style.display = "none";
    dropzoneEmpty.style.display = "flex";
  }
}

videoInput.addEventListener("change", () => {
  updateFileUI(videoInput.files[0]);
});

removeFileBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  updateFileUI(null);
});

["dragenter", "dragover"].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  });
});

["dragleave", "drop"].forEach((evt) => {
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.remove("dragover");
  });
});

dropzone.addEventListener("drop", (e) => {
  const files = e.dataTransfer?.files;
  if (files && files.length > 0) {
    const dt = new DataTransfer();
    dt.items.add(files[0]);
    videoInput.files = dt.files;
    updateFileUI(files[0]);
  }
});

// 3. Base64 to Blob URL Helper
function base64ToBlobUrl(base64Str, mimeType = "application/pdf") {
  const cleanB64 = base64Str.replace(/^data:application\/pdf;base64,/i, "").trim();
  const byteChars = atob(cleanB64);
  const byteNumbers = new Array(byteChars.length);
  for (let i = 0; i < byteChars.length; i++) {
    byteNumbers[i] = byteChars.charCodeAt(i);
  }
  const byteArray = new Uint8Array(byteNumbers);
  const blob = new Blob([byteArray], { type: mimeType });
  return URL.createObjectURL(blob);
}

// 4. Extract Both PDFs from n8n Respond to Webhook Output
function extractPdfsFromResponse(rawText) {
  const pdfs = [];
  let parsed = null;

  try {
    parsed = JSON.parse(rawText);
  } catch (_) {
    const urls = rawText.match(/https?:\/\/[^\s"'<>]+\.pdf[^\s"'<>]*/gi) || rawText.match(/https?:\/\/[^\s"'<>]+/gi) || [];
    if (urls[0]) pdfs.push({ title: "Viral Scripts PDF", subtitle: "3 Viral Reel Scripts + Hooks & Captions", filename: "Full_Script.pdf", url: urls[0] });
    if (urls[1]) pdfs.push({ title: "Production & Editing Guide", subtitle: "Shot-by-Shot Mobile Filming & Editing Blueprint", filename: "Production_Guide.pdf", url: urls[1] });
    return pdfs;
  }

  const items = Array.isArray(parsed) ? parsed : [parsed];

  const findPdfEntries = (obj) => {
    if (!obj || typeof obj !== "object") return;

    if (obj.binary && typeof obj.binary === "object") {
      Object.entries(obj.binary).forEach(([key, fileObj], idx) => {
        if (fileObj && fileObj.data) {
          const url = base64ToBlobUrl(fileObj.data, fileObj.mimeType || "application/pdf");
          const isSecond = pdfs.length >= 1 || idx === 1;
          pdfs.push({
            title: isSecond ? "Production & Editing Guide" : "Viral Scripts PDF",
            subtitle: isSecond ? "Shot-by-Shot Mobile Filming & Editing Blueprint" : "3 Viral Reel Scripts + Hooks & Captions",
            filename: fileObj.fileName || (isSecond ? "Production_Guide.pdf" : "Full_Script.pdf"),
            url
          });
        }
      });
    }

    const scriptUrl = obj.scriptPdfUrl || obj.script_pdf || obj.scriptsPdf || obj.full_script_url || obj.pdf1;
    const guideUrl = obj.guidePdfUrl || obj.guide_pdf || obj.productionPdf || obj.production_guide_url || obj.pdf2;

    if (scriptUrl && typeof scriptUrl === "string") {
      const url = scriptUrl.startsWith("http") ? scriptUrl : base64ToBlobUrl(scriptUrl);
      pdfs.push({
        title: "Viral Scripts PDF",
        subtitle: "3 Viral Reel Scripts + Hooks & Captions",
        filename: "Full_Script.pdf",
        url
      });
    }

    if (guideUrl && typeof guideUrl === "string") {
      const url = guideUrl.startsWith("http") ? guideUrl : base64ToBlobUrl(guideUrl);
      pdfs.push({
        title: "Production & Editing Guide",
        subtitle: "Shot-by-Shot Mobile Filming & Editing Blueprint",
        filename: "Production_Guide.pdf",
        url
      });
    }

    if (pdfs.length === 0) {
      Object.entries(obj).forEach(([k, v]) => {
        if (typeof v === "string" && (v.startsWith("http") || v.startsWith("JVBERi0") || v.startsWith("data:application/pdf"))) {
          const isSecond = pdfs.length === 1;
          const url = v.startsWith("http") ? v : base64ToBlobUrl(v);
          pdfs.push({
            title: isSecond ? "Production & Editing Guide" : "Viral Scripts PDF",
            subtitle: isSecond ? "Shot-by-Shot Mobile Filming & Editing Blueprint" : "3 Viral Reel Scripts + Hooks & Captions",
            filename: isSecond ? "Production_Guide.pdf" : "Full_Script.pdf",
            url
          });
        }
      });
    }
  };

  items.forEach(findPdfEntries);
  return pdfs.slice(0, 2);
}

function renderPdfCards(pdfs) {
  const grid = document.getElementById("pdf-cards-grid");
  grid.innerHTML = "";

  pdfs.forEach((pdf) => {
    const card = document.createElement("div");
    card.className = "pdf-card";
    card.innerHTML = `
      <div class="pdf-card-top">
        <div class="pdf-icon">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
          </svg>
        </div>
        <div>
          <div class="pdf-card-title">${pdf.title}</div>
          <div class="pdf-card-desc">${pdf.subtitle}</div>
        </div>
      </div>
      <div class="pdf-card-actions">
        <a href="${pdf.url}" download="${pdf.filename}" class="action-btn primary">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="7 10 12 15 17 10"></polyline>
            <line x1="12" y1="15" x2="12" y2="3"></line>
          </svg>
          <span>Download PDF</span>
        </a>
        <a href="${pdf.url}" target="_blank" rel="noopener noreferrer" class="action-btn">
          <span>Open</span>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">
            <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
            <polyline points="15 3 21 3 21 9"></polyline>
            <line x1="10" y1="14" x2="21" y2="3"></line>
          </svg>
        </a>
      </div>
    `;
    grid.appendChild(card);
  });
}

// 5. Form Submission (POST multipart/form-data)
const scriptForm = document.getElementById("script-form");
const submitBtn = document.getElementById("submit-btn");
const loadingBox = document.getElementById("loading-box");
const resultBox = document.getElementById("result-box");
const errorBox = document.getElementById("error-box");

scriptForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  errorBox.classList.remove("active");

  const videoFile = videoInput.files[0];
  const topicVal = document.getElementById("topic-input").value.trim();
  const formatVal = document.getElementById("target-format").value;
  const brandVal = document.getElementById("brand-value").value;
  const durationVal = document.getElementById("timing-duration").value.trim();
  const languageVal = document.getElementById("script-language").value;
  const audienceVal = document.getElementById("target-audience").value.trim();
  const followersVal = document.getElementById("current-followers").value.trim();

  if (!videoFile || !topicVal || !formatVal || !brandVal || !durationVal || !languageVal || !audienceVal || followersVal === "") {
    errorBox.textContent = "Please fill in all required fields and upload your reference video.";
    errorBox.classList.add("active");
    return;
  }

  const formData = new FormData();
  formData.append("Upload your Video ", videoFile, videoFile.name);
  formData.append("Upload_your_Video_", videoFile, videoFile.name);
  formData.append("What's your topic? ", topicVal);
  formData.append("Target format .", formatVal);
  formData.append("Brand value ", brandVal);
  formData.append("Timing duration ", Number(durationVal));
  formData.append("Language ", languageVal);
  formData.append("Your target audience ", audienceVal);
  formData.append("Current follower ", Number(followersVal));

  resultBox.classList.remove("active");
  loadingBox.classList.add("active");
  submitBtn.disabled = true;

  try {
    const response = await fetch(WEBHOOK_URL, {
      method: "POST",
      body: formData
    });

    if (!response.ok) {
      throw new Error(`Webhook returned status ${response.status}`);
    }

    const contentType = response.headers.get("content-type") || "";
    let pdfs = [];

    if (contentType.includes("application/pdf")) {
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      pdfs = [{
        title: "Viral Scripts & Guide PDF",
        subtitle: "Generated Instagram Reel Document",
        filename: "Full_Script.pdf",
        url: blobUrl
      }];
    } else {
      const rawText = await response.text();
      pdfs = extractPdfsFromResponse(rawText);
    }

    if (pdfs.length === 0) {
      throw new Error("Workflow completed, but no PDF files or URLs were found in the webhook response.");
    }

    renderPdfCards(pdfs);
    loadingBox.classList.remove("active");
    resultBox.classList.add("active");
    launchConfetti();
  } catch (err) {
    loadingBox.classList.remove("active");
    errorBox.textContent = `Request failed: ${err.message || "Could not connect to n8n webhook."}`;
    errorBox.classList.add("active");
  } finally {
    submitBtn.disabled = false;
  }
});
