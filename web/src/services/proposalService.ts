import type { AnyProposalRecord } from '../data/proposalSeeds';
import type {
  ProposalCategory,
  ProposalDocument,
  ProposalStatus,
} from '@xilvoraink/contracts';

export const CATEGORY_PREFIX: Record<ProposalCategory, string> = {
  book: 'BOOK',
  journal: 'JOUR',
  conference: 'CONF',
};

export function generateProposalReferenceId(
  category: ProposalCategory,
  existingRecords: AnyProposalRecord[],
  year = new Date().getFullYear(),
): string {
  const prefix = `${CATEGORY_PREFIX[category]}-${year}-`;
  let maxSeq = 0;
  for (const item of existingRecords) {
    if (item.referenceId.startsWith(prefix)) {
      const numericPart = Number.parseInt(item.referenceId.slice(prefix.length), 10);
      if (Number.isFinite(numericPart) && numericPart > maxSeq) {
        maxSeq = numericPart;
      }
    }
  }
  const nextSeq = String(maxSeq + 1).padStart(4, '0');
  return `${prefix}${nextSeq}`;
}

export function buildProposalSummaryText(record: AnyProposalRecord): string {
  const lines: string[] = [
    'XILVORA INK — PUBLISHING PROPOSAL SUMMARY (CLIENT-SIDE DEMONSTRATION)',
    '========================================================================',
    `Reference ID: ${record.referenceId}`,
    `Proposal Category: ${record.category.toUpperCase()}`,
    `Title: ${record.title}`,
    `Proposer / Contact: ${record.proposerName} (${record.proposerEmail})`,
    `Status: ${record.status} (${record.currentStage})`,
    `Editorial Department: ${record.editorialDepartment}`,
    `Submitted At: ${record.submittedAt}`,
    `Last Updated: ${record.lastUpdatedAt}`,
    '',
    'STATUS & ETHICS NOTICE:',
    '- All statuses, workflows, and document references shown here are client-side demonstrations.',
    '- Submission does not guarantee acceptance, publication timeline, or external database indexing.',
    '',
    'DETAILED PAYLOAD (JSON):',
    JSON.stringify(record.data, null, 2),
  ];
  return lines.join('\n');
}

export function downloadProposalSummaryFile(record: AnyProposalRecord): void {
  const text = buildProposalSummaryText(record);
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${record.referenceId}-summary.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function downloadProposalDocumentPreview(doc: ProposalDocument): void {
  const text = [
    'XILVORA INK — DEMONSTRATION DOCUMENT RECEIPT',
    '==============================================',
    `Document Slot: ${doc.slotLabel} (${doc.slotKey})`,
    `Original File Name: ${doc.fileName}`,
    `MIME Type: ${doc.mimeType}`,
    `File Size (bytes): ${doc.fileSizeBytes}`,
    `Uploaded At: ${doc.uploadedAt}`,
    '',
    doc.previewExcerpt
      ? `Client Preview Excerpt:\n${doc.previewExcerpt}`
      : 'Note: File metadata was captured locally in browser storage for UI demonstration.',
  ].join('\n');

  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${doc.fileName.replace(/\.[^.]+$/, '')}-demo-receipt.txt`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Backend-ready API service interface (implemented over Zustand local store for frontend demo).
 * Replace async bodies with fetch('/api/proposals/...') when connecting a real backend server.
 */
export interface ProposalApiService {
  createProposal(record: AnyProposalRecord): Promise<AnyProposalRecord>;
  saveDraft(category: ProposalCategory, payload: unknown): Promise<void>;
  updateProposal(referenceId: string, updater: (prev: AnyProposalRecord) => AnyProposalRecord): Promise<AnyProposalRecord | null>;
  submitProposal(record: AnyProposalRecord): Promise<AnyProposalRecord>;
  retrieveProposal(referenceId: string): Promise<AnyProposalRecord | undefined>;
  uploadDocument(file: File, slotKey: string, slotLabel: string): Promise<ProposalDocument>;
  deleteDocument(docs: ProposalDocument[], docId: string): ProposalDocument[];
  retrieveStatus(referenceId: string): Promise<ProposalStatus | undefined>;
  downloadProposalSummary(record: AnyProposalRecord): void;
}

export const proposalService: Pick<
  ProposalApiService,
  'uploadDocument' | 'deleteDocument' | 'downloadProposalSummary'
> = {
  async uploadDocument(file, slotKey, slotLabel) {
    let previewExcerpt: string | undefined;
    if (file.type.startsWith('text/') || file.name.endsWith('.csv')) {
      try {
        previewExcerpt = (await file.text()).slice(0, 800);
      } catch {
        previewExcerpt = undefined;
      }
    }
    return {
      id: `doc-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      slotKey,
      slotLabel,
      fileName: file.name,
      fileSizeBytes: file.size,
      mimeType: file.type || 'application/octet-stream',
      uploadedAt: new Date().toISOString(),
      uploadProgress: 100,
      isSimulatedUpload: true,
      previewExcerpt,
    };
  },

  deleteDocument(docs, docId) {
    return docs.filter((d) => d.id !== docId);
  },

  downloadProposalSummary(record) {
    downloadProposalSummaryFile(record);
  },
};
