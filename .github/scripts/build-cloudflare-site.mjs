import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const outputDirectory = join(repoRoot, 'dist');
const supabaseUrl = process.env.SUPABASE_URL?.trim();
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY?.trim();

if (!supabaseUrl || !/^https:\/\/[^/]+/.test(supabaseUrl)) {
  throw new Error('SUPABASE_URL must be an HTTPS Supabase project URL.');
}
if (!supabaseAnonKey) {
  throw new Error('SUPABASE_ANON_KEY must be the public Supabase anon/publishable key.');
}
if (supabaseAnonKey.startsWith('sb_secret_')) {
  throw new Error('Refusing to expose a Supabase secret/service-role key in the website bundle.');
}
const jwtPayload = supabaseAnonKey.split('.')[1];
if (jwtPayload) {
  const claims = JSON.parse(Buffer.from(jwtPayload.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8'));
  if (claims.role === 'service_role') {
    throw new Error('Refusing to expose a Supabase service-role key in the website bundle.');
  }
}

const source = await readFile(join(repoRoot, 'index.html'), 'utf8');
const configured = source
  .replace('__SUPABASE_URL_JSON__', JSON.stringify(supabaseUrl.replace(/\/+$/, '')))
  .replace('__SUPABASE_ANON_KEY_JSON__', JSON.stringify(supabaseAnonKey));

if (configured.includes('__SUPABASE_URL_JSON__') || configured.includes('__SUPABASE_ANON_KEY_JSON__')) {
  throw new Error('Supabase placeholders were not found in index.html.');
}

await mkdir(join(outputDirectory, 'apk'), { recursive: true });
await mkdir(join(outputDirectory, 'icons'), { recursive: true });
await writeFile(join(outputDirectory, 'index.html'), configured);
await copyFile(join(repoRoot, 'apk', 'scalpin.apk'), join(outputDirectory, 'apk', 'scalpin.apk'));
for (const file of ['manifest.webmanifest', 'pwa.js', 'sw.js']) {
  await copyFile(join(repoRoot, file), join(outputDirectory, file));
}
for (const size of [180, 192, 512]) {
  await copyFile(
    join(repoRoot, 'icons', `pwa-${size}.png`),
    join(outputDirectory, 'icons', `pwa-${size}.png`),
  );
}
