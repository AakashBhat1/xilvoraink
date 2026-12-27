import { INBOX_PAGE_SIZE, type PaginationMeta } from '@xilvoraink/contracts';

/** The database range and the response details for one page of a list. */
export function pageRange(page: number): { limit: number; offset: number } {
  return { limit: INBOX_PAGE_SIZE, offset: (page - 1) * INBOX_PAGE_SIZE };
}

export function pageMeta(page: number, total: number): PaginationMeta {
  return { page, limit: INBOX_PAGE_SIZE, total };
}
