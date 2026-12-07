/**
 * Google tag IDs for Color Auto Detailing.
 *
 * GA4 uses PUBLIC_GA_ID (fallback G-M47FRT6SY8). The Ads tag is configured
 * in Layout.astro on that same gtag.js snippet — do not add a second script.
 *
 * "Reached TYP" is the manual Google Ads conversion for a successful lead.
 * Enhanced conversions (gtag set user_data) are intentionally not sent:
 * the privacy policy does not disclose sharing form email or phone with
 * Google, and user_data would stay attached to later hits on the page.
 */
export const GA_MEASUREMENT_ID = import.meta.env.PUBLIC_GA_ID || 'G-M47FRT6SY8';

export const GOOGLE_ADS_ID = 'AW-923734902';

export const GOOGLE_ADS_LEAD_SEND_TO = 'AW-923734902/2rSICNCSoNAaEPamvLgD';

type GtagFn = (...args: unknown[]) => void;

export type TrackLeadOptions = {
  /** Fires after the GA4 hit is queued (event_callback) or after a short timeout. Use before redirect/navigation. */
  onGa4Sent?: () => void;
};

declare global {
  interface Window {
    gtag?: GtagFn;
    trackColorAutoLead?: (formName?: string, options?: TrackLeadOptions) => void;
  }
}

/** Fire only after the server accepts a lead (`res.ok && json.ok`). */
export function trackLeadConversion(formName?: string, options?: TrackLeadOptions): void {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  try {
    window.gtag('event', 'conversion', {
      send_to: GOOGLE_ADS_LEAD_SEND_TO,
    });

    const params: Record<string, unknown> = {
      page_location: window.location.href,
    };
    if (formName) {
      params.form_name = formName;
    }

    if (options?.onGa4Sent) {
      let finished = false;
      const finish = () => {
        if (finished) return;
        finished = true;
        options.onGa4Sent!();
      };
      params.event_callback = finish;
      params.event_timeout = 2000;
      window.gtag('event', 'generate_lead', params);
      window.setTimeout(finish, 2100);
    } else {
      window.gtag('event', 'generate_lead', params);
    }
  } catch {
    // Tracking must not change the success message or block the form.
  }
}