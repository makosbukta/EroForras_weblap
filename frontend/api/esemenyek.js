export function initQuoteModalEvents({ onSubmit } = {}) {
  const modalEl = document.getElementById("quoteModal");
  const modalBody = document.getElementById("quoteModalBody");
  const template = document.getElementById("quoteFormTemplate");
  const subtitleButtons = document.querySelectorAll(".subtitle-toggle");

  if (!modalEl || !modalBody || !template) return;

  const listeners = {
    subtitleToggle: [],
    open: [],
    submit: [],
  };

  function handleSubtitleClick(event) {
    const btn = event.currentTarget;
    const targetId = btn.getAttribute("aria-controls");
    const targetEl = targetId ? document.getElementById(targetId) : null;
    if (!targetEl) return;

    const isHidden = targetEl.classList.toggle("d-none");
    const isOpen = !isHidden;
    btn.setAttribute("aria-expanded", String(isOpen));

    listeners.subtitleToggle.forEach((fn) => fn({ targetId, isOpen, button: btn }));
  }

  function mountFormForContext(context) {
    modalBody.innerHTML = "";
    const fragment = template.content.cloneNode(true);

    fragment.querySelectorAll("[data-id]").forEach((el) => {
      el.id = `${context}_${el.dataset.id}`;
    });
    fragment.querySelectorAll("[data-for]").forEach((label) => {
      label.htmlFor = `${context}_${label.dataset.for}`;
    });

    const form = fragment.querySelector("form");
    const contextInput = form.querySelector('input[name="context"]');
    if (contextInput) contextInput.value = context;

    const presetMap = {
      berszamfejtes: "berszamfejtes",
      munkaugy: "munkaugy",
      dokumentacio: "munkaugyi_dokumentacio",
    };
    if (presetMap[context]) {
      const cb = form.querySelector(`.service-checkbox[value="${presetMap[context]}"]`);
      if (cb) cb.checked = true;
    }

    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(form);
      const payload = {
        context,
        languages: formData.getAll("languages[]"),
        services: formData.getAll("services[]"),
        fields: Object.fromEntries(
          [...formData.entries()].filter(([k]) => !k.endsWith("[]"))
        ),
      };

      if (typeof onSubmit === "function") onSubmit(payload, event, form);
      listeners.submit.forEach((fn) => fn(payload, event, form));
    });

    modalBody.appendChild(fragment);
  }

  function handleShowModal(event) {
    const trigger = event.relatedTarget;
    const context = trigger?.dataset.context || "altalanos";

    modalEl.dataset.context = context;
    mountFormForContext(context);

    listeners.open.forEach((fn) => fn({ context }));
  }

  subtitleButtons.forEach((btn) => btn.addEventListener("click", handleSubtitleClick));
  modalEl.addEventListener("show.bs.modal", handleShowModal);

  return {
    on(eventName, callback) {
      if (listeners[eventName]) listeners[eventName].push(callback);
    },
    destroy() {
      subtitleButtons.forEach((btn) => btn.removeEventListener("click", handleSubtitleClick));
      modalEl.removeEventListener("show.bs.modal", handleShowModal);
      listeners.subtitleToggle = [];
      listeners.open = [];
      listeners.submit = [];
    },
  };
}