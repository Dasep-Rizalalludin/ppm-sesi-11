import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

async function getDB() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("databaseName");
  }
  return db;
}

export type Todo = {
  id?: number;
  text: string;
  done: number;       
  created_at?: string;
  completed_at?: string | null;
};

/** Create table */
export async function initDB(): Promise<void> {
  const db = await getDB();

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now')),
      completed_at DATETIME
    );
  `);

  // If older DB exists without the column, add it.
  const info = await db.getAllAsync<any>("PRAGMA table_info('todos');");
  const hasCompleted = info.some((c: any) => c.name === 'completed_at');
  if (!hasCompleted) {
    await db.execAsync(`ALTER TABLE todos ADD COLUMN completed_at DATETIME;`);
  }
}

/** Get all todos */
export async function getTodos(status: 'all' | 'done' | 'not_done' = 'all'): Promise<Todo[]> {
  const db = await getDB();
  let sql = 'SELECT * FROM todos';
  if (status === 'done') sql += " WHERE done = 1";
  else if (status === 'not_done') sql += " WHERE done = 0";
  sql += ' ORDER BY id DESC;';
  const rows = await db.getAllAsync<Todo>(sql);
  return rows;
}

/** Insert todo */
export async function addTodo(text: string): Promise<number> {
  const db = await getDB();

  const result = await db.runAsync(
    "INSERT INTO todos (text, done, completed_at) VALUES (?, 0, NULL);",
    [text]
  );

  return result.lastInsertRowId ?? 0;
}

/** Update todo */
export async function updateTodo(
  id: number,
  fields: { text?: string; done?: number; completedAt?: string | null }
): Promise<void> {
  const db = await getDB();

  const sets: string[] = [];
  const params: any[] = [];

  if (fields.text !== undefined) {
    sets.push("text = ?");
    params.push(fields.text);
  }

  if (fields.done !== undefined) {
    sets.push("done = ?");
    params.push(fields.done);

    if (fields.done === 1) {
      sets.push("completed_at = datetime('now')");
    } else {
      sets.push("completed_at = NULL");
    }
  } else if (fields.completedAt !== undefined) {
    sets.push("completed_at = ?");
    params.push(fields.completedAt);
  }

  if (sets.length === 0) return;

  params.push(id);

  await db.runAsync(
    `UPDATE todos SET ${sets.join(", ")} WHERE id = ?;`,
    params
  );
}

/** Delete todo */
export async function deleteTodo(id: number): Promise<void> {
  const db = await getDB();
  await db.runAsync("DELETE FROM todos WHERE id = ?;", [id]);
}

export default {
  initDB,
  getTodos,
  addTodo,
  updateTodo,
  deleteTodo,
};
