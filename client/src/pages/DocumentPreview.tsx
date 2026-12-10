import { trpc } from "../lib/trpc";

export default function DocumentPreview({
  documentId,
  documentTitle,
  onClose,
}: {
  documentId: number;
  documentTitle: string;
  onClose: () => void;
}) {
  const previewQuery = trpc.portal.documentPreview.useQuery(
    { documentId },
    {
      retry: false,
      refetchOnWindowFocus: false,
    }
  );

  if (previewQuery.isLoading) {
    return (
      <p className="employee-portal-empty" role="status">
        Voorvertoning wordt gemaakt…
      </p>
    );
  }

  if (previewQuery.error || !previewQuery.data?.url) {
    return (
      <div
        className="employee-portal-document-preview"
        role="dialog"
        aria-modal="true"
        aria-labelledby="document-preview-title"
      >
        <div className="employee-portal-document-preview-heading">
          <h3 id="document-preview-title">Document bekijken: {documentTitle}</h3>
          <button
            className="employee-portal-secondary"
            type="button"
            onClick={onClose}
          >
            Sluiten
          </button>
        </div>
        <p className="employee-portal-download-error" role="alert">
          Voorvertoning kon niet worden gemaakt.
        </p>
      </div>
    );
  }

  return (
    <div
      className="employee-portal-document-preview"
      role="dialog"
      aria-modal="true"
      aria-labelledby="document-preview-title"
    >
      <div className="employee-portal-document-preview-heading">
        <h3 id="document-preview-title">Document bekijken: {documentTitle}</h3>
        <button
          className="employee-portal-secondary"
          type="button"
          onClick={onClose}
        >
          Sluiten
        </button>
      </div>
      <div className="employee-portal-document-preview-frame">
        <iframe
          title="Documentvoorvertoning"
          loading="lazy"
          src={`${previewQuery.data.url}${previewQuery.data.url.includes("#") ? "&" : "#"}view=FitH&zoom=page-fit`}
        />
      </div>
    </div>
  );
}
