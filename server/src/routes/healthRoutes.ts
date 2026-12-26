import { Hono, type Context } from 'hono';
import { fail, ok } from '../http/envelope';
import type { HealthService } from '../services/healthService';

export function createHealthRoutes(healthService: HealthService): Hono {
  const router = new Hono();

  const handleLiveness = (c: Context): Response =>
    ok(c, healthService.getLiveness(), 200);

  const handleReadiness = async (c: Context): Promise<Response> => {
    const report = await healthService.getReadiness();
    if (!report.ready) {
      return fail(c, 503, report.code, report.message);
    }
    return ok(
      c,
      {
        status: report.status,
        database: report.database,
        migrationsApplied: report.migrationsApplied,
        timestamp: report.timestamp,
      },
      200,
    );
  };

  router.get('/health', handleLiveness);
  router.get('/ready', handleReadiness);

  return router;
}
