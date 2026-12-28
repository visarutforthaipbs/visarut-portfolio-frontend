/**
 * Records in Google Analytics that someone reached out. Only the method is sent:
 * never a name, address or message. GA4 adds the page by itself.
 */
export function trackContact(method: "form" | "email" | "phone") {
  // One event name each, so reports can tell them apart without a custom dimension in GA4.
  const name = { form: "generate_lead", email: "email_click", phone: "phone_click" }[method];
  window.gtag?.("event", name);
}
