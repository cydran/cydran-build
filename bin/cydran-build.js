#!/usr/bin/env node

const path = require("path");
const fs = require("fs");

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

const sections = ["start","build", "clean", "test", "eject", "help", "common"];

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
	const result = {};

	sections.forEach((value, index) => {
		result[value] = merge([defaultConfig[value], packageJsonConfig[value]]);
	});

	return result;
}

function separator() {
	console.log("------------------------------------------------------------------------------");
}

function blankLine() {
	console.log();
}

class AbstractTask {

	constructor(name) {
		this.name = requireNotNull(name, "name");
	}

	getConfig() {
		return this.config;
	}

	setConfig(config) {
		this.config = requireNotNull(config, "config");
	}

	run() {
		separator();
		console.log("Task " + this.name);
		separator();
		blankLine() 
		this.execute();
		blankLine() 
	}

	execute() {
		// Intentionally do nothing by default
	}

	getDistPath() {
		const distPath = path.resolve(this.getConfig().env.rootPath, this.getConfig().common.distDirectory);

		return distPath;
	}

}

class StartTask extends AbstractTask {

	constructor() {
		super("start");
	}

	execute() {
		console.log("Start Task run");
		console.log(this.getConfig());
	}

}

class CleanTask extends AbstractTask {

	constructor() {
		super("clean");
	}

	execute() {
		const distPath = this.getDistPath();
		console.log("Removed: " + distPath);
		fs.rmSync(distPath, { recursive: true, force: true});
	}

}

class BuildTask extends AbstractTask {

	constructor() {
		super("build");
	}

	execute() {
		const distPath = this.getDistPath();
		console.log("Created: " + distPath);
		fs.mkdirSync(distPath, {recursive: true});
	}

}

class TestTask extends AbstractTask {

	constructor() {
		super("test");
	}

	execute() {
		console.log("test Task run");
	}

}

class EjectTask extends AbstractTask {

	constructor() {
		super("eject");
	}

	execute() {
		console.log("Not yet implemented");

		// TODO - Implement
		// Copy cydran-build.js to [project]/scripts/cydran-build.js
		// Update scripts in package.json
		// Add dev dependencies
		// Run npm install
	}

}

class HelpTask extends AbstractTask {

	constructor() {
		super("help");
	}

	execute() {
		console.log("Help Task run");
	}

}

const tasks = {
	"start": StartTask,
	"build": BuildTask,
	"clean": CleanTask,
	"test": TestTask,
	"eject": EjectTask,
	"help": HelpTask
};

let taskClass = HelpTask;
const taskName = process.argv.length == 3 ? process.argv[2] : "help";

if (tasks[taskName]) {
	taskClass = tasks[taskName];
}

const config = loadConfig();

const task = new taskClass();

task.setConfig({
	task: config[taskName],
	common: config.common,
	env: {
		rootPath: rootPath
	}
});

task.run();
