export function toggleDescription(button, descEl) {
  const isHidden = descEl.classList.toggle("d-none");
  const isOpen = !isHidden;
  button.setAttribute("aria-expanded", String(isOpen));
  return isOpen;
}

export function prepareModalForm(form, serviceKey) {
  if (!form) return;
  form.dataset.service = serviceKey;
  form.innerHTML = "";
}