import type { RequestHandler } from "express";
import { site } from "../client/src/content/site";

/** This is not a receiver: native form submissions must never look successful.
 * Register before body parsers; no submitted values are read, logged or stored. */
export const rejectContactPost: RequestHandler = (_req, res) => {
  res
    .status(405)
    .set({
      Allow: "GET, HEAD",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
    })
    .type("text/plain")
    .send(
      "Er is niets verstuurd.\n\n" +
        "Het formulier kan alleen een e-mailconcept openen met werkend JavaScript. " +
        "Deze website neemt op dit adres geen formulierverzoeken in ontvangst.\n\n" +
        `Ga terug naar de contactpagina of mail zelf naar ${site.email}. ` +
        "Deel geen BSN, dossier of medische informatie."
    );
};
