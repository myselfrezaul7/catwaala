import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const errors = [];
const warnings = [];

function rel(p) {
    return path.relative(ROOT, p).replace(/\\/g, "/");
}

function readText(relPath) {
    const full = path.resolve(ROOT, relPath);
    if (!fs.existsSync(full)) return null;
    return fs.readFileSync(full, "utf8");
}

function listFilesRecursive(dirRel, extSet) {
    const start = path.resolve(ROOT, dirRel);
    if (!fs.existsSync(start)) return [];
    const results = [];
    const stack = [start];
    while (stack.length > 0) {
        const current = stack.pop();
        for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
            const full = path.join(current, entry.name);
            if (entry.isDirectory()) {
                stack.push(full);
            } else if (!extSet || extSet.has(path.extname(entry.name).toLowerCase())) {
                results.push(rel(full));
            }
        }
    }
    return results.sort();
}

// =========================================================
// CHECK 1: Layer 1 Token Budget & Thin Shims
// =========================================================
const AGENTS_MAX_LINES = 120;
const AGENTS_MAX_BYTES = 6500;
const SHIM_MAX_LINES = 25;

const agentsContent = readText("AGENTS.md");
let agentsLines = 0;
let agentsBytes = 0;

if (!agentsContent) {
    errors.push("Missing Layer 1 root router: AGENTS.md");
} else {
    agentsLines = agentsContent.split(/\r?\n/).length;
    agentsBytes = Buffer.byteLength(agentsContent, "utf8");
    if (agentsLines > AGENTS_MAX_LINES) {
        errors.push(`AGENTS.md exceeds ${AGENTS_MAX_LINES} lines (${agentsLines} lines). Move detail to Layer 2/3.`);
    }
    if (agentsBytes > AGENTS_MAX_BYTES) {
        errors.push(`AGENTS.md exceeds ${AGENTS_MAX_BYTES} bytes (${agentsBytes} bytes). Keep Turn-1 payload minimal.`);
    }
}

const shims = [
    "CLAUDE.md",
    "GEMINI.md",
    ".github/copilot-instructions.md",
    ".cursor/rules/00-core.mdc",
];

for (const shimPath of shims) {
    const content = readText(shimPath);
    if (!content) {
        errors.push(`Missing Layer 1 shim: ${shimPath}`);
        continue;
    }
    const lineCount = content.split(/\r?\n/).length;
    if (lineCount > SHIM_MAX_LINES) {
        errors.push(`Shim ${shimPath} exceeds ${SHIM_MAX_LINES} lines (${lineCount} lines). Keep shims ultra-thin.`);
    }
    if (!content.includes("AGENTS.md")) {
        errors.push(`Shim ${shimPath} must reference canonical AGENTS.md.`);
    }
}

// =========================================================
// CHECK 2: Required 5-Layer Inventory
// =========================================================
const requiredContextFiles = [
    // Layer 2
    "src/app/AGENTS.md",
    "src/components/AGENTS.md",
    "src/services/AGENTS.md",
    // Layer 3
    "docs/context/architecture.md",
    "docs/context/firebase-and-security.md",
    "docs/context/ui-and-performance.md",
    "docs/context/vet-directory.md",
    // Layer 4
    ".agents/skills/add-feature-route/SKILL.md",
    ".agents/skills/update-vet-directory/SKILL.md",
    ".agents/skills/release-and-verify/SKILL.md",
    ".cursor/rules/10-services.mdc",
    ".cursor/rules/20-ui-performance.mdc",
    ".cursor/rules/30-vet-directory.mdc",
    // Layer 5
    "scripts/check-context.mjs",
    ".githooks/pre-commit",
    ".github/workflows/context-freshness.yml",
];

for (const file of requiredContextFiles) {
    const content = readText(file);
    if (!content || content.trim().length === 0) {
        errors.push(`Missing or empty context file: ${file}`);
    }
}

