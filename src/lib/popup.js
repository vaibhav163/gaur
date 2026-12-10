// Programmatic opener for the shared LeadPopup. Any "Get price list",
// "Get floor plans" or "Download brochure" button calls this; LeadPopup
// listens for the event and opens with the project pre-selected and the
// visitor's intent noted in the lead message.
export const OPEN_LEAD_EVENT = "gaurs:open-lead";

export function openLeadPopup(slug, intent = "") {
  window.dispatchEvent(new CustomEvent(OPEN_LEAD_EVENT, { detail: { slug, intent } }));
}
