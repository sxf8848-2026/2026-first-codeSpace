import { copyFile, mkdir, readdir, rm, stat } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const dataDir = process.env.TODO_DATA_DIR ? resolve(process.env.TODO_DATA_DIR) : join(rootDir, "todo-data");
const backupDir = process.env.TODO_BACKUP_DIR ? resolve(process.env.TODO_BACKUP_DIR) : join(rootDir, "backups");
const keep = Math.max(1, Number(process.env.TODO_BACKUP_KEEP || 14));
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const targetDir = join(backupDir, stamp);

await mkdir(targetDir, { recursive: true });
for (const fileName of ["todos.json", "prefs.json"]) {
  await copyFile(join(dataDir, fileName), join(targetDir, fileName));
}

const entries = await readdir(backupDir, { withFileTypes: true });
const backups = await Promise.all(entries
  .filter((entry) => entry.isDirectory())
  .map(async (entry) => ({ name: entry.name, mtime: (await stat(join(backupDir, entry.name))).mtimeMs })));
backups.sort((left, right) => right.mtime - left.mtime);
for (const backup of backups.slice(keep)) {
  await rm(join(backupDir, backup.name), { recursive: true, force: true });
}

console.log(`已创建备份：${targetDir}`);
