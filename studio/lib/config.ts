import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export const STUDIO = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const ROOT = resolve(STUDIO, '..');
export const DOCS = join(ROOT, 'docs');
export const OUT = join(STUDIO, 'out');
export const VIDEOS = join(STUDIO, 'videos');

export interface RecConfig {
  adminBase: string;
  siteBase: string;
  storageState: string;
  privacy: string[];
  envFile?: string;
  tts: { voice: string; rate: string; bin: string };
}

/** studio/rec.config.json, overlaid with the coordinator's env file (same keys) and REC_* env vars. */
export function loadConfig(): RecConfig {
  const base = JSON.parse(readFileSync(join(STUDIO, 'rec.config.json'), 'utf8')) as RecConfig;
  const cfg: RecConfig = { ...base, privacy: [...(base.privacy ?? [])], tts: { ...base.tts } };
  if (cfg.envFile && existsSync(cfg.envFile)) {
    try {
      const env = JSON.parse(readFileSync(cfg.envFile, 'utf8')) as Partial<RecConfig>;
      for (const key of ['adminBase', 'siteBase', 'storageState'] as const) if (env[key]) cfg[key] = env[key]!;
      if (Array.isArray(env.privacy)) cfg.privacy = [...new Set([...cfg.privacy, ...env.privacy])];
      if (env.tts) cfg.tts = { ...cfg.tts, ...env.tts };
    } catch (e) {
      console.warn(`! Could not read ${cfg.envFile}: ${(e as Error).message}`);
    }
  }
  if (process.env.REC_ADMIN_BASE) cfg.adminBase = process.env.REC_ADMIN_BASE;
  if (process.env.REC_SITE_BASE) cfg.siteBase = process.env.REC_SITE_BASE;
  if (process.env.REC_STORAGE_STATE) cfg.storageState = process.env.REC_STORAGE_STATE;
  cfg.privacy = cfg.privacy.filter((s) => typeof s === 'string' && s.trim().length > 2);
  return cfg;
}

export interface VideoFolder {
  id: string;
  dir: string;
  script: string;
}

/** Finds studio/videos/<id>-<slug>/script.ts (or _exemplo) by the id declared in the script folder name. */
export function findVideoFolder(id: string): VideoFolder {
  const want = id.trim();
  for (const name of readdirSync(VIDEOS)) {
    const dir = join(VIDEOS, name);
    const script = join(dir, 'script.ts');
    if (!existsSync(script)) continue;
    const folderId = name.startsWith('_') ? name.slice(1) : name.split('-')[0];
    if (folderId === want || name === want) return { id: folderId, dir, script };
  }
  throw new Error(`No studio/videos/${want}-<slug>/script.ts found`);
}

export function outDir(id: string) {
  return join(OUT, id);
}

export interface CurriculumVideo {
  id: string;
  title: string;
  phaseA?: boolean;
}
export interface CurriculumModule {
  number: string;
  title: string;
  intro?: string;
  videos: CurriculumVideo[];
}
export interface Curriculum {
  title: string;
  phaseA: string[];
  modules: CurriculumModule[];
}

export function loadCurriculum(): Curriculum {
  return JSON.parse(readFileSync(join(STUDIO, 'curriculum.json'), 'utf8')) as Curriculum;
}

/** Module and next video for an id (in curriculum order). */
export function curriculumInfo(id: string) {
  const cur = loadCurriculum();
  const flat = cur.modules.flatMap((m) => m.videos.map((v) => ({ ...v, module: m })));
  const i = flat.findIndex((v) => v.id === id);
  if (i < 0) return undefined;
  const here = flat[i];
  const next = flat[i + 1];
  return { video: here, module: here.module, next: next ? { id: next.id, title: next.title } : undefined };
}
