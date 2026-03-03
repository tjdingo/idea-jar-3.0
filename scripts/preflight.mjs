import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const envPath = path.join(projectRoot, ".env.local");

const requiredKeys = [
  "NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY",
  "CLERK_SECRET_KEY",
  "DATABASE_URL",
  "OPENAI_API_KEY",
  "BLOB_READ_WRITE_TOKEN",
];

function parseEnvFile(content) {
  const map = new Map();
  for (const line of content.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    const value = trimmed.slice(eq + 1).trim();
    map.set(key, value);
  }
  return map;
}

if (!fs.existsSync(envPath)) {
  console.log("Preflight check: FAILED");
  console.log("");
  console.log("I could not find .env.local");
  console.log("Create it by running:");
  console.log("  cp .env.example .env.local");
  process.exit(1);
}

const envContent = fs.readFileSync(envPath, "utf8");
const envMap = parseEnvFile(envContent);

const missing = requiredKeys.filter((key) => {
  const value = envMap.get(key);
  return !value || value.includes("your_key") || value.includes("sk-") === false && key === "OPENAI_API_KEY";
});

if (missing.length > 0) {
  console.log("Preflight check: INCOMPLETE");
  console.log("");
  console.log("Please fill these values in .env.local:");
  for (const key of missing) {
    console.log(`- ${key}`);
  }
  process.exit(1);
}

console.log("Preflight check: OK");
console.log("Your required .env.local values appear to be set.");
