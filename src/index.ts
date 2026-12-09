#!/usr/bin/env node

// The hook must be registered before any module that may load "typescript" is linked, so the rest of the CLI is loaded
// with a dynamic import after it (#30). A static import would be linked, and its CommonJS dependencies loaded, first.
import "./OwnTypeScript.js";

(async () => {
	await import("./Cli.js");
})();
