// Checks the tool as a consumer gets it: packs it, sets up a package outside the checkout that depends on the
// tarball, runs init there, then validate, test, build, docs and clean through the installed CLI. Any failure fails the run.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "cydran-build-check-"));

function run(command, args, cwd) {
	console.log(`\n> ${command} ${args.join(" ")}   (in ${cwd})`);
	const result = spawnSync(command, args, { cwd: cwd, stdio: "inherit", shell: process.platform === "win32" });

	if (result.status !== 0) {
		throw new Error(`${command} ${args.join(" ")} failed with exit code ${result.status}`);
	}
}

function packTool() {
	run("npm", ["pack", "--pack-destination", WORK], ROOT);
	const tarballs = fs.readdirSync(WORK).filter((name) => name.endsWith(".tgz"));

	if (tarballs.length !== 1) {
		throw new Error(`expected one tarball in ${WORK}, found ${tarballs.length}`);
	}

	return tarballs[0];
}

// Each package gets the tarball; the second also has its own TypeScript 7, whose package has no JavaScript API, so the
// tool's dependencies must still load the tool's own TypeScript there (#30).
const PACKAGES = [
	{ name: "check-package", devDependencies: {} },
	{ name: "check-package-typescript-7", devDependencies: { typescript: "7.0.2" } }
];

const tarball = packTool();
const cli = ["node_modules/@cydran/build/bin/index.js"];

for (const spec of PACKAGES) {
	const dir = path.join(WORK, spec.name);
	fs.mkdirSync(dir);
	fs.copyFileSync(path.join(WORK, tarball), path.join(dir, tarball));
	fs.writeFileSync(
		path.join(dir, "package.json"),
		JSON.stringify(
			{
				name: spec.name,
				version: "1.0.0",
				license: "MIT",
				devDependencies: { "@cydran/build": `file:${tarball}`, ...spec.devDependencies }
			},
			null,
			2
		) + "\n"
	);

	run("npm", ["install"], dir);
	// --yes keeps the existing devDependency on the tarball, so init's own npm install doesn't need the registry copy.
	run("node", [...cli, "init", "--yes"], dir);

	for (const task of ["validate", "test", "build", "docs", "clean"]) {
		run("node", [...cli, task], dir);
	}
}

console.log(`\nThe packed tool passed init, validate, test, build, docs and clean in ${PACKAGES.map((spec) => spec.name).join(" and ")} under ${WORK}`);
