import React, { lazy, Suspense, useState } from "react";
import {
  ClipboardList,
  Download,
  Eye,
  FileText,
  FolderLock,
  FolderLock as FolderLockIcon,
  ShieldCheck,
  UsersRound,
} from "lucide-react";
import {
  getPortalDocumentSection,
  PORTAL_DOCUMENT_CATEGORIES,
  type PortalDocumentSection,
} from "@shared/portal";
import { trpc } from "../lib/trpc";
import "./EmployeePortal.css";

const DocumentPreview = lazy(() => import("./DocumentPreview"));

type DocumentsLibraryProps = {
  title?: string;
  eyebrow?: string;
  intro?: string;
  section?: PortalDocumentSection;
  categoryLabels?: Partial<
    Record<(typeof PORTAL_DOCUMENT_CATEGORIES)[number], string>
  >;
  allowedCategories?: readonly (typeof PORTAL_DOCUMENT_CATEGORIES)[number][];
  excludedCategories?: readonly (typeof PORTAL_DOCUMENT_CATEGORIES)[number][];
  titleKeywords?: readonly string[];
  excludedTitleKeywords?: readonly string[];
};

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} bytes`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function documentCategoryIcon(
  category: (typeof PORTAL_DOCUMENT_CATEGORIES)[number]
) {
  if (category === "Medicatie")
    return <ClipboardList size={21} aria-hidden="true" />;
  if (category === "Veiligheid en BHV")
    return <ShieldCheck size={21} aria-hidden="true" />;
  if (category === "Personeelsinformatie")
    return <UsersRound size={21} aria-hidden="true" />;
  if (category === "Kwaliteit en HKZ")
    return <FolderLockIcon size={21} aria-hidden="true" />;
  if (category === "Formulieren")
    return <FileText size={21} aria-hidden="true" />;
  return <ClipboardList size={21} aria-hidden="true" />;
}

export default function DocumentsLibrary({
  title = "Documenten",
  eyebrow = "Afgeschermde bibliotheek",
  intro = "Protocollen, formulieren en werkinstructies worden hier alleen voor bevoegde medewerkers beschikbaar gemaakt.",
  section,
  categoryLabels = {},
  allowedCategories,
  excludedCategories = [],
  titleKeywords,
  excludedTitleKeywords = [],
}: DocumentsLibraryProps) {
  const documentsQuery = trpc.portal.documents.useQuery(undefined, {
    retry: false,
    refetchOnWindowFocus: false,
  });
  const [selectedDocumentId, setSelectedDocumentId] = useState<number | null>(
    null
  );
  const [previewDocumentId, setPreviewDocumentId] = useState<number | null>(
    null
  );
  const [documentSearch, setDocumentSearch] = useState("");
  const categoryOptions =
    allowedCategories ??
    PORTAL_DOCUMENT_CATEGORIES.filter(
      category => !excludedCategories.includes(category)
    );
  const [documentCategory, setDocumentCategory] = useState<
    (typeof PORTAL_DOCUMENT_CATEGORIES)[number]
  >(categoryOptions[0] ?? "Protocollen");
  const matchesTitle = (value: string, keywords?: readonly string[]) =>
    keywords
      ? keywords.some(keyword =>
          value.toLocaleLowerCase().includes(keyword.toLocaleLowerCase())
        )
      : false;
  const visibleDocuments =
    documentsQuery.data?.filter(
      document =>
        (!section ||
          getPortalDocumentSection(document.category, document.title) ===
            section) &&
        categoryOptions.includes(
          document.category as (typeof PORTAL_DOCUMENT_CATEGORIES)[number]
        ) &&
        (!titleKeywords?.length ||
          matchesTitle(document.title, titleKeywords)) &&
        !matchesTitle(document.title, excludedTitleKeywords)
    ) ?? [];
  const downloadQuery = trpc.portal.documentDownload.useQuery(
    { documentId: selectedDocumentId ?? 0 },
    {
      enabled: selectedDocumentId !== null,
      retry: false,
      refetchOnWindowFocus: false,
    }
  );

  return (
    <section
      id="documenten"
      className="employee-portal-module employee-portal-module-wide"
      aria-labelledby="documents-title"
    >
      <div className="employee-portal-module-heading">
        <span className="employee-portal-module-icon" aria-hidden="true">
          <FolderLock size={20} />
        </span>
        <div>
          <p className="employee-portal-eyebrow">{eyebrow}</p>
          <h2 id="documents-title">{title}</h2>
        </div>
      </div>
      <p className="employee-portal-module-intro">{intro}</p>
      {categoryOptions.length > 0 && (
        <div
          className="employee-portal-document-category-grid"
          aria-label="Documentcategorieën"
        >
          {categoryOptions.map(category => {
            const count = visibleDocuments.filter(
              document => document.category === category
            ).length;
            return (
              <button
                type="button"
                className={`employee-portal-document-category ${documentCategory === category ? "is-active" : ""}`}
                aria-pressed={documentCategory === category}
                key={category}
                onClick={() => setDocumentCategory(category)}
              >
                <span className="employee-portal-document-category-icon">
                  {documentCategoryIcon(category)}
                </span>
                <span>
                  <strong>{categoryLabels[category] ?? category}</strong>
                  <small>
                    {documentsQuery.isLoading
                      ? "Laden…"
                      : `${count} ${count === 1 ? "document" : "documenten"}`}
                  </small>
                </span>
              </button>
            );
          })}
        </div>
      )}
      {visibleDocuments.length ? (
        <div
          className="employee-portal-document-filters"
          role="search"
          aria-label="Documenten zoeken en filteren"
        >
          <label>
            Zoeken
            <input
              type="search"
              value={documentSearch}
              onChange={event => setDocumentSearch(event.target.value)}
              placeholder="Zoek op titel of onderwerp"
            />
          </label>
          <label>
            Categorie
            <select
              value={documentCategory}
              onChange={event =>
                setDocumentCategory(
                  event.target.value as typeof documentCategory
                )
              }
            >
              {categoryOptions.map(category => (
                <option value={category} key={category}>
                  {category}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}
      {documentsQuery.isLoading ? (
        <p className="employee-portal-empty">Documenten worden geladen.</p>
      ) : documentsQuery.error ? (
        <p className="employee-portal-empty">
          Documenten konden niet worden geladen.
        </p>
      ) : visibleDocuments.length ? (
        <div className="employee-portal-document-list">
          {visibleDocuments
            .filter(
              document =>
                document.category === documentCategory &&
                (!documentSearch.trim() ||
                  `${document.title} ${document.description ?? ""} ${document.category}`
                    .toLocaleLowerCase()
                    .includes(documentSearch.trim().toLocaleLowerCase()))
            )
            .map(document => {
              const isSelected = selectedDocumentId === document.id;
              const hasDownload = isSelected && downloadQuery.data;
              return (
                <article className="employee-portal-document" key={document.id}>
                  <div className="employee-portal-document-main">
                    <span className="employee-portal-record-label">
                      {document.category}
                    </span>
                    <h3>{document.title}</h3>
                    {document.description && <p>{document.description}</p>}
                    <span className="employee-portal-document-meta">
                      {document.version ? `Versie ${document.version} · ` : ""}
                      {formatFileSize(document.fileSizeBytes)} ·{" "}
                      {document.mimeType}
                    </span>
                  </div>
                  <div className="employee-portal-document-action">
                  <button
                    className="employee-portal-secondary employee-portal-download-button"
                    type="button"
                    aria-expanded={previewDocumentId === document.id}
                    aria-controls={`document-preview-${document.id}`}
                    onClick={() => setPreviewDocumentId(document.id)}
                  >
                      <Eye size={16} aria-hidden="true" />
                      Bekijken
                    </button>
                    {hasDownload ? (
                      <a
                        className="employee-portal-download-link"
                        href={downloadQuery.data.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Download size={16} aria-hidden="true" />
                        Downloaden
                      </a>
                    ) : (
                      <button
                        className="employee-portal-secondary employee-portal-download-button"
                        type="button"
                        onClick={() => setSelectedDocumentId(document.id)}
                        disabled={isSelected && downloadQuery.isLoading}
                      >
                        <Download size={16} aria-hidden="true" />
                        {isSelected && downloadQuery.isLoading
                          ? "Link maken…"
                          : "Downloadlink"}
                      </button>
                    )}
                    {isSelected && downloadQuery.error && (
                      <span
                        className="employee-portal-download-error"
                        role="alert"
                      >
                        Downloadlink kon niet worden gemaakt.
                      </span>
                    )}
                  </div>
                  {previewDocumentId === document.id && (
                    <div id={`document-preview-${document.id}`} className="employee-portal-document-preview-inline">
                      <Suspense
                        fallback={
                          <p className="employee-portal-empty" role="status">
                            Voorvertoning wordt geladen…
                          </p>
                        }
                      >
                        <DocumentPreview
                          documentId={document.id}
                          documentTitle={document.title}
                          onClose={() => setPreviewDocumentId(null)}
                        />
                      </Suspense>
                    </div>
                  )}
                </article>
              );
            })}
        </div>
      ) : (
        <p className="employee-portal-empty">
          {documentsQuery.data?.length
            ? "Geen documenten gevonden met deze zoekopdracht of categorie."
            : "Er zijn nog geen documenten geplaatst."}
        </p>
      )}
    </section>
  );
}
