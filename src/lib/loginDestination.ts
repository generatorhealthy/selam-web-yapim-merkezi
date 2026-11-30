const DOCTOR_PANEL_ROUTE = "/doktor-paneli";
const CARD_PAYMENT_ROUTE = `${DOCTOR_PANEL_ROUTE}?odeme=kart`;

/** Only the explicitly supported specialist payment destination may cross the login screen. */
export const requestedDoctorDestination = (loginSearch: string): string | null => {
  const requested = new URLSearchParams(loginSearch).get("next");
  if (!requested) return null;

  try {
    const url = new URL(requested, "https://login.local");
    if (url.origin !== "https://login.local" || url.pathname !== DOCTOR_PANEL_ROUTE) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
};

export const resolveLoginDestination = (defaultRoute: string, loginSearch: string): string => {
  if (defaultRoute !== DOCTOR_PANEL_ROUTE) return defaultRoute;
  return requestedDoctorDestination(loginSearch) || defaultRoute;
};

export const doctorPanelLoginPath = (panelSearch: string): string => {
  if (new URLSearchParams(panelSearch).get("odeme") !== "kart") return "/giris-yap";
  return `/giris-yap?next=${encodeURIComponent(CARD_PAYMENT_ROUTE)}`;
};
