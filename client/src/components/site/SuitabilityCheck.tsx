import React, { useMemo, useState } from "react";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, CircleX, ClipboardCheck, RotateCcw, Printer } from "lucide-react";
import { Link } from "wouter";

type AnswerValue = string;
export type SuitabilityAnswers = Record<string, AnswerValue>;

type Option = { value: string; label: string };
type Question = {
  id: string;
  title: string;
  help: string;
  options: readonly Option[];
};

export type SuitabilityResult = "green" | "orange" | "red";

export const suitabilityQuestions: readonly Question[] = [
  {
    id: "age",
    title: "Valt de jongere binnen de belangrijkste doelgroep van 12 tot en met 23 jaar?",
    help: "Het beleid richt zich voornamelijk op jongeren van 12 tot en met 23 jaar.",
    options: [
      { value: "within", label: "Ja, 12 tot en met 23 jaar" },
      { value: "under", label: "Nee, jonger dan 12 jaar" },
      { value: "over", label: "Ouder dan 23 jaar" },
      { value: "unknown", label: "Leeftijd is nog niet bekend" },
    ],
  },
  {
    id: "indication",
    title: "Past de hulpvraag bij de doelgroep van Zorgkompas en is er een geldige Jeugdwet-indicatie?",
    help: "De doelgroep omvat verstandelijke, psychische en/of sociale problematiek, waaronder psychiatrische, gedrags- en psychosociale problemen. Een geldige indicatie is een voorwaarde voor plaatsing.",
    options: [
      { value: "yes", label: "Ja" },
      { value: "no", label: "Nee" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "reindication",
    title: "Ligt de datum van herindicatie niet binnen zes maanden na de geplande plaatsing?",
    help: "Dit is een aanvullende voorwaarde uit het officiële beleid.",
    options: [
      { value: "yes", label: "Ja" },
      { value: "no", label: "Nee" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "day-activity",
    title: "Is passende dagbesteding aanwezig of realiseerbaar?",
    help: "Passende dagbesteding, in welke vorm ook, is noodzakelijk.",
    options: [
      { value: "yes", label: "Ja" },
      { value: "no", label: "Nee" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "motivation",
    title: "Is er motivatie voor begeleiding en hulpverlening?",
    help: "Bij verminderde motivatie kan een dwingend kader, zoals jeugdreclassering, aanleiding zijn voor overleg.",
    options: [
      { value: "yes", label: "Ja, voldoende motivatie" },
      { value: "coercive", label: "Verminderde motivatie, maar wel een dwingend kader" },
      { value: "no", label: "Nee, zonder dwingend kader" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "treatment",
    title: "Is een eventueel behandeltraject doorlopen of achten behandelaren beschermd wonen met ambulante behandeling haalbaar?",
    help: "Zorgkompas biedt begeleiding en geen behandeling. Afstemming met behandelaren is belangrijk.",
    options: [
      { value: "yes", label: "Ja" },
      { value: "no", label: "Nee" },
      { value: "unknown", label: "Onbekend of nog niet besproken" },
    ],
  },
  {
    id: "acute-psychiatry",
    title: "Is er sprake van acute psychiatrische ontregeling of een noodzaak tot klinische GGZ-behandeling?",
    help: "Bij acute ontregeling is passende crisis- of klinische hulp nodig.",
    options: [
      { value: "no", label: "Nee" },
      { value: "yes", label: "Ja" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "safety",
    title: "Kan de veiligheid van de jongere, medebewoners en begeleiding worden gewaarborgd?",
    help: "Denk aan ernstige agressie, seksueel grensoverschrijdend gedrag, structureel crimineel gedrag of een onveilig netwerk.",
    options: [
      { value: "yes", label: "Ja" },
      { value: "no", label: "Nee" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "addiction",
    title: "Is er geen ernstige verslavingsproblematiek waarbij middelengebruik leidend is in het dagelijks functioneren?",
    help: "Dit criterium gaat over ernstige problematiek waarbij middelengebruik leidend is.",
    options: [
      { value: "yes", label: "Ja, dat is niet het geval" },
      { value: "no", label: "Nee, middelengebruik is leidend" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "nursing",
    title: "Is intensieve persoonlijke verzorging of verpleegkundige zorg niet noodzakelijk?",
    help: "Zorgkompas kan geen intensieve verpleegkundige handelingen of persoonlijke verzorging bieden.",
    options: [
      { value: "yes", label: "Ja, die zorg is niet noodzakelijk" },
      { value: "no", label: "Nee, die zorg is wel noodzakelijk" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "intensity",
    title: "Past de benodigde zorgvorm en begeleidingsintensiteit bij de mogelijkheden van Zorgkompas?",
    help: "Ambulante begeleiding is bedoeld wanneer ondersteuning in de eigen omgeving passend is; beschermd wonen is aan de orde wanneer ambulante hulp niet afdoende is. 24-uurszorg of zeer intensieve individuele begeleiding boven de reguliere mogelijkheden past niet.",
    options: [
      { value: "ambulant", label: "Ambulante begeleiding lijkt passend" },
      { value: "protected", label: "Beschermd wonen lijkt nodig en past binnen de reguliere mogelijkheden" },
      { value: "no", label: "Nee, zeer intensieve individuele begeleiding of 24-uurszorg is nodig" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "crisis",
    title: "Is er geen actief suïcidaal gedrag of ernstige automutilatie waarvoor crisisinterventie of intensieve monitoring nodig is?",
    help: "Bij een acute crisis is directe passende hulp nodig.",
    options: [
      { value: "yes", label: "Ja, dat is niet het geval" },
      { value: "no", label: "Nee, dit speelt wel" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
  {
    id: "debt-support",
    title: "Is er bij problematische schulden bereidheid om budgetbeheer, bewindvoering of schuldhulpverlening te accepteren?",
    help: "Dit criterium is alleen relevant wanneer er problematische schulden zijn.",
    options: [
      { value: "yes", label: "Ja of niet van toepassing" },
      { value: "no", label: "Nee, hulp wordt niet geaccepteerd" },
      { value: "unknown", label: "Onbekend" },
    ],
  },
];

export function evaluateSuitability(answers: SuitabilityAnswers): SuitabilityResult {
  if (
    answers.age === "under" ||
    answers.motivation === "no" ||
    answers["acute-psychiatry"] === "yes" ||
    answers.safety === "no" ||
    answers.addiction === "no" ||
    answers.nursing === "no" ||
    answers.intensity === "no" ||
    answers.crisis === "no" ||
    answers["debt-support"] === "no"
  ) {
    return "red";
  }

  if (
    answers.age === "over" ||
    answers.age === "unknown" ||
    answers.indication !== "yes" ||
    answers.reindication !== "yes" ||
    answers["day-activity"] !== "yes" ||
    answers.motivation === "unknown" ||
    answers.treatment !== "yes" ||
    answers["acute-psychiatry"] === "unknown" ||
    answers.safety === "unknown" ||
    answers.addiction === "unknown" ||
    answers.nursing === "unknown" ||
    answers.intensity === "unknown" ||
    answers.crisis === "unknown" ||
    answers["debt-support"] === "unknown"
  ) {
    return "orange";
  }

  return "green";
}

export const resultContent: Record<SuitabilityResult, { label: string; title: string; text: string; nextStep: string }> = {
  green: {
    label: "UITKOMST VAN DE PASSENDHEIDSCHECK",
    title: "Mogelijk passend",
    text: "De antwoorden geven aanleiding om de hulpvraag met Zorgkompas te bespreken.",
    nextStep: "Bespreek de hulpvraag en deze eerste indicatie met Zorgkompas.",
  },
  orange: {
    label: "UITKOMST VAN DE PASSENDHEIDSCHECK",
    title: "Eerst overleg nodig",
    text: "Er ontbreken gegevens of er zijn omstandigheden die eerst met Zorgkompas en eventueel betrokken behandelaren, gemeente of verwijzer besproken moeten worden.",
    nextStep: "Bespreek de ontbrekende informatie en de omstandigheden voordat u vervolgstappen zet.",
  },
  red: {
    label: "UITKOMST VAN DE PASSENDHEIDSCHECK",
    title: "Waarschijnlijk niet passend",
    text: "De uitkomst sluit aan bij situaties die in het huidige in- en exclusiebeleid als mogelijk niet passend zijn beschreven. Dit is geen automatische afwijzing; de definitieve beoordeling blijft bij Zorgkompas.",
    nextStep: "Bespreek de uitkomst met de verwijzer en betrokken behandelaren; bij acute onveiligheid of crisis is passende directe hulp nodig.",
  },
};

export function SuitabilityCheck() {
  const [answers, setAnswers] = useState<SuitabilityAnswers>({});
  const [step, setStep] = useState(0);
  const [complete, setComplete] = useState(false);
  const question = suitabilityQuestions[step];
  const result = useMemo(
    () => (complete ? evaluateSuitability(answers) : null),
    [answers, complete]
  );

  const selectAnswer = (value: string) => {
    setAnswers(current => ({ ...current, [question.id]: value }));
  };

  const next = () => {
    if (!answers[question.id]) return;
    if (step === suitabilityQuestions.length - 1) setComplete(true);
    else setStep(current => current + 1);
  };

  const restart = () => {
    setAnswers({});
    setStep(0);
    setComplete(false);
  };

  if (complete && result) {
    const content = resultContent[result];
    const ResultIcon = result === "green" ? Check : result === "orange" ? AlertTriangle : CircleX;
    return (
      <section id="suitability-check" className={`zk-suitability-check is-${result}`} aria-labelledby="suitability-check-heading">
        <div className="zk-suitability-result" role="status" aria-live="polite">
          <div className="zk-suitability-result-hero">
            <span className="zk-suitability-result-icon" aria-hidden="true"><ResultIcon size={32} strokeWidth={2.5} /></span>
            <div>
              <span className="zk-suitability-result-label">{content.label}</span>
              <h2 id="suitability-check-heading">{content.title}</h2>
              <p>{content.text}</p>
            </div>
          </div>
          <div className="zk-suitability-result-info">
            <strong>Dit is een eerste indicatie en geen formeel toelatingsbesluit.</strong>
            <span>De definitieve beoordeling blijft bij Zorgkompas en de uitkomst garandeert geen plaatsing.</span>
          </div>
          <p className="zk-suitability-result-next-step"><strong>Vervolgstap.</strong> {content.nextStep}</p>
          <p className="zk-pq-note">Voer geen namen, diagnoses, BSN’s of andere persoonsgegevens in.</p>
          <div className="zk-suitability-actions">
            <Link href="/contact#contact-vraag" className="button button-teal">
              Bespreek de uitkomst <ArrowRight size={17} aria-hidden="true" />
            </Link>
            <button type="button" className="button button-dark" onClick={() => window.print()}>
              <Printer size={17} aria-hidden="true" /> Afdrukken / opslaan als PDF
            </button>
            <button type="button" className="zk-suitability-reset" onClick={restart}>
              <RotateCcw size={16} aria-hidden="true" /> Opnieuw beginnen
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="suitability-check" className="zk-suitability-check" aria-labelledby="suitability-check-heading">
      <div className="zk-suitability-header">
        <div className="zk-suitability-intro">
          <span className="zk-suitability-intro-icon" aria-hidden="true">
            <ClipboardCheck size={30} strokeWidth={2} />
          </span>
          <div className="zk-suitability-intro-copy">
            <span className="zk-suitability-intro-label">INTERACTIEVE EERSTE INDICATIE</span>
            <span className="zk-suitability-intro-audience">Voor gemeenten en verwijzers</span>
            <p>Ontdek in 13 korte vragen of de ondersteuningsvraag mogelijk aansluit bij ons zorgaanbod.</p>
          </div>
        </div>
        <h2 id="suitability-check-heading">Is Zorgkompas passend voor deze jongere?</h2>
        <p>Beantwoord de vragen op hoofdlijnen. Deel geen persoonsgegevens. De antwoorden blijven alleen tijdens deze browsersessie in deze pagina en worden niet opgeslagen of verstuurd.</p>
      </div>
      <div className="zk-suitability-progress" aria-label={`Vraag ${step + 1} van ${suitabilityQuestions.length}`}>
        <span>Vraag {step + 1} van {suitabilityQuestions.length}</span>
        <div className="zk-suitability-progress-track" aria-hidden="true"><span style={{ width: `${((step + 1) / suitabilityQuestions.length) * 100}%` }} /></div>
      </div>
      <fieldset className="zk-suitability-question">
        <legend>{question.title}</legend>
        <p>{question.help}</p>
        <div className="zk-suitability-options">
          {question.options.map(option => (
            <label className={`zk-suitability-option${answers[question.id] === option.value ? " is-selected" : ""}`} key={option.value}>
              <input
                type="radio"
                name={question.id}
                value={option.value}
                checked={answers[question.id] === option.value}
                onChange={() => selectAnswer(option.value)}
              />
              <span><Check size={16} aria-hidden="true" />{option.label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="zk-suitability-navigation">
        <button type="button" className="zk-suitability-back" onClick={() => setStep(current => Math.max(0, current - 1))} disabled={step === 0}>
          <ArrowLeft size={17} aria-hidden="true" /> Vorige
        </button>
        <button type="button" className="button button-teal" onClick={next} disabled={!answers[question.id]}>
          {step === suitabilityQuestions.length - 1 ? "Bekijk uitkomst" : "Volgende vraag"} <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
