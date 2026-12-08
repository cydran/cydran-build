// Checks the tool as a consumer gets it: packs it, sets up a package outside the checkout that depends on the
// tarball, runs init there, then validate, test, build and clean through the installed CLI. Any failure fails the run.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const WORK = fs.mkdtempSync(path.join(os.tmpdir(), "cydran-build-check-"));
const PACKAGE = path.join(WORK, "check-package");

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

const tarball = packTool();
fs.mkdirSync(PACKAGE);
fs.copyFileSync(path.join(WORK, tarball), path.join(PACKAGE, tarball));
fs.writeFileSync(
	path.join(PACKAGE, "package.json"),
	JSON.stringify(
		{ name: "check-package", version: "1.0.0", license: "MIT", devDependencies: { "@cydran/build": `file:${tarball}` } },
		null,
		2
	) + "\n"
);

const cli = ["node_modules/@cydran/build/bin/index.js"];
run("npm", ["install"], PACKAGE);
// --yes keeps the existing devDependency on the tarball, so init's own npm install doesn't need the registry copy.
run("node", [...cli, "init", "--yes"], PACKAGE);

for (const task of ["validate", "test", "build", "clean"]) {
	run("node", [...cli, task], PACKAGE);
}

console.log(`\nThe packed tool passed init, validate, test, build and clean in ${PACKAGE}`);
