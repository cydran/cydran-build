# Changelog

## [0.1.0](https://github.com/cydran/cydran-build/releases/tag/v0.1.0) (unreleased)

In development on `release/0.1.0`. So far 1 pull request, closing 1 issue.

The first release from this repository. `@cydran/build` was developed in the Cydran monorepo as `packages/build` and not published; this release is that tool as of cydran/cydran@2a52d97, unchanged except for its package metadata.

### Build and CI

- **The tool moves here from cydran/cydran** ([#4](https://github.com/cydran/cydran-build/issues/4), PR [#14](https://github.com/cydran/cydran-build/pull/14)). The repository's old copy is replaced by `packages/build` as of cydran/cydran@2a52d97. The package becomes `0.1.0-snapshot`, public and published with public access. CI builds and tests it on Linux, macOS and Windows and checks the packed package in a package set up with `init`. Releases are cut by a dispatched workflow and published to npm from the tag, as in cydran/cydran.

### Issues closed (1)

[#4](https://github.com/cydran/cydran-build/issues/4)