// =========================================================
// CHECK 3: Dead Repo Paths & Broken Relative Links
// =========================================================
const docFiles = Array.from(
    new Set([
        "AGENTS.md",
        "CLAUDE.md",
        "GEMINI.md",
        ".github/copilot-instructions.md",
        ...listFilesRecursive("src", new Set([".md"])).filter((p) => p.endsWith("AGENTS.md")),
        ...listFilesRecursive("docs/context", new Set([".md"])),
        ...listFilesRecursive(".agents/skills", new Set([".md"])),
        ...listFilesRecursive(".cursor/rules", new Set([".mdc", ".md"])),
    ])
);

const ROOT_CONFIG_FILES = new Set([
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    "package.json",
    "next.config.mjs",
    "tailwind.config.ts",
    "tsconfig.json",
    "firestore.rules",
    "storage.rules",
    "firebase.json",
    "vercel.json",
    "PLAN.md",
    "remote_config.json",
    "supabase_schema.sql",
    "supabase_updates.sql",
    "seed.sql",
    ".env.example",
    ".env.local.example",
]);

const PREFIX_RE = /^(?:\.\/)?(src|docs|scripts|public|\.agents|\.agent|\.cursor|\.github|\.githooks)\//;

for (const docRel of docFiles) {
    const raw = readText(docRel);
    if (!raw) continue;

    // Strip fenced code blocks before scanning inline links/paths
    const stripped = raw.replace(/```[\s\S]*?```/g, "");
    const docDir = path.dirname(path.resolve(ROOT, docRel));

    // 3a. Markdown links [label](target)
    const linkRe = /(?<!!)\[[^\]]+\]\(([^)]+)\)/g;
    let match;
    while ((match = linkRe.exec(stripped)) !== null) {
        const target = match[1].trim().split(/\s+/)[0];
        if (
            !target ||
            target.startsWith("#") ||
            target.startsWith("http://") ||
            target.startsWith("https://") ||
            target.startsWith("mailto:") ||
            target.startsWith("tel:")
        ) {
            continue;
        }
        const withoutAnchor = target.split("#")[0];
        if (!withoutAnchor) continue;
        const resolved = path.resolve(docDir, withoutAnchor);
        if (!fs.existsSync(resolved)) {
            errors.push(`Broken relative link in ${docRel}: "${target}" -> ${rel(resolved)} not found`);
        }
    }

    // 3b. Backticked concrete repo paths
    const codeRe = /`([^`\r\n]+)`/g;
    while ((match = codeRe.exec(stripped)) !== null) {
        const token = match[1].trim();
        if (
            !token ||
            token.includes("*") ||
            token.includes("<") ||
            token.includes(">") ||
            token.includes("{") ||
            token.includes("}") ||
            token.includes("$") ||
            token.includes("[") ||
            token.includes("]") ||
            token.includes("...") ||
            token.includes("→") ||
            /\s/.test(token)
        ) {
            continue;
        }

        const cleaned = token.replace(/^\.\//, "").split("#")[0].replace(/:\d+$/, "");
        if (!cleaned) continue;

        const isKnownRootFile = ROOT_CONFIG_FILES.has(cleaned);
        const isRepoPrefixPath = PREFIX_RE.test(cleaned);
        if (!isKnownRootFile && !isRepoPrefixPath) continue;

        // Ignore trailing slash directory hints only if checking dir exists; resolve works for both files & dirs
        const resolved = path.resolve(ROOT, cleaned.replace(/\/+$/, ""));
        if (!fs.existsSync(resolved)) {
            errors.push(`Dead path reference in ${docRel}: \`${token}\` does not exist on disk`);
        }
    }
}

// =========================================================
// CHECK 4: Architectural Drift vs. Live Code
// =========================================================
const servicesAgentDoc = readText("src/services/AGENTS.md") || "";
const archDoc = readText("docs/context/architecture.md") || "";
const appAgentDoc = readText("src/app/AGENTS.md") || "";
const securityDoc = readText("docs/context/firebase-and-security.md") || "";

