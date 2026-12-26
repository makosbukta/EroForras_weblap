import { initQuoteEvents } from "./events/quoteEvents.js";
import { kuldArajanlatkerest } from "./api/kliens.js";

const ui = initQuoteEvents({
  async onSubmit(payload) {
    await kuldArajanlatkerest(payload);
    ui.closeModal();
  },
});