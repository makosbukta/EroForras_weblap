import { initQuoteModalEvents } from "./events/quoteModalEvents.js";

const quoteModal = initQuoteModalEvents({
  onSubmit(payload) {
    console.log("Ajánlatkérés beküldve:", payload);
  },
});

quoteModal.on("subtitleToggle", ({ targetId, isOpen }) => {
  console.log(`${targetId}:`, isOpen ? "lenyitva" : "becsukva");
});