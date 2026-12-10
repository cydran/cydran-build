// Checks that every dependency and devDependency in package.json is an exact version. A package that installs the tool
// from npm resolves a range fresh, so a range would give it other versions than the ones the tool is tested with (#33).
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const EXACT = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?$/;
const SECTIONS = ["dependencies", "devDependencies"];

const packageJson = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf8"));
const problems = [];
let count = 0;

for (const section of SECTIONS) {
	for (const [name, version] of Object.entries(packageJson[section] ?? {})) {
		count++;

		if (!EXACT.test(version)) {
			problems.push(`${section} ${name}: ${version} is not an exact version`);
		}
	}
}

if (problems.length > 0) {
	console.error(problems.join("\n"));
	console.error(`\n${problems.length} of ${count} dependencies are not exact versions. Use exact versions (x.y.z).`);
	process.exitCode = 1;
} else {
	console.log(`All ${count} dependencies are exact versions.`);
}
