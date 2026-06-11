import fs from "fs";
import path from "path";
import crypto from "crypto";

const DB_PATH = path.resolve(process.cwd(), "data/users.json");

type User = { id: string; email: string; passwordHash: string };
type DB = { users: User[] };

function readDB(): DB {
  try {
    return JSON.parse(fs.readFileSync(DB_PATH, "utf-8"));
  } catch {
    return { users: [] };
  }
}

function writeDB(db: DB) {
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));
}

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export function createUser(email: string, password: string): User {
  const db = readDB();
  if (db.users.find((u) => u.email === email)) {
    throw new Error("Email already in use");
  }
  const user: User = {
    id: crypto.randomUUID(),
    email,
    passwordHash: hashPassword(password),
  };
  db.users.push(user);
  writeDB(db);
  return user;
}

export function verifyUser(email: string, password: string): User {
  const db = readDB();
  const user = db.users.find(
    (u) => u.email === email && u.passwordHash === hashPassword(password)
  );
  if (!user) throw new Error("Invalid email or password");
  return user;
}

export function getUserById(id: string): User | null {
  return readDB().users.find((u) => u.id === id) ?? null;
}
