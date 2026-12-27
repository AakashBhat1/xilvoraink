import * as z from 'zod';
import {
  catalogueSlugSchema,
  emailSchema,
  institutionSchema,
  linkTokenSchema,
  personNameSchema,
  textField,
} from './fields';

export const USER_ROLES = ['author', 'reviewer', 'editor', 'admin', 'librarian'] as const;
export type UserRole = (typeof USER_ROLES)[number];

/** Roles that open the staff area. Staff must also have completed two-factor sign-in. */
export const STAFF_ROLES = ['editor', 'admin'] as const satisfies readonly UserRole[];

export const OCCUPATIONS = ['Researcher', 'Author', 'Editor', 'Librarian'] as const;

export const MIN_PASSWORD_LENGTH = 10;
export const MAX_PASSWORD_LENGTH = 128;
export const MAX_SAVED_ITEMS = 500;
export const MAX_HISTORY_ITEMS = 15;

export const newPasswordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Use at least ${String(MIN_PASSWORD_LENGTH)} characters.`)
  .max(MAX_PASSWORD_LENGTH, `Use at most ${String(MAX_PASSWORD_LENGTH)} characters.`);

const existingPasswordSchema = z.string().min(1, 'Enter your password.').max(MAX_PASSWORD_LENGTH);

export const registerRequestSchema = z.strictObject({
  name: personNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
  institution: institutionSchema.default(''),
});

export const verifyEmailRequestSchema = z.strictObject({
  token: linkTokenSchema,
  password: existingPasswordSchema,
});

export const signInRequestSchema = z.strictObject({
  email: emailSchema,
  password: existingPasswordSchema,
  remember: z.boolean().default(false),
});

export const twoFactorCodeSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s-]/g, '').toUpperCase())
  .pipe(z.string().regex(/^(\d{6}|[A-Z2-7]{16})$/, 'Enter the 6-digit code or a recovery code.'));

export const twoFactorCodeRequestSchema = z.strictObject({ code: twoFactorCodeSchema });

export const passwordConfirmationSchema = z.strictObject({ password: existingPasswordSchema });

export const disableTwoFactorRequestSchema = z.strictObject({
  password: existingPasswordSchema,
  code: twoFactorCodeSchema,
});

export const forgotPasswordRequestSchema = z.strictObject({ email: emailSchema });

export const resetPasswordRequestSchema = z.strictObject({
  token: linkTokenSchema,
  password: newPasswordSchema,
});

export const changePasswordRequestSchema = z.strictObject({
  currentPassword: existingPasswordSchema,
  newPassword: newPasswordSchema,
});

export const updateProfileRequestSchema = z.strictObject({
  name: personNameSchema,
  institution: institutionSchema,
  orcid: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^(\d{4}-\d{4}-\d{4}-\d{3}[\dX])?$/, 'Use the format 0000-0000-0000-0000.'),
  occupation: z.enum(OCCUPATIONS),
});

export const accountSchema = z.object({
  id: z.string(),
  email: z.string(),
  name: z.string(),
  institution: z.string(),
  orcid: z.string(),
  occupation: z.enum(OCCUPATIONS),
  roles: z.array(z.enum(USER_ROLES)),
  twoFactorEnabled: z.boolean(),
  /** True when this session may use the staff area: staff role and two-factor both present. */
  staffAccess: z.boolean(),
});

export const sessionStateSchema = z.object({
  account: accountSchema.nullable(),
  /** False when the server cannot send email, so sign-up and password reset are closed. */
  registrationOpen: z.boolean(),
  /** True while no email service is set up: messages are kept and sent once there is one. */
  emailDelayed: z.boolean(),
  /** Present when public forms need a Cloudflare Turnstile check. */
  turnstileSiteKey: z.string().nullable(),
  /** True on a demo server: visitors sign in with a button and everything is deleted every night. */
  demo: z.boolean(),
});

export const DEMO_ROLES = ['customer', 'staff'] as const;
export const demoSignInRequestSchema = z.strictObject({ role: z.enum(DEMO_ROLES) });

export const sessionSummarySchema = z.object({
  id: z.string(),
  current: z.boolean(),
  userAgent: z.string(),
  createdAt: z.string(),
  lastSeenAt: z.string(),
});

// Only paths on this site: never `//host` or `javascript:`.
const sitePath = z.string().max(400).regex(/^\/(?![/\\])[\w\-./]*$/);

export const savedItemKeySchema = z.object({
  entityType: z.enum(['article', 'book', 'chapter', 'proceedings']),
  slug: catalogueSlugSchema,
});

export const savedItemInputSchema = z.strictObject({
  ...savedItemKeySchema.shape,
  title: textField(500).min(1),
  url: sitePath,
  authorsLabel: textField(500),
  year: z.number().int().min(0).max(9999),
  sampleDoi: textField(200),
});

export const historyItemInputSchema = z.strictObject({
  entityType: z.enum(['article', 'journal', 'book', 'chapter', 'proceedings']),
  slug: catalogueSlugSchema,
  title: textField(500).min(1),
  url: sitePath,
  subtitle: textField(500),
});

export const savedItemSchema = savedItemInputSchema.extend({ savedAt: z.string() });
export const historyItemSchema = historyItemInputSchema.extend({ viewedAt: z.string() });

export const guestImportRequestSchema = z.strictObject({
  guestId: z.uuid(),
  savedItems: z.array(savedItemInputSchema).max(MAX_SAVED_ITEMS),
  history: z.array(historyItemInputSchema).max(MAX_HISTORY_ITEMS),
});

export type RegisterRequest = z.infer<typeof registerRequestSchema>;
export type SignInRequest = z.infer<typeof signInRequestSchema>;
export type UpdateProfileRequest = z.infer<typeof updateProfileRequestSchema>;
export type Account = z.infer<typeof accountSchema>;
export type DemoRole = (typeof DEMO_ROLES)[number];
export type SessionState = z.infer<typeof sessionStateSchema>;
export type SessionSummary = z.infer<typeof sessionSummarySchema>;
export type SavedItemKey = z.infer<typeof savedItemKeySchema>;
export type SavedItemInput = z.infer<typeof savedItemInputSchema>;
export type SavedItem = z.infer<typeof savedItemSchema>;
export type HistoryItemInput = z.infer<typeof historyItemInputSchema>;
export type HistoryItem = z.infer<typeof historyItemSchema>;
export type GuestImportRequest = z.infer<typeof guestImportRequestSchema>;

/** `two_factor_required` means the password was right and a code must follow. */
export type SignInResult =
  | { status: 'signed_in'; account: Account }
  | { status: 'two_factor_required' };

export interface TwoFactorSetup {
  secret: string;
  otpauthUri: string;
}

export interface RecoveryCodes {
  recoveryCodes: string[];
}
