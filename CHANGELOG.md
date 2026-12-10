# Changelog

## [0.5.0](https://github.com/cydran/cydran-build/compare/v0.4.0...v0.5.0) (unreleased)

In development on `release/0.5.0`. No pull requests have been merged yet.

## [0.4.0](https://github.com/cydran/cydran-build/compare/v0.3.0...v0.4.0) (2026-12-10 UTC)

1 pull request, closing 1 issue.

### Fixes

- **ESLint no longer reports false errors when the tool is installed from npm** ([#33](https://github.com/cydran/cydran-build/issues/33), PR [#34](https://github.com/cydran/cydran-build/pull/34)). Two of the tool's ESLint packages were declared as version ranges, so a package installing the tool got newer versions of them next to an older plugin, and the mix reported false errors. All of the tool's dependencies are now exact versions, and CI fails if one isn't.

### Issues closed (1)

[#33](https://github.com/cydran/cydran-build/issues/33)

## [0.3.0](https://github.com/cydran/cydran-build/compare/v0.2.0...v0.3.0) (2026-12-09 UTC)

1 pull request, closing 1 issue.

### Fixes

- **The tool works next to a package's own TypeScript 7** ([#30](https://github.com/cydran/cydran-build/issues/30), PR [#31](https://github.com/cydran/cydran-build/pull/31)). In a package with its own TypeScript 7, every task failed, `clean` included, because some of the tool's dependencies loaded that TypeScript, which has no JavaScript API. The tool now makes its dependencies load its own TypeScript. CI checks the packed tool in a package with TypeScript 7 as well.

### Issues closed (1)

[#30](https://github.com/cydran/cydran-build/issues/30)

## [0.2.0](https://github.com/cydran/cydran-build/compare/v0.1.0...v0.2.0) (2026-12-09 UTC)

1 pull request, closing 1 issue.

### Build and CI

- **Releases are published to npm with trusted publishing** ([#24](https://github.com/cydran/cydran-build/issues/24), PR [#25](https://github.com/cydran/cydran-build/pull/25)). The Deploy release workflow publishes with a short-lived token from GitHub instead of a stored npm token, and npm adds a provenance statement to each release.

### Issues closed (1)

[#24](https://github.com/cydran/cydran-build/issues/24)

## [0.1.0](https://github.com/cydran/cydran-build/releases/tag/v0.1.0) (2026-12-09 UTC)

1 pull request, closing 1 issue.

The first release from this repository. `@cydran/build` was developed in the Cydran monorepo as `packages/build` and not published; this release is that tool as of cydran/cydran@2a52d97, unchanged except for its package metadata.

### Build and CI

- **The tool moves here from cydran/cydran** ([#4](https://github.com/cydran/cydran-build/issues/4), PR [#14](https://github.com/cydran/cydran-build/pull/14)). The repository's old copy is replaced by `packages/build` as of cydran/cydran@2a52d97. The package becomes `0.1.0-snapshot`, public and published with public access. CI builds and tests it on Linux, macOS and Windows and checks the packed package in a package set up with `init`. Releases are cut by a dispatched workflow and published to npm from the tag, as in cydran/cydran.

### Issues closed (1)

[#4](https://github.com/cydran/cydran-build/issues/4)
