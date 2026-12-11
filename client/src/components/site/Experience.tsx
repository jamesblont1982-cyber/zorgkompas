import React from "react";
import {
  ArrowRight,
  Moon,
  MessageCircle,
  MessageSquare,
  BookOpen,
  Compass,
  HandHeart,
  Network,
  BadgeCheck,
} from "lucide-react";
import { Link } from "wouter";
import {
  dayContent,
  dayMoments,
  teamContent,
  teamCooperation,
  teamExpertiseQuestions,
  teamIntroductions,
  type ExperienceLink,
  type TeamIntroduction,
} from "../../content/experience";
import {
  teamRoles,
  teamRolesContent,
  teamRegistrations,
} from "../../content/team";
import "./Experience.css";
import { MobileDisclosure } from "./MobileDisclosure";

function ExperienceAction({ link }: { link: ExperienceLink }) {
  return (
    <Link href={link.href} className="zk-experience-link">
      <span>{link.label}</span>
      <ArrowRight size={17} aria-hidden="true" />
    </Link>
  );
}

function RelatedExperience({
  id,
  title,
  links,
}: {
  id: string;
  title: string;
  links: readonly ExperienceLink[];
}) {
  return (
    <section className="zk-experience-related" aria-labelledby={id}>
      <h2 id={id}>{title}</h2>
      <nav aria-labelledby={id}>
        {links.map(link => (
          <ExperienceAction key={link.href} link={link} />
        ))}
      </nav>
    </section>
  );
}

