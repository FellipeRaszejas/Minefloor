// Roda o Maven Wrapper do backend em qualquer sistema (mvnw.cmd no Windows, ./mvnw no resto).
import { spawnSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const apiDir = resolve(dirname(fileURLToPath(import.meta.url)), '../minefloor-backend');
const isWin = process.platform === 'win32';
// Caminho absoluto: alguns Windows não procuram executáveis na pasta atual.
const cmd = isWin ? `"${resolve(apiDir, 'mvnw.cmd')}"` : './mvnw';

const env = { ...process.env };
if (isWin) {
  // No Windows o Java cria um socket interno na pasta TEMP; se o caminho da TEMP for
  // longo demais, o Tomcat não sobe ("Unable to establish loopback connection").
  // Apontamos para uma pasta curta dentro de target/.
  const udsDir = resolve(apiDir, 'target', 'uds');
  mkdirSync(udsDir, { recursive: true });
  env.JDK_JAVA_OPTIONS = `${env.JDK_JAVA_OPTIONS ?? ''} -Djdk.net.unixdomain.tmpdir="${udsDir}"`.trim();
}

const result = spawnSync(cmd, process.argv.slice(2), {
  cwd: apiDir,
  stdio: 'inherit',
  shell: isWin,
  env,
});
process.exit(result.status ?? 1);
