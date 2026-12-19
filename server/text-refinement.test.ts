import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import {
  contactPrompts,
  firstContactNote,
  safeContactNote,
} from "../client/src/content/contact";
import {
  care,
  pages,
  publicPaths,
  woonlocaties,
} from "../client/src/content/site";
import { professionalsContent } from "../client/src/content/professional-quality";

function markup(path: string) {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
}

function main(path: string) {
  return markup(path).match(/<main[\s\S]*?<\/main>/)![0];
}

describe("concise, provider-specific care copy", () => {
  it("removes redundant editorial disclaimers and generic contact paragraphs", () => {
    for (const path of publicPaths) {
      const html = main(path);
      for (const removed of [
        "Klaar om samen de juiste richting te bepalen?",
        "Een vraag is genoeg om te beginnen.",
        "Staat je vraag er niet bij?",
        "We vermelden geen onbevestigde contractgemeenten",
        "We publiceren geen ongeverifieerde keurmerken",
        "We publiceren geen beschikbaarheid of capaciteit",
        "Deze website doet geen algemene toezegging",
        "Onze officiële website beschrijft",
        "Maak onderscheid tussen een vraag stellen en een formele aanmelding",
      ]) {
        expect(html).not.toContain(removed);
      }
    }
  });

  it("gives each contact banner a short page-specific task without an extra generic paragraph", () => {
    for (const [path, prompt] of Object.entries(contactPrompts)) {
      if (path === "/aanmelden") {
        const html = main(path);
        expect(html).toContain("Neem contact op over een aanmelding");
        expect(html).toContain('href="/contact"');
        expect(html).not.toContain('class="contact-banner"');
        continue;
      }
      if (path === "/voor-jongeren" || path === "/voor-ouders") {
        const html = main(path);
        expect(html).toContain('class="zk-audience-contact"');
        expect(html).toContain(
          path === "/voor-ouders" ? "Stel uw vraag" : "Stel je vraag"
        );
        expect(html).toContain('href="/contact#contact-vraag"');
        expect(html).not.toContain('class="contact-banner"');
        continue;
      }
      const banner = main(path).match(
        /<section class="contact-banner">([\s\S]*?)<\/section>/
      )![1];
      expect(banner).toContain(prompt.heading);
      expect(banner).toContain(prompt.label);
      expect(banner).toContain('href="/contact"');
      expect(banner).not.toContain("<p>");
    }
  });

  it("uses formal question links and source notes on parent and professional pages", () => {
    const audience = main("/voor-ouders");
    expect(audience).toContain('class="zk-audience-contact"');
    expect(audience).toContain("Stel uw vraag");
    expect(audience).not.toContain('class="faq-intro"');

    const professional = main("/voor-verwijzers");
    expect(professional).not.toContain('class="faq-intro"');
    expect(professional).toContain("Vragen van gemeenten en verwijzers");

    const admission = main("/aanmelden");
    const intro = admission.match(/<div class="faq-intro">([\s\S]*?)<\/div>/)![1];
    expect(intro).toContain("Stel uw vraag");
    expect(intro).not.toContain("Stel je vraag");
    for (const html of [professional, admission]) {
      const source = html.match(/<p class="source-note">([\s\S]*?)<\/p>/)![1];
      expect(source).toContain(
        "Bespreek uw zorgroute met uw gemeente of verwijzer."
      );
      expect(source).not.toContain("voor jou");
    }
  });

  it("describes the De Eik studio as a living space without implying facilities or its care arrangement", () => {
    expect(care.map(item => item.id)).toEqual(["wonen", "ambulant"]);
    const studio = woonlocaties.find(item => item.id === "de-eik")!;
    expect(studio.roomCount).toBe(3);
    expect(studio.studioCount).toBe(1);
    expect(studio.description).toContain("3 kamers in totaal");
    expect(studio.summary).toContain(
      "waaronder 1 zelfstandige studio met een eigen badkamer en toilet"
    );
    expect(studio.features[1].text).toContain("één van de 3 kamers in De Eik");
    expect(
      JSON.stringify(studio).replace(/(?:een )?eigen badkamer en toilet/gi, "")
    ).not.toMatch(
      /24-uursbegeleiding|slaapdienst|nachtdienst|badkamer|douche|keuken/i
    );
    const page = JSON.stringify(pages["/wonen-en-studios"]);
    for (const fact of [
      "De Linde",
      "Babberich",
      "6 kamers",
      "begane grond",
      "eerste verdieping",
      "3 studio’s op de eerste verdieping",
      "De Eik",
      "Arnhem",
      "3 kamers in totaal",
      "Eén daarvan is een zelfstandige studio met een eigen badkamer en toilet",
    ]) {
      expect(page).toContain(fact);
    }
    const support = pages["/wonen-en-studios"].faq!.find(
      item =>
        item.question === "Heb ik in een studio altijd 24 uur begeleiding?"
    )!;
    expect(support.answer).toContain(
      "De naam van de woonruimte bepaalt niet welke ondersteuning je krijgt"
    );
    expect(support.answer).toContain(
      "Bespreek vooraf welke begeleiding, bereikbaarheid en afspraken"
    );
    expect(support.answer).toContain("24-uursbegeleiding");
    expect(support.answer).toContain("slaapdienst");
    expect(support.answer).toContain(
      "de concrete afspraken maak je voor jouw woonplek"
    );
    expect(main("/wonen-en-studios")).toContain(support.answer);
    expect(pages["/wonen-en-studios"].paragraphs!.join(" ")).toContain(
      "niet automatisch de begeleiding die je krijgt"
    );
    expect(pages["/wonen-en-studios"].topics![1].text).toContain(
      "de studio komt dus niet boven op het aantal kamers"
    );
    expect(page.replace(/(?:een )?eigen badkamer en toilet/gi, "")).not.toMatch(
      /3 (?:eigen |zelfstandige )studio[’']?s|badkamer|douche|keuken|begeleiding op afroep|wakende nachtdienst/
    );
  });

  it("does not present studios as a separate care type in related links", () => {
    for (const path of [
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
      "/wonen-en-studios",
    ]) {
      const related = main(path).match(
        /<div class="related-care">([\s\S]*?)<\/div>/
      )![1];
      expect(related).toContain("Meer over onze begeleiding");
      expect(related).not.toContain("Andere vormen van begeleiding");
      const expectedLinks = [
        "/24-uursbegeleiding",
        "/ambulante-begeleiding",
        "/wonen-en-studios",
      ].filter(href => href !== path);
      expect(
        Array.from(related.matchAll(/<a href="([^"]+)"/g), match => match[1])
      ).toEqual(expectedLinks);
      if (path !== "/wonen-en-studios") {
        expect(related).toContain("Een kamer of studio: onze woonplekken");
        expect(related).toContain('href="/wonen-en-studios"');
      }
    }
  });

  it("keeps referrer cards and the complaints introduction consistent in address", () => {
    const referrer = main("/voor-verwijzers");
    expect(professionalsContent.offer.items).toHaveLength(3);
    for (const item of professionalsContent.offer.items) {
      expect(referrer).toContain(item.title);
      expect(referrer).toContain(item.text);
      expect(referrer).toContain(`href="${item.href}"`);
    }
    expect(referrer).toContain("structuur, praktische vaardigheden");
    expect(referrer).toContain("in de eigen omgeving");
    expect(referrer).toContain("Arnhem, Zevenaar en omgeving");
    expect(referrer).not.toContain("jouw dagelijks leven");
    expect(referrer).not.toContain("In je eigen omgeving");
    expect(main("/zorg-en-begeleiding")).toContain(
      "Twee vormen, één vertrekpunt: jouw hulpvraag"
    );
    expect(pages["/klachten"].intro).toContain(
      "U kunt met ons bespreken wat niet goed voelt"
    );
    expect(pages["/klachten"].intro).toContain("hoeft dat niet eerst te doen");
    expect(pages["/klachten"].intro).not.toMatch(/\b(jij|jouw|je klacht)\b/);
    expect(main("/klachten")).toContain(pages["/klachten"].intro);
  });

  it("keeps visits and weekends concise without inventing shared rules", () => {
    for (const question of [
      "Kan ik familie of vrienden ontvangen?",
      "Kan ik in het weekend naar huis?",
    ]) {
      const answer = pages["/24-uursbegeleiding"].faq!.find(
        item => item.question === question
      )!.answer;
      expect(answer.length).toBeLessThan(180);
      expect(answer).toContain("in overleg");
      expect(answer).toContain("jouw situatie");
      expect(answer).toContain("eigen zorgplan");
      expect(answer).not.toContain("Iedere jongere heeft een eigen zorgplan.");
    }
  });

  it("separates contact from enrolment and explains the mail draft only once", () => {
    expect(pages["/contact"].heading).not.toBe(pages["/aanmelden"].heading);
    const html = main("/contact");
    expect((html.match(/eigen mailprogramma/g) || []).length).toBe(1);
    const headings = [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    expect(headings).toHaveLength(1);
    expect(headings[0][1].replace(/<[^>]+>/g, "")).toBe(
      "Neem contact op"
    );
    expect(pages["/contact"].intro).toBe(
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee. U kunt ons bellen, WhatsAppen of mailen."
    );
    expect(html).toContain(pages["/contact"].intro);
    expect(pages["/contact"].intro).not.toMatch(
      /mailconcept|formele aanmelding|toezegging/i
    );
    expect(html.match(/href="\/aanmelden"/g)).toHaveLength(1);
    expect(html).toContain("Een jongere aanmelden? Bekijk onze aanmeldroute.");
    const form = html.match(/<form\b[^>]*>([\s\S]*?)<\/form>/)![1];
    expect(form).toContain("E-mail voorbereiden");
    expect(form).toContain("U controleert de tekst en verstuurt de e-mail zelf.");
    const draftNote = "De website verstuurt of registreert geen aanvraag.";
    expect(form).toContain(draftNote);
    expect(html.split(draftNote)).toHaveLength(2);
    expect(form).toContain(safeContactNote);
    const safety = html.match(
      /<section aria-labelledby="contact-emergency-title">([\s\S]*?)<\/section>/
    )![1];
    expect(safety).toContain(firstContactNote);
    expect(safety).toContain('href="tel:112"');
    expect(
      [
        ...form.matchAll(/<(?:input|select|textarea)\b[^>]*name="([^"]+)"/g),
      ].map(field => field[1])
    ).toEqual(["role", "name", "email", "subject", "message"]);
    const labels = [...form.matchAll(/<label\b[^>]*>([^<]*)/g)].map(
      label => label[1]
    );
    expect(labels).toEqual([
      "Ik ben",
      "Naam",
      "E-mailadres",
      "Onderwerp",
      "Korte algemene vraag",
    ]);
    const roles = form.match(/<select\b[^>]*>([\s\S]*?)<\/select>/)![1];
    expect(
      [...roles.matchAll(/<option>([^<]+)<\/option>/g)].map(role => role[1])
    ).toEqual(["Ouder/verzorger", "Jongere", "Verwijzer", "Anders"]);
    expect(html).not.toMatch(
      /bericht succesvol verzonden|aanmelding bevestigd/i
    );
    expect(html).not.toContain(
      "Er wordt niet automatisch een bericht verzonden."
    );
  });

  it("preserves independent youth rights and conditional 18-plus information", () => {
    for (const [path, limitation] of [
      ["/voor-jongeren", "gaat niet vanzelf"],
      ["/aanmelden", "geen recht op jeugdhulp tot 23"],
    ]) {
      const item = pages[path].faq!.find(item => item.question.includes("18"))!;
      expect(item.answer).toContain("stopt meestal bij 18 jaar");
      expect(item.answer).toContain("onder voorwaarden");
      expect(item.answer).toContain("maximaal 23 jaar");
      expect(item.answer).toContain(limitation);
      expect(main(path)).toContain(item.answer);
      expect(main(path)).toContain('href="/18-jaar-en-dan"');
      expect(
        pages[path].sources!.some(
          source =>
            source.href ===
            "https://www.regelhulp.nl/onderwerpen/zorg-organiseren/van-jeugd-naar-18/vanuit-de-jeugdwet"
        )
      ).toBe(true);
    }
    expect(main("/voor-ouders")).toContain("Bijna 18 of al volwassen");
    expect(main("/voor-ouders")).toContain('href="/18-jaar-en-dan"');
    const transition = main("/18-jaar-en-dan");
    expect(transition).toContain(
      "alleen onder voorwaarden mogelijk tot maximaal 23 jaar"
    );
    expect(transition).toContain("niet automatisch; de gemeente beslist");
    expect(transition).toContain(
      "geeft geen recht op een plek, zorg of vergoeding"
    );
    expect(markup("/klachten")).toContain("JeugdStem");
    expect(markup("/klachten")).toContain("Klachtenportaal Zorg");
  });

  it("does not import competitors' care offers or clinical criteria", () => {
    expect(publicPaths).toHaveLength(33);
    const actual = JSON.stringify(Object.values(pages));
    expect(actual).not.toMatch(
      /Pluryn|Pactum|Next Level|buitenhuizen|JeugdzorgPlus|Jeugdzorg Plus|zak- en kleedgeld/
    );
  });
});
