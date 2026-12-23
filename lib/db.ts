/**
 * Minimal JSON file store. Swap for SQLite/Postgres before production.
 * Server-side only.
 */
import fs from 'fs';
import path from 'path';

export interface FileRecord {
  id:         string;
  code:       string;    // short share code -> /f/<code>
  name:       string;
  size:       number;
  mime:       string;
  remotePath: string | null;  // bunny storage path when uploaded
  localPath:  string | null;  // fallback local path
  uploadedAt: string;
  expiresAt:  string | null;
  bundleId:   string | null;
}

export interface BundleRecord {
  id:          string;
  code:        string;    // short code -> /b/<code>
  title:       string;
  fileIds:     string[];
  libraryId:   string | null;
  manageToken: string;
  createdAt:   string;
  updatedAt:   string;
}

export interface LibraryRecord {
  id:          string;
  code:        string;    // short code -> /lib/<code>
  title:       string;
  bundleIds:   string[];
  manageToken: string;
  createdAt:   string;
  updatedAt:   string;
}

interface DbState {
  files:     Record<string, FileRecord>;
  bundles:   Record<string, BundleRecord>;
  libraries: Record<string, LibraryRecord>;
}

const DATA_DIR = process.env.DIGIGROUND_DATA_DIR
  ? path.resolve(process.env.DIGIGROUND_DATA_DIR)
  : path.join(process.cwd(), 'data');

const DB_FILE = path.join(DATA_DIR, 'db.json');

function load(): DbState {
  try {
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
  } catch {
    return { files: {}, bundles: {}, libraries: {} };
  }
}

let state = load();
if (!state.libraries) state.libraries = {};

export function saveDb(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const tmp = DB_FILE + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(state));
  fs.renameSync(tmp, DB_FILE);
}

export const db = {
  get files()     { return state.files; },
  get bundles()   { return state.bundles; },
  get libraries() { return state.libraries; },
};
