const MAX_URL = "https://max.ru/u/f9LHodD0cOKgNWAXPgnWRoDgSmgnDBWS-pU5c5jHTduyMP9F0iSC8VgnfkY";

const header = document.querySelector("[data-header]");
const updateHeader = () => header?.classList.toggle("is-scrolled", window.scrollY > 12);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

// Hero: manual files turn into a reconciled working register.
const demo = document.getElementById("operationDemo");
const demoToggle = document.getElementById("demoToggle");
const demoState = document.getElementById("demoState");
const demoStatus = document.getElementById("demoStatus");
const phaseBefore = document.getElementById("phaseBefore");
const phaseAfter = document.getElementById("phaseAfter");
let isAfter = false;

function renderDemo() {
  demo.classList.toggle("is-after", isAfter);
  demoToggle.setAttribute("aria-pressed", String(isAfter));
  demoToggle.setAttribute(
    "aria-label",
    isAfter ? "Показать процесс до автоматизации" : "Показать результат после автоматизации"
  );
  demoState.textContent = isAfter ? "ПОСЛЕ ПИЛОТА" : "ДО АВТОМАТИЗАЦИИ";
  demoStatus.textContent = isAfter
    ? "Система собирает совпадения. Человек проверяет только исключения и принимает решения."
    : "Данные разрознены. Человек ищет каждое несовпадение сам.";
  phaseBefore.setAttribute("aria-hidden", String(isAfter));
  phaseAfter.setAttribute("aria-hidden", String(!isAfter));
}

if (demo && demoToggle) {
  demo.classList.add("demo-ready");
  demoToggle.addEventListener("click", () => {
    isAfter = !isAfter;
    renderDemo();
  });
  renderDemo();
}

// Accessible scenario tabs with arrow-key navigation.
const tabs = [...document.querySelectorAll("[data-scenario]")];
const panels = [...document.querySelectorAll("[data-panel]")];

function selectScenario(name, focus = false) {
  tabs.forEach((tab) => {
    const active = tab.dataset.scenario === name;
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
    if (active && focus) tab.focus();
  });
  panels.forEach((panel) => {
    panel.hidden = panel.dataset.panel !== name;
  });
}

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => selectScenario(tab.dataset.scenario));
  tab.addEventListener("keydown", (event) => {
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex !== null) {
      event.preventDefault();
      selectScenario(tabs[nextIndex].dataset.scenario, true);
    }
  });
});

// Links carrying a service preselect the relevant form value.
const serviceSelect = document.getElementById("service");
document.querySelectorAll("[data-service]").forEach((link) => {
  link.addEventListener("click", () => {
    const value = link.dataset.service;
    const option = [...serviceSelect.options].find((item) => item.value === value || item.text === value);
    if (option) serviceSelect.value = option.value;
  });
});

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const helper = document.createElement("textarea");
    helper.value = text;
    helper.setAttribute("readonly", "");
    helper.style.position = "fixed";
    helper.style.opacity = "0";
    document.body.appendChild(helper);
    helper.select();
    helper.setSelectionRange(0, helper.value.length);
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    helper.remove();
    return copied;
  }
}

const form = document.getElementById("leadForm");
const nameInput = document.getElementById("name");
const processInput = document.getElementById("process");
const volumeInput = document.getElementById("volume");
const formResult = document.getElementById("formResult");

function setFieldError(input, errorElement, message) {
  input.closest(".field").classList.toggle("has-error", Boolean(message));
  input.setAttribute("aria-invalid", String(Boolean(message)));
  errorElement.textContent = message;
}

nameInput.addEventListener("input", () => setFieldError(nameInput, document.getElementById("nameError"), ""));
processInput.addEventListener("input", () => setFieldError(processInput, document.getElementById("processError"), ""));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  formResult.hidden = true;
  formResult.querySelector("textarea")?.remove();

  const name = nameInput.value.trim();
  const process = processInput.value.trim();
  const volume = volumeInput.value.trim();
  const service = serviceSelect.value;
  let firstInvalid = null;

  if (name.length < 2) {
    setFieldError(nameInput, document.getElementById("nameError"), "Напишите имя — минимум 2 символа.");
    firstInvalid = nameInput;
  } else {
    setFieldError(nameInput, document.getElementById("nameError"), "");
  }

  if (process.length < 12) {
    setFieldError(processInput, document.getElementById("processError"), "Опишите процесс чуть подробнее — минимум 12 символов.");
    firstInvalid ||= processInput;
  } else {
    setFieldError(processInput, document.getElementById("processError"), "");
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const message = [
    "Здравствуйте, Николай! Хочу разобрать операционный процесс.",
    "",
    `Имя: ${name}`,
    `Интересует: ${service}`,
    `Процесс: ${process}`,
    `Объём / повторяемость: ${volume || "не указано"}`,
    "",
    "Заявка подготовлена на сайте «Операционка WB без рутины»."
  ].join("\n");

  const copied = await copyText(message);
  window.open(MAX_URL, "_blank", "noopener,noreferrer");

  const title = formResult.querySelector("strong");
  const description = formResult.querySelector("p");
  if (copied) {
    title.textContent = "Заявка скопирована.";
    description.textContent = "Вставьте текст в открывшийся чат MAX. Если новая вкладка не открылась, используйте кнопку ниже.";
  } else {
    title.textContent = "Скопируйте заявку вручную.";
    description.textContent = "Автоматическое копирование не сработало. Выделите текст ниже, скопируйте его и вставьте в чат MAX.";
    const manual = document.createElement("textarea");
    manual.value = message;
    manual.readOnly = true;
    manual.className = "manual-message";
    manual.setAttribute("aria-label", "Текст заявки для ручного копирования");
    manual.addEventListener("focus", () => manual.select());
    formResult.insertBefore(manual, formResult.querySelector("a"));
  }

  formResult.hidden = false;
  formResult.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
});
