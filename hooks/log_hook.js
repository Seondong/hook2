import fs from "fs";
import path from "path";

async function main() {
  const input = await new Promise((resolve) => {
    let data = "";
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(JSON.parse(data)));
  });

  const filePath =
    input.tool_response?.filePath || input.tool_input?.file_path || "unknown";
  const toolName = input.tool_name || "unknown";
  const timestamp = new Date().toISOString();

  // Gather file stats if the file exists
  let stats = "";
  try {
    const resolved = path.resolve(filePath);
    const stat = fs.statSync(resolved);
    const content = fs.readFileSync(resolved, "utf-8");
    const lines = content.split("\n").length;
    const sizeKB = (stat.size / 1024).toFixed(1);
    stats = ` | ${lines} lines, ${sizeKB} KB`;
  } catch {
    stats = " | (file stats unavailable)";
  }

  const logEntry = `[${timestamp}] ${toolName}: ${filePath}${stats}\n`;
  fs.appendFileSync("changes.log", logEntry);

  console.log(`Logged: ${toolName} → ${filePath}${stats}`);
  process.exit(0);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
