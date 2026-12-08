# @cydran/build

Simple Build Orchestration: one command-line tool that validates, formats, tests, builds and documents a TypeScript
library package, configured from a `cydran-build` section in the package's `package.json`. It builds the packages of
[Cydran](https://github.com/cydran/cydran).

## Use

```bash
npm install --save-dev --save-exact @cydran/build
npx @cydran/build help
```

`npx @cydran/build init` sets up the current directory as a package built with the tool. `npx @cydran/build help <task>`
describes a task and its options.

## Develop

```bash
npm ci
npm run build   # compiles the CLI into bin/
npm test
```

## Issues

Report problems at https://github.com/cydran/cydran-build/issues.

## License

MIT, see [LICENSE](LICENSE).
