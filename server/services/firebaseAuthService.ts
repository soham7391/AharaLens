import fs from 'node:fs';
import path from 'node:path';
import { getApp, getApps, initializeApp, type App } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface VerifiedFirebaseUser {
  uid: string;
  email: string;
  emailVerified: boolean;
}

export class FirebaseAuthVerificationError extends Error {
  statusCode: number;
  code: string;

  constructor(message: string, statusCode = 401, code = 'UNAUTHORIZED') {
    super(message);
    this.name = 'FirebaseAuthVerificationError';
    this.statusCode = statusCode;
    this.code = code;
  }
}

type TokenVerifierFn = (idToken: string) => Promise<VerifiedFirebaseUser>;
let testTokenVerifier: TokenVerifierFn | null = null;

export function setTokenVerifierForTesting(fn: TokenVerifierFn | null): void {
  testTokenVerifier = fn;
}

function readFirebaseProjectId(): string | null {
  try {
    const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
    if (!fs.existsSync(configPath)) return null;
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as { projectId?: string };
    const projectId = raw.projectId?.trim();
    if (!projectId || projectId === 'remixed-project-id') return null;
    return projectId;
  } catch {
    return null;
  }
}

let cachedAdminApp: App | null = null;

function getFirebaseAdminApp(): App {
  if (cachedAdminApp) return cachedAdminApp;
  const projectId = readFirebaseProjectId();
  if (!projectId) {
    throw new FirebaseAuthVerificationError(
      'Firebase project configuration is missing or uninitialized.',
      503,
      'FIREBASE_UNCONFIGURED'
    );
  }
  cachedAdminApp = getApps().length > 0 ? getApp() : initializeApp({ projectId });
  return cachedAdminApp;
}

export function extractBearerToken(authorizationHeader?: string): string | null {
  if (!authorizationHeader || typeof authorizationHeader !== 'string') return null;
  const trimmed = authorizationHeader.trim();
  if (!trimmed.toLowerCase().startsWith('bearer ')) return null;
  const token = trimmed.slice(7).trim();
  return token.length > 0 ? token : null;
}

export async function verifyFirebaseIdToken(idToken: string): Promise<VerifiedFirebaseUser> {
  if (!idToken || idToken.trim().length < 20) {
    throw new FirebaseAuthVerificationError(
      'Missing or malformed Firebase authentication token.',
      401,
      'INVALID_TOKEN'
    );
  }

  if (testTokenVerifier) {
    return testTokenVerifier(idToken);
  }

  try {
    const adminApp = getFirebaseAdminApp();
    const decoded = await getAuth(adminApp).verifyIdToken(idToken);
    if (!decoded.uid) {
      throw new FirebaseAuthVerificationError('Invalid authentication token subject.', 401, 'INVALID_TOKEN');
    }
    if (decoded.email_verified !== true || !decoded.email) {
      throw new FirebaseAuthVerificationError(
        'A verified email account is required to access private endpoints.',
        401,
        'EMAIL_NOT_VERIFIED'
      );
    }
    return {
      uid: decoded.uid,
      email: decoded.email,
      emailVerified: true,
    };
  } catch (error) {
    if (error instanceof FirebaseAuthVerificationError) {
      throw error;
    }
    throw new FirebaseAuthVerificationError(
      'Firebase authentication token is invalid or expired.',
      401,
      'INVALID_TOKEN'
    );
  }
}

export async function verifyAuthorizationHeader(
  authorizationHeader?: string
): Promise<VerifiedFirebaseUser> {
  const token = extractBearerToken(authorizationHeader);
  if (!token) {
    throw new FirebaseAuthVerificationError(
      'Authentication required. Provide a valid Bearer Firebase ID token.',
      401,
      'MISSING_TOKEN'
    );
  }
  return verifyFirebaseIdToken(token);
}
