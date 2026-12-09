import fs from "node:fs";
import module from "node:module";
import path from "path";
import { fileURLToPath, pathToFileURL } from "node:url";

// Makes every "typescript" import or require in this process load the tool's own TypeScript (#30). npm may place a
// tool dependency that looks up "typescript" itself (dts-bundle-generator, ts-api-utils) next to a package's own
// TypeScript, which can be a version the dependency can't use, such as TypeScript 7 with no JavaScript API. Imported
// first by the CLI entry, so the hook is in place before any task module loads.

interface ResolveContext {
	conditions: string[];
	parentURL?: string;
}

interface ResolveResult {
	url: string;
	format?: string | null;
	shortCircuit?: boolean;
}

type NextResolve = (specifier: string, context: ResolveContext) => ResolveResult;

interface ModuleWithHooks {
	registerHooks?(hooks: {
		resolve: (specifier: string, context: ResolveContext, nextResolve: NextResolve) => ResolveResult;
	}): unknown;
}

const TOOL_ROOT: string = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const toolRequire: NodeJS.Require = module.createRequire(path.join(TOOL_ROOT, "package.json"));

// Resolved before the hook is registered.
const OWN_TYPESCRIPT_DIR: string = path.dirname(toolRequire.resolve("typescript/package.json"));
const OWN_TYPESCRIPT_MAIN: string = toolRequire.resolve("typescript");
const FOREIGN_TYPESCRIPT_FILE: RegExp = /^(.*[\\/]node_modules[\\/]typescript)[\\/](.+)$/;

// Set while the hook resolves from the tool's directory: that require.resolve passes through the hooks again and must
// get Node's own resolution.
let resolvingOwn: boolean = false;

function isTypeScript(specifier: string): boolean {
	return specifier === "typescript" || specifier.startsWith("typescript/");
}

// A file inside another TypeScript package maps to the same file in the tool's TypeScript if it exists there, else to
// the tool's TypeScript entry (TypeScript 7's entry, lib/version.cjs, doesn't exist in 5.x). Returns null for any other
// file. Needed because some callers resolve "typescript" without this hook and require the absolute path they got:
// ts-jest calls require.resolve with a paths option, which Node 22 doesn't pass through resolve hooks.
function ownTypeScriptFor(url: string): string {
	let result: string = null;
	const match: RegExpMatchArray = url.startsWith("file:") ? fileURLToPath(url).match(FOREIGN_TYPESCRIPT_FILE) : null;

	if (match !== null && path.resolve(match[1]) !== OWN_TYPESCRIPT_DIR) {
		const sameFile: string = path.join(OWN_TYPESCRIPT_DIR, match[2]);
		result = pathToFileURL(fs.existsSync(sameFile) ? sameFile : OWN_TYPESCRIPT_MAIN).href;
	}

	return result;
}

function resolveOwnTypeScript(specifier: string, context: ResolveContext, nextResolve: NextResolve): ResolveResult {
	let result: ResolveResult = null;

	if (isTypeScript(specifier) && !resolvingOwn) {
		resolvingOwn = true;

		try {
			result = { url: pathToFileURL(toolRequire.resolve(specifier)).href, shortCircuit: true };
		} finally {
			resolvingOwn = false;
		}
	} else {
		result = nextResolve(specifier, context);
		const redirected: string = ownTypeScriptFor(result.url);

		if (redirected !== null) {
			result = { url: redirected, shortCircuit: true };
		}
	}

	return result;
}

// module.registerHooks exists from Node 22.15. Without it the dependencies resolve as npm placed them, which only fails
// next to a TypeScript they can't use.
const hookable: ModuleWithHooks = module as unknown as ModuleWithHooks;

if (typeof hookable.registerHooks === "function") {
	hookable.registerHooks({ resolve: resolveOwnTypeScript });
}

export { TOOL_ROOT };
