import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Router } from "wouter";
import { describe, expect, it } from "vitest";
import Home from "../client/src/pages/Home";
import { pages, primaryCare, woonlocaties } from "../client/src/content/site";
import { guidanceOptions } from "../client/src/content/guidance";
import {
  homeOffer,
  homePrinciples,
  homeLocationPhotos,
} from "../client/src/content/homepage";
import { contactChannels } from "../client/src/content/contact-channels";
import {
  firstContactNote,
  safeContactNote,
} from "../client/src/content/contact";

function markup(path = "/") {
  return renderToStaticMarkup(
    createElement(Router, { ssrPath: path, children: createElement(Home) })
  );
}
function main(html: string) {
  return html.match(/<main[\s\S]*?<\/main>/)![0];
}
const text = (html: string) => html.replace(/<[^>]+>/g, "");
const escapeHtml = (value: string) => value.replace(/&/g, "&amp;");
function section(html: string, className: string) {
  const result = html.match(
    new RegExp(
      `<section[^>]*class="${className}(?: [^"]*)?"[^>]*>[\\s\\S]*?<\\/section>`
    )
  );
  expect(result, `missing homepage section ${className}`).not.toBeNull();
  return result![0];
}

describe("compact homepage", () => {
  it("uses the approved headline and introduction with one accessible H1 and the retained age range", () => {
    const html = markup();
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)![1];
    expect(text(heading)).toBe(
      "Kleinschalig wonen en begeleiding voor jongeren"
    );
    expect(pages["/"].heading).toBe(
      "Kleinschalig wonen en begeleiding voor jongeren"
    );
    expect(heading).toContain(
      '<span class="headline-initial">K</span>leinschalig'
    );
    expect(heading).not.toContain("<br");
    expect(pages["/"].intro).toBe(
      "Bij Zorgkompas Groep bieden we jongeren een veilige woonomgeving en persoonlijke begeleiding. Met aandacht voor vertrouwen, ontwikkeling en zelfstandigheid kijken we samen naar wat iemand nodig heeft."
    );
    expect(main(html)).toContain("12 tot 23 jaar");
    expect(html).toContain(pages["/"].intro);
    expect(main(html)).toContain(
      'id="main-content" class="home-page home-renewal" tabindex="-1"'
    );
  });

  it("places the clickable Jongeren, Ouders and Verwijzers section directly below the hero and before the care offer", () => {
    const html = main(markup());
    expect(html.match(/id="voor-wie"/g)).toHaveLength(1);
    expect(html.match(/class="zk-help-guide home-audiences"/g)).toHaveLength(1);
    expect(html).toContain("Voor wie zoekt u informatie?");
    expect(html).toContain(
      "Kies wat bij uw situatie past en ga direct naar de juiste uitleg."
    );
    expect(html).not.toMatch(/audience-band|people-section|person-card/);
    expect(html.indexOf('class="hero"')).toBeLessThan(
      html.indexOf('id="voor-wie"')
    );
    expect(html.indexOf('id="voor-wie"')).toBeLessThan(
      html.indexOf('id="begeleiding"')
    );
    const audienceSection = section(html, "zk-help-guide");
    const labels = [
      ...audienceSection.matchAll(
        /<span class="home-audience-label">([^<]+)<\/span>/g
      ),
    ].map(match => match[1]);
    expect(labels).toEqual([
      "Jongeren",
      "Ouders &amp; naasten",
      "Verwijzers &amp; gemeenten",
    ]);
    const subtitles = [
      ...audienceSection.matchAll(
        /<span class="home-audience-subtitle">([^<]+)<\/span>/g
      ),
    ].map(match => match[1]);
    expect(subtitles).toEqual([
      "12 tot 23 jaar: wonen &amp; begeleiding",
      "ouders, verzorgers, pleegouders &amp; voogden",
      "consulenten, GI&#x27;s &amp; professionals",
    ]);
    for (const path of ["/voor-jongeren", "/voor-ouders", "/voor-verwijzers"]) {
      expect(audienceSection).toContain(`href="${path}"`);
    }
  });

  it("uses the three-card care offer section after the audience section while keeping guidance comparison on zorg-en-begeleiding", () => {
    const cards = section(main(markup()), "home-offer");
    expect(cards).toContain("De steun die past.");
    expect(cards).toContain("Op de plek die past.");
    expect(homeOffer.map(item => item.title)).toEqual([
      "24-uursbegeleiding",
      "Ambulante begeleiding",
      "Eigen studio’s",
    ]);
    expect(homeOffer.map(item => item.href)).toEqual([
      "/24-uursbegeleiding",
      "/ambulante-begeleiding",
      "/wonen-en-studios",
    ]);
    expect(cards.match(/<article class="care-card /g)).toHaveLength(3);
    for (const item of homeOffer) {
      const card = cards.match(
        new RegExp(
          `<article class="care-card care-${item.id} home-offer-card home-offer-${item.id}">([\\s\\S]*?)<\\/article>`
        )
      )![1];
      expect(card).toContain(`<h3>${item.title}</h3>`);
      expect(card).toContain(escapeHtml(item.text));
      expect(card).toContain(`href="${item.href}"`);
      expect(card).toContain(item.link);
    }
    const overview = main(markup("/zorg-en-begeleiding"));
    expect(overview).not.toContain("care-grid-compact");
    expect(overview).not.toContain('class="care-card');
    expect(overview).toContain('href="/locaties"');
    expect(overview).not.toContain("care-studio");
    expect(overview).toContain("geen derde zorgvorm");
    const comparison = overview.match(
      /<section class="zk-guidance"[^>]*>([\s\S]*?)<\/section>/
    )![1];
    const options = [
      ...comparison.matchAll(
        /<article class="zk-guidance-option zk-guidance-([^"]+)">([\s\S]*?)<\/article>/g
      ),
    ];
    expect(options.map(option => option[1])).toEqual(["wonen", "ambulant"]);
    expect(guidanceOptions.map(option => option.href)).toEqual(
      primaryCare.map(item => item.href)
    );
    for (const [index, option] of guidanceOptions.entries()) {
      const rendered = options[index][2];
      expect(option.fields.map(field => field.label)).toEqual([
        "Voor wie",
        "Waar",
        "Begeleiding",
        "Wat je kunt oefenen",
        "Samen volgen",
      ]);
      expect(rendered).toContain(option.label);
      expect(rendered).toContain(`<h3>${option.title}</h3>`);
      expect(rendered).toContain(`href="${option.href}"`);
      expect(rendered).toContain(option.linkLabel);
      expect(rendered.match(/<dt>/g)).toHaveLength(5);
      expect(rendered.match(/<dd>/g)).toHaveLength(5);
      for (const field of option.fields) {
        expect(rendered).toContain(`<dt>${field.label}</dt>`);
        expect(rendered).toContain(`<dd>${escapeHtml(field.text)}</dd>`);
      }
    }
  });

  it("removes repeated home care, day and professional presentations without removing their detailed routes", () => {
    const html = main(markup());
    expect(html).not.toMatch(
      /professional-title|professional-section|home-care-detail|zk-guidance|zk-professionals|day-preview|home-day/
    );
    expect(main(markup("/voor-verwijzers"))).toContain(
      'id="professionals-aanbod"'
    );
    expect(main(markup("/een-dag-bij-zorgkompas"))).toContain(
      "Een dag bij Zorgkompas"
    );
    expect(html).toContain('href="/een-dag-bij-zorgkompas"');
    expect(html).not.toContain("Samenwerkenmet");
  });

  it("merges method content into exactly three visible principles and links the original detail pages", () => {
    const method = section(main(markup()), "home-method");
    expect(method).toContain('<h2 id="method-title">Zo begeleiden we</h2>');
    for (const phrase of [
      "vast aanspreekpunt",
      "persoonlijke doelen",
      "afspraken met betrokkenen",
      "dagelijks leven",
    ]) {
      expect(method).toContain(phrase);
    }
    expect(homePrinciples.map(item => item.title)).toEqual([
      "Vertrouwen en verbinding",
      "Gentle Teaching",
      "Groei en zelfstandigheid",
    ]);
    const principles = [...method.matchAll(/<li>([\s\S]*?)<\/li>/g)];
    expect(principles).toHaveLength(3);
    for (const [index, principle] of homePrinciples.entries()) {
      expect(principles[index][1]).toContain(`<h3>${principle.title}</h3>`);
      expect(principles[index][1]).toContain(`<p>${principle.text}</p>`);
    }
    expect(method).not.toMatch(/<details|<img|\shidden(?:=|[ >])/);
    expect(method).toContain('href="/werkwijze"');
    expect(method).toContain('href="/een-dag-bij-zorgkompas"');
  });

  it("retains the existing approved atmosphere photos honestly credited, never as real living rooms", () => {
    const html = main(markup());
    const hero = section(html, "hero");
    expect(hero).toContain("zorgkompas-home-samen-op-pad-1536_");
    expect(html).not.toContain("samen-in-eigen-keuken");
    expect(html).not.toContain("IvguvfVBUiNA2GAKcj2Lx5");
    expect(hero).toContain("/manus-storage/public/");
    expect(hero).toContain('alt="AI-gegenereerd sfeerbeeld:');
    expect(hero).toContain(
      'class="home-photo-credit">AI-gegenereerd sfeerbeeld'
    );
    expect(hero).toContain("wandelen samen buiten");
  });

  it("provides responsive WebP sources, correct proportions and suitable image loading", () => {
    const html = main(markup());
    const hero = section(html, "hero");
    expect(hero).toMatch(/srcSet="[^"]+\.webp 768w, [^"]+\.webp 1536w"/);
    expect(hero).toMatch(/sizes="\(max-width: \d+px\) 100vw, \d+vw"/);
    expect(hero.match(/<img /g)).toHaveLength(1);
    expect(hero).toContain('width="1536" height="1024"');
    expect(hero).toContain('fetchPriority="high"');
  });

  it("replaces detailed recruitment with one exact invitation and preserves all jobs and stages on werken-bij", () => {
    const html = main(markup());
    const jobs = section(html, "home-jobs");
    expect(jobs).toContain(
      '<h2 id="home-jobs-title">Werken bij Zorgkompas Groep?</h2>'
    );
    expect(jobs).toContain(
      "<p>Ontdek onze mogelijkheden en bekijk de actuele vacatures.</p>"
    );
    const links = [
      ...jobs.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
    ];
    expect(links).toHaveLength(1);
    expect(links[0][1]).toBe("/werken-bij");
    expect(text(links[0][2])).toBe("Bekijk vacatures");
    expect(html).not.toMatch(
      /vacancy-preview|Gedragswetenschapper|Jeugdzorgwerker C|Jeugdzorgwerker D|MBO- &amp; HBO-stages/
    );
    const details = main(markup("/werken-bij"));
    for (const title of [
      "Gedragswetenschapper",
      "Jeugdzorgwerker C",
      "Jeugdzorgwerker D",
      "SKJ",
      "MBO",
      "HBO",
    ])
      expect(details).toContain(title);
    expect(details).toContain('id="stages"');
  });

  it("keeps all five official logos above the footer with neutral SBB alternative text", () => {
    const html = markup();
    for (const id of ["hkz", "skj", "sbb", "jeugdstem", "klachtenportaal"]) {
      expect(html).toContain(`/official/quality/clean/${id}.webp`);
    }
    expect(html).toContain('alt="SBB"');
    expect(html.indexOf('class="quality-section"')).toBeLessThan(
      html.indexOf('<footer class="site-footer"')
    );
    expect(html).toContain("geen verklaring van certificering of aansluiting");
  });

  it("offers only the two requested hero actions before a single large image", () => {
    const html = main(markup());
    const hero = section(html, "hero");
    const links = [
      ...hero.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
    ];
    expect(links.map(link => [link[1], text(link[2])])).toEqual([
      ["/zorg-en-begeleiding", "Bekijk onze begeleiding"],
      ["/contact", "Neem contact op"],
    ]);
    expect(hero).not.toContain("hero-care-choices");
    expect(hero.indexOf('class="hero-actions"')).toBeLessThan(
      hero.indexOf('class="hero-visual"')
    );
    expect(hero.match(/<img /g)).toHaveLength(1);
  });

  it("presents two equal visual locations before method content, with exact current room facts and separate detail links", () => {
    const html = main(markup());
    const living = section(html, "home-places");
    expect(living).toContain("Twee locaties. Een eigen plek.");
    expect(living.match(/<article class="home-place /g)).toHaveLength(2);
    for (const location of woonlocaties) {
      const place = living.match(
        new RegExp(
          `<article class="home-place home-place-${location.id}">([\\s\\S]*?)<\\/article>`
        )
      )![1];
      expect(place.match(/<img /g)).toHaveLength(1);
      expect(place).toContain(location.name);
      expect(place).toContain(location.city);
      expect(place).toContain(location.summary);
      expect(place).toContain(`href="${location.href}"`);
      expect(html.split(location.summary)).toHaveLength(2);
      if (location.id === "de-linde")
        expect(text(place)).not.toMatch(
          /zelfstandig|sanitair|badkamer|toilet|douche|keuken/i
        );
    }
    expect(living).toContain(
      "6 kamers in Babberich: 3 kamers beneden en 3 studio’s boven."
    );
    expect(living).toContain(
      "3 kamers in Arnhem, waaronder 1 zelfstandige studio met een eigen badkamer en toilet."
    );
    expect(living).not.toMatch(
      /3 eigen kamers|eigen keuken|4 kamers|3 kamers plus/i
    );
    expect(html.indexOf('class="home-places ')).toBeLessThan(
      html.indexOf('class="home-method ')
    );
  });

  it("labels real archive and environmental photos as such, not as photos of the residences", () => {
    const living = section(main(markup()), "home-places");
    for (const photo of Object.values(homeLocationPhotos)) {
      expect(living).toContain(`src="${photo.src}"`);
      expect(living).toContain(`alt="${escapeHtml(photo.alt)}"`);
      expect(living).toContain(escapeHtml(photo.caption));
      expect(living).toContain(`href="${photo.sourceHref}"`);
      expect(living).toContain(`href="${photo.licenseHref}"`);
      expect(living).toContain(photo.author);
      expect(living).toContain(photo.license);
    }
    expect(text(living)).toMatch(/Geen foto van De Linde/);
    expect(text(living)).toContain(
      "Arnhemse binnenstad: Jansplaats. Omgevingsbeeld uit 2019."
    );
    expect(homeLocationPhotos["de-eik"].src).toContain("arnhem-jansplaats");
  });

  it("ends with one clear contact section with three real channels and the existing admission route", () => {
    const html = main(markup());
    const contact = section(html, "home-contact");
    expect(html.match(/class="home-contact"/g)).toHaveLength(1);
    expect(contact).toContain(
      '<h2 id="home-contact-title">Samen kijken naar wat passend is.</h2>'
    );
    expect(contact).toContain(
      "Heeft u een vraag, wilt u overleggen of wilt u een jongere aanmelden? We denken graag met u mee."
    );
    expect(contact.match(/data-contact-channel=/g)).toHaveLength(3);
    for (const channel of contactChannels) {
      expect(contact).toContain(
        `href="${channel.href}" data-contact-channel="${channel.id}"`
      );
      expect(contact).toContain(`<strong>${channel.label}</strong>`);
    }
    expect(contact).toContain('href="/aanmelden"');
    expect(contact).toContain(firstContactNote);
    expect(contact).toContain(safeContactNote);
    const phone = contactChannels.find(channel => channel.id === "phone")!;
    expect(contact).toContain(phone.detail);
    expect(phone.detail.replace(/^\+31\s*/, "0").replace(/\s/g, "")).toBe(
      "0614262385"
    );
    expect(contact).toContain("info@zorgkompasgroep.nl");
    expect(contact.match(/<a /g)).toHaveLength(4);
    expect(html).not.toContain('class="contact-banner home-contact"');
    expect(html).not.toContain('class="contact-start-steps"');
    expect(html.indexOf('class="home-jobs"')).toBeLessThan(
      html.indexOf('class="home-contact"')
    );
    expect(html.indexOf('class="home-contact"')).toBeLessThan(
      html.indexOf('class="partners-section"')
    );
  });

  it("keeps every internal homepage link and FAQ fragment reachable on existing pages", () => {
    const html = main(markup());
    const destinations = [
      ...html.matchAll(/<a\b[^>]*href="(\/(?!\/)[^"]*)"/g),
    ].map(link => link[1]);
    expect(destinations.length).toBeGreaterThan(8);
    for (const href of destinations) {
      const url = new URL(href, "https://www.zorgkompasgroep.nl");
      expect(pages[url.pathname], href).toBeDefined();
      if (url.hash)
        expect(main(markup(url.pathname)), href).toContain(
          `id="${url.hash.slice(1)}"`
        );
    }
  });

  it("keeps safe first contact beside the form and referrer actions without a public emergency guarantee", () => {
    for (const path of ["/contact", "/voor-verwijzers"]) {
      const html = markup(path);
      expect(html).toContain(safeContactNote);
      expect(html).toContain(firstContactNote);
      expect(html).toContain('href="/aanmelden"');
      expect(html).toContain('href="tel:+31614262385"');
      expect(html).toContain('href="https://wa.me/31614262385"');
      expect(html).not.toMatch(/24\/7|spoedtelefoon|08.30–17.30/);
    }
    for (const path of ["/", "/contact", "/voor-verwijzers"]) {
      const footer = markup(path).match(
        /<footer class="site-footer"[\s\S]*?<\/footer>/
      )![0];
      expect(footer).toContain(safeContactNote);
    }
    const contact = main(markup("/contact"));
    expect(contact).toContain('aria-describedby="contact-safety"');
    expect(contact).toContain('id="contact-safety"');
    expect(contact).toContain("U controleert en verstuurt het zelf.");
    expect(contact).toContain(
      "Druk daar nog op verzenden; de website verstuurt of registreert geen aanvraag."
    );
    expect(contact).not.toContain("Bericht verzonden");
    expect(contact).not.toContain('class="contact-start-steps"');
    for (const step of [
      "Neem contact op",
      "Samen verkennen",
      "Vervolg afspreken",
    ]) {
      expect(contact).not.toContain(`<strong>${step}</strong>`);
    }
    const methods = contact.match(
      /<section class="zk-contact-methods"[^>]*>([\s\S]*?)<\/section>/
    )![1];
    const cards = [
      ...methods.matchAll(/<article\b[^>]*>([\s\S]*?)<\/article>/g),
    ];
    expect(cards).toHaveLength(3);
    for (const [index, [label, href, description]] of [
      ["Bel ons", "tel:+31614262385", "Direct telefonisch contact."],
      [
        "WhatsApp ons",
        "https://wa.me/31614262385",
        "Een bericht sturen voor een eerste vraag.",
      ],
      ["Mail ons", "mailto:info@zorgkompasgroep.nl", "Stuur ons een e-mail."],
    ].entries()) {
      const card = cards[index][1];
      expect(card).toContain(`<h2>${label}</h2>`);
      expect(card).toContain(description);
      const links = [
        ...card.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g),
      ];
      expect(links).toHaveLength(1);
      expect(links[0][1]).toBe(href);
      expect(text(links[0][2])).toBe(label);
    }
  });
});
