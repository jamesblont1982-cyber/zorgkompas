import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render } from "../client/src/entry-server";
import { site, pages, publicPaths } from "../client/src/content/site";
import {
  contactChannels,
  contactRoles,
} from "../client/src/content/contact-channels";
import {
  createContactDraft,
  handoffContactDraft,
} from "../client/src/lib/contact-draft";
import { popularTopics } from "../client/src/content/findability";
import { search } from "../client/src/lib/site-search";
const main = (path: string) =>
  render(path).body.match(/<main[\s\S]*?<\/main>/)![0];
const example = {
  role: "Ouder/verzorger",
  name: "Fictieve test",
  email: "controle@example.invalid",
  subject: "Algemene vraag & overleg",
  message:
    "Test — geen echte aanvraag.\nEen algemene vraag, zonder persoonsgegevens van cliënten.",
};

describe("eenduidige contactmogelijkheden", () => {
  it("heeft drie vaste labels met juiste, verschillende kanaalbestemmingen", () => {
    expect(contactChannels.map(c => [c.label, c.href])).toEqual([
      ["Bel ons", "tel:+31614262385"],
      ["WhatsApp ons", "https://wa.me/31614262385"],
      ["Mail ons", "mailto:info@zorgkompasgroep.nl"],
    ]);
  });
  it("toont de aangeleverde contactkop en intro in betekenisvolle SSR", () => {
    const html = main("/contact");
    expect(html).toContain("Neem contact op met Zorgkompas Groep");
    expect(pages["/contact"].intro).toBe(
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee. U kunt ons bellen, WhatsAppen of mailen."
    );
    expect(html).toContain(
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden?"
    );
    expect(html.match(/<h1[ >]/g)).toHaveLength(1);
    expect(html.match(/class="zk-contact-card zk-contact-card-/g)).toHaveLength(
      3
    );
    for (const channel of contactChannels)
      expect(html).toContain(`href="${channel.href}"`);
  });
  it("behoudt bezoekadres, veiligheid, 112 en afspraakgrenzen", () => {
    const html = main("/contact");
    for (const text of [
      site.address,
      site.postalCode,
      site.city,
      "Bezoek op afspraak",
      "geen dossier, BSN of medische informatie",
      "niet automatisch het adres van een woonplek",
      "niet gegarandeerd",
      "geen online reservering",
      "persoonlijke bevestiging",
    ])
      expect(html).toContain(text);
    expect(html).toContain('href="tel:112"');
    expect(html).not.toMatch(
      /openingstijd|binnen \d+ uur|gegarandeerde reactie/
    );
  });
  it("heeft één aanmeldverwijzing en geen dubbele stappen of losse terugbel-/kennismakingsknoppen", () => {
    const html = main("/contact");
    expect(html.match(/href="\/aanmelden"/g)).toHaveLength(1);
    expect(html).toContain("Een jongere aanmelden? Bekijk onze aanmeldroute.");
    expect(html).not.toMatch(
      /contact-start-steps|zk-requests|Terugbelverzoek|Kennismaking aanvragen/
    );
    expect(html).toContain("Terugbellen of kennismaken");
    expect(main("/aanmelden")).toContain("Hoe werkt aanmelden bij Zorgkompas?");
    expect(main("/aanmelden").match(/id="aanmeldstap-/g)).toHaveLength(5);
  });
  it("vraagt precies de vijf noodzakelijke velden en vier rolkeuzes", () => {
    const html = main("/contact");
    const form = html.match(/<form[\s\S]*?<\/form>/)![0];
    expect(
      [
        ...form.matchAll(/<(?:input|select|textarea)\b[^>]*name="([^"]+)"/g),
      ].map(m => m[1])
    ).toEqual(["role", "name", "email", "subject", "message"]);
    expect(contactRoles).toEqual([
      "Ouder/verzorger",
      "Jongere",
      "Verwijzer",
      "Anders",
    ]);
    expect(form).not.toMatch(
      /name="(?:location|phone|bsn|diagnosis|attachment)"|type="file"/
    );
    expect(form).toContain('type="email"');
    expect(form).toContain('maxLength="120"');
    expect(form).toContain('maxLength="200"');
    expect(form).toContain('maxLength="1500"');
  });
  it("maakt geen schijnontvangst en houdt de vaste gesloten POST-terugval", () => {
    const form = main("/contact").match(/<form[\s\S]*?<\/form>/)![0];
    expect(form).toContain('method="post"');
    expect(form).toContain('action="/contact"');
    expect(
      form.match(/<(?:input|select|textarea|button)\b[^>]*disabled=""/g)
    ).toHaveLength(6);
    expect(form).toContain("De knop opent uw eigen mailprogramma");
    expect(form).toContain("De website verstuurt of registreert geen aanvraag.");
    expect(form).toContain("E-mail voorbereiden");
  });
  it("bouwt een veilig gecodeerd concept met vaste ontvanger en het eigen onderwerp", () => {
    const url = new URL(createContactDraft(example));
    expect(url.protocol).toBe("mailto:");
    expect(url.pathname).toBe(site.email);
    expect(url.searchParams.get("subject")).toBe(example.subject);
    expect(url.searchParams.get("body")).toContain("Ik ben: Ouder/verzorger");
    expect(url.searchParams.get("body")).toContain(example.message);
    expect(url.searchParams.size).toBe(2);
  });
  it("normaliseert onderwerpregels zonder headers of extra ontvangers toe te voegen", () => {
    const url = new URL(
      createContactDraft({
        ...example,
        subject: "Vraag\r\n&bcc=vreemd@example.invalid",
      })
    );
    expect(url.pathname).toBe(site.email);
    expect(url.searchParams.has("bcc")).toBe(false);
    expect(url.searchParams.get("subject")).not.toMatch(/[\r\n]/);
    expect(url.searchParams.get("subject")).toContain("&bcc=");
  });
  it("test overdracht en fout zonder echte mail of serveraanroep", () => {
    const navigate = vi.fn();
    const result = handoffContactDraft(example, navigate);
    expect(navigate).toHaveBeenCalledOnce();
    expect(navigate).toHaveBeenCalledWith(result);
    expect(() =>
      handoffContactDraft(example, () => {
        throw Error("Geen mailapp");
      })
    ).toThrow("Geen mailapp");
  });
  it("houdt ingevulde vragen buiten opslag, logs en netwerk", () => {
    const source =
      readFileSync("client/src/components/site/Contact.tsx", "utf8") +
      readFileSync("client/src/lib/contact-draft.ts", "utf8");
    expect(source).not.toMatch(
      /localStorage|sessionStorage|fetch\(|sendBeacon|console\.|axios|invokeLLM|XMLHttpRequest/
    );
    expect(source).toContain("event.preventDefault()");
    expect(source).toContain("reportValidity()");
    expect(source).toContain(
      "Uw ingevulde vraag blijft in het formulier staan"
    );
    expect(source).toContain(
      "De mailapp is aangeroepen. Er is nog niets verstuurd."
    );
  });
  it("registreert geen invoerwaarden via de applicatie-eigen Preview-debugcollector", () => {
    const vite = readFileSync("vite.config.ts", "utf8");
    expect(vite).not.toMatch(
      /vitePluginManusDebugCollector|debug-collector\.js|sessionReplay|writeToLogFile/
    );
    expect(vite).toContain("vitePluginPublicPlatformConfig()");
    expect(vite).toContain("**/.manus-logs/**");
  });
  it("gebruikt op iedere footer drie correcte kanalen, geen telefoonnummer-naar-WhatsApp", () => {
    for (const path of publicPaths) {
      const footer = render(path).body.match(/<footer[\s\S]*?<\/footer>/)![0];
      for (const c of contactChannels)
        expect(footer).toContain(`class="footer-${c.id}" href="${c.href}"`);
      expect(footer.match(/data-contact-channel=/g)).toHaveLength(3);
      expect(footer).not.toContain("open gesprek in WhatsApp");
    }
  });
  it("behoudt Home-contact en aparte aanmeldinformatie zonder de hulpwijzer te verbouwen", () => {
    const html = main("/");
    expect(html).toContain("Voor wie zoekt u informatie?");
    expect(html).toContain('href="/contact"');
    expect(html.match(/class="zk-help-guide home-audiences"/g)).toHaveLength(1);
    expect(main("/aanmelden").match(/id="aanmeldstap-/g)).toHaveLength(5);
    expect(pages["/aanmelden"].eyebrow).toBe("Aanmelden");
    expect(pages["/contact"].eyebrow).toBe("Contact");
    expect(popularTopics.find(t => t.label === "Eerste contact")?.href).toBe(
      "/contact"
    );
  });
  it("geeft verwijzers dezelfde kanalen zonder aparte algemene mailtemplate", () => {
    const section = main("/voor-verwijzers")
      .split('id="professionals-contact"')[1]
      .split("</aside>")[0];
    expect(section).toContain(`href="${site.tel}"`);
    expect(section).toContain(`href="mailto:${site.email}"`);
    expect(section).not.toContain(`href="${site.whatsapp}"`);
    expect(section.match(/href="mailto:/g)).toHaveLength(1);
    expect(section).not.toContain("Bel direct");
  });
  it("maakt de kanaal- en terugbelinformatie lokaal vindbaar", () => {
    for (const query of ["WhatsApp ons", "Bel ons", "terugbellen"])
      expect(search(query).some(h => h.href === "/contact")).toBe(true);
  });
});