/** Bodycomponent: de bestaande Subpage-shell verzorgt H1, metadata en main. */
export function DayContent() {
  return (
    <div className="zk-experience zk-experience-day">
      <section
        className="zk-experience-opening"
        aria-labelledby="day-opening-title"
      >
        <div className="zk-experience-opening-copy">
          <span className="zk-experience-eyebrow">
            {dayContent.opening.eyebrow}
          </span>
          <h2 id="day-opening-title">{dayContent.opening.title}</h2>
          {dayContent.opening.paragraphs.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
        <aside
          className="zk-experience-note"
          aria-labelledby="day-personal-title"
        >
          <h3 id="day-personal-title">{dayContent.opening.noteTitle}</h3>
          <p>{dayContent.opening.note}</p>
          <ExperienceAction link={dayContent.opening.link} />
        </aside>
      </section>

      <section className="zk-day-moments" aria-labelledby="day-moments-title">
        <div className="zk-experience-section-heading">
          <h2 id="day-moments-title">{dayContent.momentsTitle}</h2>
          <p>{dayContent.momentsIntro}</p>
        </div>
        <ol className="zk-day-moment-list">
          {dayMoments.map((moment, index) => (
            <li key={moment.id} id={moment.id} className="zk-day-moment">
              <div className="zk-day-moment-heading">
                <span className="zk-day-moment-marker" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div>
                  <span className="zk-experience-eyebrow">{moment.period}</span>
                  <h3>{moment.title}</h3>
                </div>
              </div>
              <dl className="zk-day-moment-details">
                <div className="zk-day-situation">
                  <dt>{dayContent.labels.situation}</dt>
                  <dd>{moment.situation}</dd>
                </div>
                <div>
                  <dt>{dayContent.labels.practice}</dt>
                  <dd>{moment.practice}</dd>
                </div>
                <div className="zk-day-own-choice">
                  <dt>{dayContent.labels.ownChoice}</dt>
                  <dd>{moment.ownChoice}</dd>
                </div>
              </dl>
            </li>
          ))}
        </ol>
      </section>

      <section className="zk-day-night" aria-labelledby="day-night-title">
        <div className="zk-day-night-heading">
          <Moon size={27} strokeWidth={1.5} aria-hidden="true" />
          <div>
            <span className="zk-experience-eyebrow">
              {dayContent.night.eyebrow}
            </span>
            <h2 id="day-night-title">{dayContent.night.title}</h2>
          </div>
        </div>
        <div>
          {dayContent.night.paragraphs.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ExperienceAction link={dayContent.night.link} />
        </div>
      </section>

      <section
        className="zk-experience-agreements"
        aria-labelledby="day-goals-title"
      >
        <div>
          <h2 id="day-goals-title">{dayContent.agreements.title}</h2>
          {dayContent.agreements.paragraphs.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ExperienceAction link={dayContent.agreements.link} />
        </div>
        <aside
          className="zk-experience-question-note"
          aria-labelledby="day-questions-title"
        >
          <MessageCircle size={23} strokeWidth={1.5} aria-hidden="true" />
          <h3 id="day-questions-title">
            {dayContent.agreements.questionsTitle}
          </h3>
          <ul>
            {dayContent.agreements.questions.map(question => (
              <li key={question}>{question}</li>
            ))}
          </ul>
        </aside>
      </section>

      <RelatedExperience
        id="day-related-title"
        title={dayContent.related.title}
        links={dayContent.related.links}
      />
    </div>
  );
}

/**
 * Geen lege cards: deze sectie bestaat pas bij echte, goedgekeurde introducties.
 * Zonder foto wordt alleen de aangeleverde tekst getoond, nooit een stockbeeld
 * of een avatar met fictieve initialen.
 */
export function TeamPortraits({
  people = teamIntroductions,
}: {
  people?: readonly TeamIntroduction[];
}) {
  if (!people.length) return null;

  return (
    <section
      className="zk-team-introductions"
      aria-labelledby="team-introductions-title"
    >
      <h2 id="team-introductions-title">{teamContent.introductionsTitle}</h2>
      <div className="zk-team-introduction-grid">
        {people.map(person => (
          <article className="zk-team-introduction" key={person.id}>
            {person.photo && (
              <img
                src={person.photo.src}
                alt={person.photo.alt}
                width={person.photo.width}
                height={person.photo.height}
                loading="lazy"
                decoding="async"
              />
            )}
            <div>
              <span className="zk-experience-eyebrow">{person.role}</span>
              <h3>{person.name}</h3>
              <p>{person.introduction}</p>
              {!!person.confirmedExpertise?.length && (
                <div className="zk-team-confirmed-expertise">
                  <strong>{teamContent.expertiseLabel}</strong>
                  <ul>
                    {person.confirmedExpertise.map(expertise => (
                      <li key={expertise}>{expertise}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const teamRoleIcons = {
  conversation: MessageSquare,
  development: BookOpen,
  direction: Compass,
  support: HandHeart,
  coordination: Network,
};

export function TeamRoleCards() {
  return (
    <section className="zk-team-roles" aria-labelledby="team-roles-title">
      <div className="zk-experience-section-heading">
        <h2 id="team-roles-title">{teamRolesContent.title}</h2>
        <p>{teamRolesContent.intro}</p>
      </div>
      <div className="zk-team-role-grid">
        {teamRoles.map(role => {
          const Icon = teamRoleIcons[role.icon];
          return (
            <article
              className="zk-team-role-card"
              id={`team-role-${role.id}`}
              key={role.id}
              aria-labelledby={`team-role-title-${role.id}`}
            >
              <span className="zk-team-role-icon" aria-hidden="true">
                <Icon size={25} strokeWidth={1.5} />
              </span>
              <span className="zk-experience-eyebrow">{role.focus}</span>
              <h3 id={`team-role-title-${role.id}`}>{role.title}</h3>
              <p>{role.description}</p>
              {role.registration && (
                <span className="zk-team-role-registration">
                  <BadgeCheck size={18} aria-hidden="true" />
                  {role.registration}
                </span>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function TeamRegistrations() {
  return (
    <section
      className="zk-team-registrations"
      aria-labelledby="team-registrations-title"
    >
      <span className="zk-experience-eyebrow">{teamRegistrations.eyebrow}</span>
      <h2 id="team-registrations-title">{teamRegistrations.title}</h2>
      <div className="zk-team-registration-grid">
        {teamRegistrations.items.map(item => (
          <article key={item.id} id={`team-registration-${item.id}`}>
            <h3>{item.title}</h3>
            <p className="zk-team-registration-statement">{item.statement}</p>
            <p>{item.explanation}</p>
          </article>
        ))}
      </div>
      <p className="zk-team-registration-note">{teamRegistrations.note}</p>
    </section>
  );
}

/** Bodycomponent: de bestaande Subpage-shell verzorgt H1, metadata en main. */
export function TeamContent() {
  return (
    <div className="zk-experience zk-experience-team">
      <section className="zk-team-opening" aria-labelledby="team-opening-title">
        <div>
          <span className="zk-experience-eyebrow">
            {teamContent.opening.eyebrow}
          </span>
          <h2 id="team-opening-title">{teamContent.opening.title}</h2>
        </div>
        <div>
          {teamContent.opening.paragraphs.map(paragraph => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          <ExperienceAction link={teamContent.opening.link} />
          {!teamIntroductions.length && (
            <p className="zk-team-introductions-note">
              {teamContent.opening.introductionsNote}
            </p>
          )}
        </div>
      </section>

      <TeamRoleCards />
      <TeamRegistrations />
      <TeamPortraits />

      <section
        className="zk-team-cooperation"
        aria-labelledby="team-cooperation-title"
      >
        <div className="zk-experience-section-heading">
          <h2 id="team-cooperation-title">{teamContent.cooperationTitle}</h2>
          <p>{teamContent.cooperationIntro}</p>
        </div>
        <div className="zk-team-cooperation-grid">
          {teamCooperation.map((section, index) => (
            <article className="zk-team-cooperation-item" key={section.title}>
              <span className="zk-team-section-marker" aria-hidden="true">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{section.title}</h3>
              {section.paragraphs.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </article>
          ))}
        </div>
      </section>

      <section
        className="zk-team-agreements"
        aria-labelledby="team-agreements-title"
      >
        <div className="zk-experience-section-heading">
          <h2 id="team-agreements-title">{teamContent.agreements.title}</h2>
          <p>{teamContent.agreements.intro}</p>
        </div>
        <dl>
          {teamContent.agreements.items.map(item => (
            <div key={item.title}>
              <dt>{item.title}</dt>
              <dd>{item.text}</dd>
            </div>
          ))}
        </dl>
        <div className="zk-experience-actions">
          <ExperienceAction link={teamContent.agreements.link} />
          <ExperienceAction link={teamContent.agreements.complaintLink} />
        </div>
      </section>

      <section
        className="zk-team-expertise"
        aria-labelledby="team-expertise-title"
      >
        <div className="zk-team-expertise-intro">
          <span className="zk-experience-eyebrow">
            {teamContent.expertise.eyebrow}
          </span>
          <h2 id="team-expertise-title">{teamContent.expertise.title}</h2>
          <p>{teamContent.expertise.intro}</p>
          <ExperienceAction link={teamContent.expertise.link} />
        </div>
        <div className="zk-team-expertise-questions">
          {teamExpertiseQuestions.map(section => (
            <MobileDisclosure key={section.title} title={section.title} className="zk-team-expertise-question">
              {section.paragraphs.map(paragraph => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </MobileDisclosure>
          ))}
        </div>
      </section>

      <section
        className="zk-team-organisation"
        aria-labelledby="team-organisation-title"
      >
        <h2 id="team-organisation-title">{teamContent.organisation.title}</h2>
        {teamContent.organisation.paragraphs.map(paragraph => (
          <p key={paragraph}>{paragraph}</p>
        ))}
        <div className="zk-experience-actions">
          {teamContent.organisation.links.map(link => (
            <ExperienceAction key={link.href} link={link} />
          ))}
        </div>
      </section>

      <RelatedExperience
        id="team-related-title"
        title={teamContent.related.title}
        links={teamContent.related.links}
      />
    </div>
  );
}
