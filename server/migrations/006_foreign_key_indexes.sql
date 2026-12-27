-- Without these, deleting or renaming a parent row scans the whole child table.
CREATE INDEX special_issues_journal_idx ON public.special_issues (journal_slug);
CREATE INDEX calls_for_papers_journal_idx ON public.calls_for_papers (journal_slug);
CREATE INDEX calls_for_papers_special_issue_idx ON public.calls_for_papers (special_issue_slug);
CREATE INDEX guest_imports_user_idx ON public.guest_imports (user_id);
