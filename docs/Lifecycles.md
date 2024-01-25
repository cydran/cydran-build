## Lifecycles

### start

Starts watches for TypeScript sources and CSS and dynamically generates them when a change is detected.  This output is then served via a development server local to the developers machine.

- TODO implement

### build

- Runs clean lifecycle
- Runs linting
- Transpiles production code
- Aggregates d.ts files
- Aggregates production code
- Minifies production code
- Copies static assets
- Transpiles CSS
- Creates TypeDoc HTML
- Create dist folder
- Copies results to dist folder

### clean

Removes ephemeral files from project and the dist folder.

- Delete work folder
- Delete dist folder

### test

Prepares for and runs unit and integration tests.

- Runs clean lifecycle
- Transpiles unit tests
- Runs test framework for unit tests
- Runs test coverage
- Runs build lifecycle
- Transpiles integration tests
- Runs test framework for integration tests

### eject

Removes all traces of the cydran-build infrastructure and migrates the project to a stand alone project.

- TODO implement

### help

Provides online help

- Displays help message