#!/usr/bin/env node

const path = require("path");
const fs = require("fs");

class StartTask {

	constructor(config) {
		this.config = requireNotNull(config, "config");
	}

	run() {
		console.log("Start Task run");
		console.log(this.config);
	}

}

class CleanTask {

	constructor(config) {
		this.config = requireNotNull(config, "config");
	}

	run() {
		const distPath = path.resolve(this.config.global.rootPath, this.config.common.distDirectory);
		console.log("Would have removed: " + distPath);
		console.log("Clean task ran");
		console.log(this.config);
	}

}

class BuildTask {

	run() {
		console.log("Build Task run");
	}

}

class TestTask {

	run() {
		console.log("test Task run");
	}

}

class EjectTask {

	run() {
		console.log("Not yet implemented");

		// TODO - Implement
		// Copy cydran-build.js to [project]/scripts/cydran-build.js
		// Update scripts in package.json
		// Add dev dependencies
		// Run npm install
	}

}

class HelpTask {

	run() {
		console.log("Help Task run");
	}

}

const defaultConfig = {
	start: {
		port: 8080,
		host: "localhost"
	},
	build: {},
	clean: {},
	test: {},
	help: {},
	common: {
		distDirectory: "dist",
		staticFileExtensions: ["png", "svg", "jpg", "gif"],
		textFileExtensions: ["html", "htm", "md", "txt"]
	}
};

const tasks = {
	"start": StartTask,
	"build": BuildTask,
	"clean": CleanTask,
	"test": TestTask,
	"eject": EjectTask,
	"help": HelpTask
};

const rootPath = process.cwd();

function requireNotNull(value, name) {
	if (value === null || value === undefined) {
		throw new Error(name + " shall not be null");
	}

	return value;
}

function isDefined(value) {
	return value !== null && value !== undefined;
}

function merge(sources) {
	requireNotNull(sources, "sources");

	return overlay({}, sources);
}

function overlay(target, sources) {
	requireNotNull(target, "target");
	requireNotNull(sources, "sources");

	for (const source of sources) {
		if (!isDefined(source)) {
			continue;
		}

		for (const name in source) {
			if (!source.hasOwnProperty(name)) {
				continue;
			}

			if (!isDefined(source[name])) {
				continue;
			}

			target[name] = source[name];
		}
	}

	return target;
}

function loadJson(filePath) {
	const json = fs.readFileSync(filePath);
	const object = JSON.parse(json);
	
	return object;
}

function loadConfig() {
	const packageJsonPath = path.resolve(rootPath, "package.json");
	const packageJson = loadJson(packageJsonPath);
	const packageJsonConfig = packageJson["cydran-build"];

	return {
		start: merge([defaultConfig.start, packageJsonConfig?.start]),
		build: merge([defaultConfig.build, packageJsonConfig?.build]),
		clean: merge([defaultConfig.build, packageJsonConfig?.clean]),
		test: merge([defaultConfig.test, packageJsonConfig?.test]),
		eject: merge([defaultConfig.eject, packageJsonConfig?.eject]),
		help: merge([defaultConfig.help, packageJsonConfig?.help]),
		common: merge([defaultConfig.common, packageJsonConfig?.common])
	};

	return 
}

let taskClass = HelpTask;
const taskName = process.argv.length == 3 ? process.argv[2] : "help";

if (tasks[taskName]) {
	taskClass = tasks[taskName];
}

const config = loadConfig();

const task = new taskClass({
	task: config[taskName],
	common: config.common,
	global: {
		rootPath: rootPath
	}
});

task.run();
