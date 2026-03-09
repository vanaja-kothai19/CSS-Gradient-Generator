const gradientType = document.getElementById("gradientType");
const color1Input = document.getElementById("color1");
const color2Input = document.getElementById("color2");
const angleSlider = document.getElementById("angleSlider");
const angleValue = document.getElementById("angleValue");
const extraColors = document.getElementById("extraColors");
const addColorBtn = document.getElementById("addColorBtn");
const previewBox = document.getElementById("previewBox");
const cssOutput = document.getElementById("cssOutput");
const copyBtn = document.getElementById("copyBtn");
const swapBtn = document.getElementById("swapBtn");
const randomBtn = document.getElementById("randomBtn");
const message = document.getElementById("message");
const modeIndicator = document.getElementById("modeIndicator");
const historyList = document.getElementById("historyList");

const STORAGE_KEY = "cssGradientGeneratorHistoryV1";
const MAX_COLORS = 5;
const MAX_HISTORY = 5;
let hasGenerated = false;

function setMessage(text, type = "") {
  message.textContent = text;
  message.className = "message";
  if (type) {
    message.classList.add(type);
  }
}

function isValidHexColor(value) {
  return /^#[0-9a-fA-F]{6}$/.test(value);
}

function randomHexColor() {
  const randomChannel = () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0");
  return `#${randomChannel()}${randomChannel()}${randomChannel()}`;
}

function getColorInputs() {
  return [color1Input, color2Input, ...extraColors.querySelectorAll(".gradient-color")];
}

function updateAngleLabel() {
  if (gradientType.value === "radial") {
    angleValue.textContent = "N/A";
    angleSlider.disabled = true;
    return;
  }
  angleSlider.disabled = false;
  angleValue.textContent = `${angleSlider.value}deg`;
}

function updateModeLabel() {
  modeIndicator.textContent = `Mode: ${gradientType.value}`;
}

function renderExtraControls() {
  const count = getColorInputs().length;
  addColorBtn.disabled = count >= MAX_COLORS;
}

function createExtraColorInput(initialColor = "#22c55e") {
  const wrapper = document.createElement("div");
  wrapper.className = "extra-color-item";

  const input = document.createElement("input");
  input.type = "color";
  input.className = "gradient-color";
  input.value = initialColor;
  input.setAttribute("aria-label", "Extra gradient color");
  input.addEventListener("input", generateGradient);

  const removeBtn = document.createElement("button");
  removeBtn.type = "button";
  removeBtn.className = "btn btn-muted";
  removeBtn.textContent = "Remove";
  removeBtn.addEventListener("click", () => {
    wrapper.remove();
    renderExtraControls();
    generateGradient();
  });

  wrapper.appendChild(input);
  wrapper.appendChild(removeBtn);
  extraColors.appendChild(wrapper);
  renderExtraControls();
}

function buildGradientString(type, angle, colors) {
  if (type === "radial") {
    return `radial-gradient(circle, ${colors.join(", ")})`;
  }
  return `linear-gradient(${angle}deg, ${colors.join(", ")})`;
}

function getHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("History parse error:", error);
    return [];
  }
}

function saveHistory(history) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(0, MAX_HISTORY)));
  } catch (error) {
    console.error("History save error:", error);
  }
}

function renderHistory() {
  const history = getHistory();
  historyList.innerHTML = "";

  if (history.length === 0) {
    historyList.innerHTML = '<p class="history-empty">No history yet.</p>';
    return;
  }

  history.forEach((item) => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "history-item";
    card.setAttribute("aria-label", "Reuse saved gradient");

    const swatch = document.createElement("div");
    swatch.className = "history-swatch";
    swatch.style.background = item.gradient;

    const code = document.createElement("div");
    code.className = "history-code";
    code.textContent = item.css;

    card.appendChild(swatch);
    card.appendChild(code);
    card.addEventListener("click", () => applyHistory(item));
    historyList.appendChild(card);
  });
}

function storeCurrentGradient(css, gradient, type, angle, colors) {
  // localStorage history system:
  // Keep latest unique gradients and limit list to the last 5 entries.
  const nextItem = { css, gradient, type, angle, colors };
  const history = getHistory();
  const withoutDupes = history.filter((item) => item.css !== css);
  const merged = [nextItem, ...withoutDupes].slice(0, MAX_HISTORY);
  saveHistory(merged);
  renderHistory();
}

