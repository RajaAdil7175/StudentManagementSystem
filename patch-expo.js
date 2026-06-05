const fs = require("fs");
const path = require("path");

const file = path.join(
  __dirname,
  "..",
  "frontend",
  "StudentApp",
  "node_modules",
  "@expo",
  "cli",
  "build",
  "src",
  "start",
  "server",
  "metro",
  "externals.js"
);

console.log("Locating file:", file);

if (fs.existsSync(file)) {
  let content = fs.readFileSync(file, "utf8");
  const target = "for (const moduleId of NODE_STDLIB_MODULES){";
  const replacement = "for (const moduleId of NODE_STDLIB_MODULES){\n        if (moduleId.includes(':')) continue;";
  
  if (content.includes(target)) {
    if (!content.includes("moduleId.includes(':')")) {
      content = content.replace(target, replacement);
      fs.writeFileSync(file, content, "utf8");
      console.log("✅ Successfully patched Expo CLI for Windows compatibility!");
    } else {
      console.log("ℹ️ Expo CLI is already patched.");
    }
  } else {
    console.error("❌ Target string not found in file.");
  }
} else {
  console.error("❌ Expo CLI file does not exist at:", file);
}
