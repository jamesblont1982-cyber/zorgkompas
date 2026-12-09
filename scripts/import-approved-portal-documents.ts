import { readFile } from "node:fs/promises";
import path from "node:path";
import { createPortalAuditLog, createPortalDocument, getPortalAdminAccess, getPortalAdminContent } from "../server/db";
import { storagePutPrivate } from "../server/storage";

const uploadDir = "/home/ubuntu/upload";
const approved = [
  { file: "FCB-JZ_CAO_akkoord-Cao.pdf", title: "Cao Jeugdzorg 2026-2027", category: "Personeelsinformatie" },
  { file: "K.12.1WerkinstructieVeiligomgaanmetMedicatie.docx", title: "Werkinstructie veilig omgaan met medicatie", category: "Medicatie" },
  { file: "K.12Medicatiebeleid.docx", title: "Medicatiebeleid", category: "Medicatie" },
  { file: "K.16Sanctie-,Schorsings-enZorgbeëindigingsbeleid.docx", title: "Sanctie-, schorsings- en zorgbeëindigingsbeleid", category: "Protocollen" },
  { file: "K.1KwaliteitshandboekZorgkompasGroep.docx", title: "Kwaliteitshandboek Zorgkompas Groep", category: "Kwaliteit en HKZ" },
  { file: "K.3.2In-enexclusieBeleid.docx", title: "In- en exclusiebeleid", category: "Protocollen" },
  { file: "K.3BegeleidingsmethodiekZorgkompasGroep.docx", title: "Begeleidingsmethodiek Zorgkompas Groep", category: "Werkinstructies" },
  { file: "K.5Klachtenprocedure.docx", title: "Klachtenprocedure", category: "Kwaliteit en HKZ" },
  { file: "K.7Vertrouwenspersoon-Jeugdstem.docx", title: "Vertrouwenspersoon Jeugdstem", category: "Protocollen" },
  { file: "K.F.14.2Protocolomgaanmetagressie.docx", title: "Protocol omgaan met agressie", category: "Veiligheid en BHV" },
  { file: "K.F.17Protocolsuïcidepreventie.docx", title: "Protocol suïcidepreventie", category: "Protocollen" },
  { file: "K.F.18ProtocolRisicovolleVeiligheidssituaties.docx", title: "Protocol risicovolle veiligheidssituaties", category: "Veiligheid en BHV" },
  { file: "K.F.6Hygiënerichtlijn.docx", title: "Hygiënerichtlijn", category: "Protocollen" },
  { file: "K.F.7.5Checklistslaapdienst.docx", title: "Checklist slaapdienst", category: "Formulieren" },
  { file: "K.F.7.7Checklistkamerinrichting.docx", title: "Checklist kamerinrichting", category: "Formulieren" },
  { file: "K.F.7.8Checklistavonddienst.docx", title: "Checklist avonddienst", category: "Werkinstructies" },
  { file: "P.1Personeelshandboek.docx", title: "Personeelshandboek", category: "Personeelsinformatie" },
  { file: "P.2.1Bejegeningsbeleid.docx", title: "Bejegeningsbeleid", category: "Protocollen" },
  { file: "P.2GedragscodeMedewerkers.docx", title: "Gedragscode medewerkers", category: "Personeelsinformatie" },
  { file: "P.4Opleidings-enScholingsbeleid.docx", title: "Opleidings- en scholingsbeleid", category: "Personeelsinformatie" },
  { file: "P.F.7InwerkschemaNieuweMedewerkers.docx", title: "Inwerkschema nieuwe medewerkers", category: "Personeelsinformatie" },
  { file: "P.F.8.2Checklistinvalkracht-slaapdienst.docx", title: "Checklist invalkracht slaapdienst", category: "Werkinstructies" },
  { file: "P.F.8.3Checklistnieuwemedewerkers.docx", title: "Checklist nieuwe medewerkers", category: "Personeelsinformatie" },
  { file: "P.F.8.5Checklistslaapdienst.docx", title: "Checklist slaapdienst uitvoering", category: "Werkinstructies" },
  { file: "P.F.8.6Checklistvroege&latedienst.docx", title: "Checklist vroege en late dienst", category: "Formulieren" },
  { file: "P.F.9Overzichttakenpb-er.docx", title: "Overzicht taken persoonlijk begeleider", category: "Werkinstructies" },
  { file: "WerkwijzeBEM.pdf", title: "Werkwijze BEM", category: "Medicatie" },
] as const;

function mimeType(file: string) {
  return file.endsWith(".pdf") ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
}

function storageFileName(file: string) {
  return file
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 160) || "document";
}

async function main() {
  const adminContent = await getPortalAdminContent();
  const existing = new Set(adminContent.documents.map((document) => document.originalFileName));
  const admin = (await getPortalAdminAccess()).find((access) => access.role === "portal_admin" && access.status === "active");
  const imported: string[] = [];
  const skipped: string[] = [];

  for (const document of approved) {
    if (existing.has(document.file)) {
      skipped.push(document.file);
      continue;
    }
    const fullPath = path.join(uploadDir, document.file);
    const bytes = await readFile(fullPath);
    if (bytes.length === 0 || bytes.length > 10 * 1024 * 1024) {
      throw new Error(`Ongeldige bestandsgrootte voor ${document.file}: ${bytes.length} bytes`);
    }
    const { key } = await storagePutPrivate(`portal-documents/${storageFileName(document.file)}`, bytes, mimeType(document.file));
    await createPortalDocument({
      title: document.title,
      category: document.category,
      description: "Goedgekeurd voor medewerkersinzage na inhoudelijke documentbeoordeling.",
      originalFileName: document.file,
      storageKey: key,
      mimeType: mimeType(document.file),
      fileSizeBytes: bytes.length,
      status: "published",
      createdByUserId: admin?.userId ?? null,
    });
    imported.push(document.file);
  }

  if (admin?.userId && imported.length > 0) {
    await createPortalAuditLog({
      actorUserId: admin.userId,
      action: "documents.bulk_imported",
      targetType: "document",
      detail: `${imported.length} inhoudelijk goedgekeurde medewerkersdocumenten toegevoegd`,
    });
  }

  console.log(JSON.stringify({ imported, skipped, totalApproved: approved.length }, null, 2));
}

main().then(() => process.exit(0)).catch((error) => {
  console.error(error);
  process.exit(1);
});
