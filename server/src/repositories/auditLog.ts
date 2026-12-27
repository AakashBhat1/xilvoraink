import type { Sql, Tx } from '../db/client';

export interface AuditLogEntry {
  action: string;
  entityType: 'user' | 'order' | 'inquiry' | 'newsletter_subscriber' | 'demo';
  entityId: string;
  actorId?: string;
  ip?: string;
  details?: Record<string, string>;
}

export async function addAuditEntry(db: Sql | Tx, entry: AuditLogEntry): Promise<void> {
  await db`
    INSERT INTO public.audit_log (action, actor_user_id, entity_type, entity_id, ip_address, metadata)
    VALUES (${entry.action}, ${entry.actorId ?? null}, ${entry.entityType}, ${entry.entityId},
      ${entry.ip ?? null}, ${db.json(entry.details ?? {})})`;
}
