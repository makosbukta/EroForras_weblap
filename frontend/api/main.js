console.log("main js betöltődött");

import { initServicesEvents } from "./events.js";

const servicesEvents = initServicesEvents({
  onOpenModal({ serviceKey }) {
    console.log("Modal megnyitva:", serviceKey);
  },
});

servicesEvents.on("toggle", ({ targetId, isOpen }) => {
  console.log(targetId, isOpen ? "nyitva" : "zárva");
});