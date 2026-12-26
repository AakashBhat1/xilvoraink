import { describe, expect, it } from 'vitest';
import { WORKFLOW_STATUS_BY_CATEGORY } from '../index';
import type { ProposalCategory, ProposalStatus } from '../index';

describe('proposalWorkflow', () => {
  const categories: ProposalCategory[] = ['book', 'journal', 'conference'];

  it('defines workflow status lists for book, journal, and conference categories', () => {
    expect(Object.keys(WORKFLOW_STATUS_BY_CATEGORY).sort()).toEqual(
      ['book', 'conference', 'journal'],
    );

    for (const category of categories) {
      const statuses = WORKFLOW_STATUS_BY_CATEGORY[category];
      expect(Array.isArray(statuses)).toBe(true);
      expect(statuses.length).toBeGreaterThanOrEqual(13);
    }
  });

  it('enforces unique statuses and consistent initial intake ordering across all categories', () => {
    for (const category of categories) {
      const statuses = WORKFLOW_STATUS_BY_CATEGORY[category];
      expect(new Set(statuses).size).toBe(statuses.length);

      expect(statuses.slice(0, 5)).toEqual([
        'Draft',
        'Submitted',
        'Initial Screening',
        'Under Editorial Assessment',
        'Additional Information Required',
      ]);
    }
  });

  it('includes external peer review for book and journal proposals while omitting it for conference proposals', () => {
    const externalReviewStatus: ProposalStatus = 'Under External Review';

    expect(WORKFLOW_STATUS_BY_CATEGORY.book).toContain(externalReviewStatus);
    expect(WORKFLOW_STATUS_BY_CATEGORY.journal).toContain(externalReviewStatus);
    expect(WORKFLOW_STATUS_BY_CATEGORY.conference).not.toContain(externalReviewStatus);
  });

  it('preserves editorial decision, post-acceptance pipeline, and terminal states across all categories', () => {
    const requiredTailStatuses: ProposalStatus[] = [
      'Editorial Decision Pending',
      'Revisions Requested',
      'Provisionally Accepted',
      'Accepted',
      'Contracting',
      'Production',
      'Rejected',
      'Withdrawn',
    ];

    for (const category of categories) {
      const statuses = WORKFLOW_STATUS_BY_CATEGORY[category];
      for (const requiredStatus of requiredTailStatuses) {
        expect(statuses).toContain(requiredStatus);
      }

      expect(statuses.indexOf('Submitted')).toBeLessThan(statuses.indexOf('Accepted'));
      expect(statuses.indexOf('Accepted')).toBeLessThan(statuses.indexOf('Contracting'));
      expect(statuses.indexOf('Contracting')).toBeLessThan(statuses.indexOf('Production'));
    }
  });
});
