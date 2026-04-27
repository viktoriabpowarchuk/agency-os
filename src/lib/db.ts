import fs from 'fs/promises';
import path from 'path';

const dbPath = path.join(process.cwd(), 'src/data/db.json');

// Fila de escrita simples para evitar corrupção no Windows
let writePromise: Promise<void> = Promise.resolve();

export async function readDB() {
  try {
    const data = await fs.readFile(dbPath, 'utf8');
    return JSON.parse(data);
  } catch (error) {
    console.error("Erro ao ler DB, retornando vazio:", error);
    return { squads: [], clientSquads: {}, clientStatuses: {}, collaborators: [] };
  }
}

export async function writeDB(data: any) {
  // Enfileira a escrita
  writePromise = writePromise.then(async () => {
    try {
      const jsonData = JSON.stringify(data, null, 2);
      await fs.writeFile(dbPath, jsonData, 'utf8');
      console.log(`[DB] Escrita realizada com sucesso em ${new Date().toISOString()}`);
    } catch (error) {
      console.error("[DB] Erro crítico na escrita:", error);
    }
  });
  return writePromise;
}
