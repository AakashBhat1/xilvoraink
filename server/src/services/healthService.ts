import type { Logger } from '../log';
import { log } from '../log';
import type { SystemRepository } from '../repositories/systemRepository';

export interface LivenessReport {
  status: 'alive';
  service: string;
  timestamp: string;
}

export interface ReadinessReadyReport {
  ready: true;
  status: 'ready';
  database: 'connected';
  migrationsApplied: number;
  timestamp: string;
}

export interface ReadinessFailureReport {
  ready: false;
  code: 'DATABASE_UNAVAILABLE' | 'MIGRATIONS_PENDING';
  message: string;
  migrationsApplied: number;
}

export type ReadinessReport = ReadinessReadyReport | ReadinessFailureReport;

export interface HealthService {
  getLiveness(): LivenessReport;
  getReadiness(): Promise<ReadinessReport>;
}

export interface CreateHealthServiceOptions {
  systemRepository: SystemRepository;
  serviceName?: string;
  logger?: Logger;
  now?: () => Date;
}

export function createHealthService(
  options: CreateHealthServiceOptions,
): HealthService {
  const {
    systemRepository,
    serviceName = 'xilvoraink-server',
    logger = log,
    now = () => new Date(),
  } = options;

  return {
    getLiveness(): LivenessReport {
      return {
        status: 'alive',
        service: serviceName,
        timestamp: now().toISOString(),
      };
    },

    async getReadiness(): Promise<ReadinessReport> {
      try {
        const dbStatus = await systemRepository.pingDatabase();

        if (!dbStatus.ok) {
          return {
            ready: false,
            code: 'DATABASE_UNAVAILABLE',
            message: 'Database liveness query did not succeed.',
            migrationsApplied: 0,
          };
        }

        if (!dbStatus.migrationsTableExists || dbStatus.migrationsApplied < 1) {
          return {
            ready: false,
            code: 'MIGRATIONS_PENDING',
            message: 'Database schema migrations have not been applied.',
            migrationsApplied: dbStatus.migrationsApplied,
          };
        }

        return {
          ready: true,
          status: 'ready',
          database: 'connected',
          migrationsApplied: dbStatus.migrationsApplied,
          timestamp: now().toISOString(),
        };
      } catch (error: unknown) {
        logger.error('readiness check failed', { error });
        return {
          ready: false,
          code: 'DATABASE_UNAVAILABLE',
          message: 'Database is unreachable.',
          migrationsApplied: 0,
        };
      }
    },
  };
}