// 4a. Services inventory check
const serviceFiles = listFilesRecursive("src/services", new Set([".ts"]));
for (const svcPath of serviceFiles) {
    const base = path.basename(svcPath);
    if (!servicesAgentDoc.includes(base) && !archDoc.includes(base)) {
        errors.push(`Service drift: ${svcPath} is not documented in src/services/AGENTS.md or docs/context/architecture.md`);
    }
}

// 4b. App Router routes check
const pageFiles = listFilesRecursive("src/app", new Set([".tsx"])).filter((p) => path.basename(p) === "page.tsx");
for (const pageFile of pageFiles) {
    const routeDir = path.dirname(pageFile).replace(/\\/g, "/");
    let routePath = routeDir.replace(/^src\/app/, "") || "/";
    if (routePath === "/") {
        if (!archDoc.includes("src/app/page.tsx") && !appAgentDoc.includes("`/`")) {
            errors.push(`Route drift: root route (${pageFile}) missing from docs/context/architecture.md`);
        }
        continue;
    }

    const documented =
        archDoc.includes(pageFile) ||
        archDoc.includes(`\`${routePath}\``) ||
        appAgentDoc.includes(pageFile) ||
        appAgentDoc.includes(`\`${routePath}\``);

    if (!documented) {
        errors.push(`Route drift: "${routePath}" (${pageFile}) is missing from docs/context/architecture.md or src/app/AGENTS.md`);
    }
}

// 4c. Firestore collection rules coverage
const firestoreRules = readText("firestore.rules");
if (firestoreRules) {
    const matchRe = /^\s*match\s+\/([a-zA-Z0-9_]+)\/\{/gm;
    let m;
    while ((m = matchRe.exec(firestoreRules)) !== null) {
        const collectionName = m[1];
        if (collectionName === "databases") continue;
        if (!securityDoc.includes(`\`${collectionName}/`) && !securityDoc.includes(`\`${collectionName}\``)) {
            errors.push(
                `Firestore rule drift: collection "${collectionName}" in firestore.rules is not documented in docs/context/firebase-and-security.md`
            );
        }
    }
} else {
    warnings.push("firestore.rules not found; skipped collection check.");
}

// 4d. Vet directory ID uniqueness check
const vetsSource = readText("src/data/vets.ts");
if (vetsSource) {
    const idRe = /^\s*id:\s*(\d+)\s*,/gm;
    const seen = new Set();
    const dupes = [];
    let count = 0;
    let m;
    while ((m = idRe.exec(vetsSource)) !== null) {
        count++;
        const id = m[1];
        if (seen.has(id)) dupes.push(id);
        seen.add(id);
    }
    if (dupes.length > 0) {
        errors.push(`Duplicate vet clinic IDs found in src/data/vets.ts: ${dupes.join(", ")}`);
    }
    if (count < 64) {
        errors.push(`Expected >= 64 clinics across Bangladesh in src/data/vets.ts, found only ${count}.`);
    }
}

// =========================================================
// Output Summary
// =========================================================
const estimatedTokens = Math.ceil(agentsBytes / 4);
console.log("=== Catwaala 5-Layer Context Freshness Check ===");
console.log(`Layer 1 (AGENTS.md): ${agentsLines} lines, ${agentsBytes} bytes (~${estimatedTokens} tokens)`);
console.log(`Checked docs: ${docFiles.length} | Services: ${serviceFiles.length} | Routes: ${pageFiles.length}`);

if (warnings.length > 0) {
    console.warn("\nWarnings:");
    for (const w of warnings) console.warn(`  - ${w}`);
}

if (errors.length > 0) {
    console.error(`\nFAILED with ${errors.length} error(s):`);
    for (const err of errors) console.error(`  ✗ ${err}`);
    process.exit(1);
}

console.log("\n✓ All 5 layers valid, synchronized, and within Turn-1 token budget.");