function applyHistory(item) {
  try {
    gradientType.value = item.type === "radial" ? "radial" : "linear";
    angleSlider.value = Number.isFinite(item.angle) ? item.angle : 120;

    const [first = "#ff6b6b", second = "#4f46e5", ...rest] = Array.isArray(item.colors) ? item.colors : [];
    color1Input.value = isValidHexColor(first) ? first : "#ff6b6b";
    color2Input.value = isValidHexColor(second) ? second : "#4f46e5";
    extraColors.innerHTML = "";

    rest.slice(0, MAX_COLORS - 2).forEach((color) => {
      createExtraColorInput(isValidHexColor(color) ? color : randomHexColor());
    });

    updateAngleLabel();
    updateModeLabel();
    renderExtraControls();
    generateGradient(false);
  } catch (error) {
    console.error("Apply history error:", error);
    setMessage("Could not load this history item.", "error");
  }
}

function getColors() {
  return getColorInputs().map((input) => input.value);
}

function validateColors(colors) {
  if (!Array.isArray(colors) || colors.length < 2) return false;
  return colors.every((color) => isValidHexColor(color));
}

function clearGeneratedState() {
  previewBox.classList.add("preview-placeholder");
  previewBox.textContent = "Change any control to generate a gradient preview";
  previewBox.style.background = "#e5e7eb";
  cssOutput.textContent = "";
  hasGenerated = false;
}

function generateGradient(saveToHistory = true) {
  try {
    const type = gradientType.value;
    const angle = Number(angleSlider.value);
    const colors = getColors();

    updateAngleLabel();
    updateModeLabel();
    renderExtraControls();

    // Error handling:
    // Validate gradient inputs to prevent broken/empty CSS output.
    if (!validateColors(colors)) {
      clearGeneratedState();
      setMessage("Please select valid colors.", "error");
      return;
    }

    // Gradient generation logic:
    // Build a linear/radial CSS gradient string based on type, angle, and colors.
    const gradient = buildGradientString(type, angle, colors);
    const cssCode = `background: ${gradient};`;

    // Live preview updates:
    // Apply generated gradient to the preview area and output code instantly.
    previewBox.classList.remove("preview-placeholder");
    previewBox.textContent = "";
    previewBox.style.background = gradient;
    cssOutput.textContent = cssCode;
    hasGenerated = true;
    setMessage("");

    if (saveToHistory) {
      storeCurrentGradient(cssCode, gradient, type, angle, colors);
    }
  } catch (error) {
    console.error("Generate gradient error:", error);
    clearGeneratedState();
    setMessage("Something went wrong while generating the gradient.", "error");
  }
}

function swapMainColors() {
  const first = color1Input.value;
  color1Input.value = color2Input.value;
  color2Input.value = first;
  generateGradient();
}

function randomizeColors() {
  getColorInputs().forEach((input) => {
    input.value = randomHexColor();
  });
  generateGradient();
}

async function copyCSS() {
  try {
    // Clipboard copy logic:
    // Only copy when a gradient is generated and CSS output exists.
    if (!hasGenerated || !cssOutput.textContent.trim()) {
      setMessage("No CSS code to copy.", "error");
      return;
    }
    await navigator.clipboard.writeText(cssOutput.textContent.trim());
    setMessage("CSS copied successfully", "success");
  } catch (error) {
    console.error("Copy CSS error:", error);
    setMessage("Unable to copy CSS. Please copy it manually.", "error");
  }
}

function addColor() {
  if (getColorInputs().length >= MAX_COLORS) return;
  createExtraColorInput(randomHexColor());
  generateGradient();
}

gradientType.addEventListener("change", generateGradient);
color1Input.addEventListener("input", generateGradient);
color2Input.addEventListener("input", generateGradient);
angleSlider.addEventListener("input", generateGradient);
addColorBtn.addEventListener("click", addColor);
swapBtn.addEventListener("click", swapMainColors);
randomBtn.addEventListener("click", randomizeColors);
copyBtn.addEventListener("click", copyCSS);

updateAngleLabel();
updateModeLabel();
renderExtraControls();
renderHistory();
