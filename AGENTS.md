# data_vizard

DataVizard draws JSON data with d3.js: the Forbes billionaires list as a bubble
chart (further right is a larger net worth, further down is older, hover for
the person). The data loads in the browser from an APIfy API (`billionaires`).
Sinatra on Ruby 4.0 with TypeScript in the browser. One of the APIfy apps
(github.com/apifyapps). The APIfy host (apify.heroku.com) is offline, so use
`/?source=mock` when running or testing.

## Commands

```sh
bundle install && npm install
npm run build          # src/*.ts -> public/javascripts, jQuery, d3 and Bootstrap -> public/vendor
bundle exec rackup     # http://localhost:9292/?source=mock
bundle exec rake test  # routes, markup, SCSS and the sample data file
npm test               # chart helpers in src/billionaires.ts and the sample data
npm run typecheck
```

## Layout

- `app.rb`, `config.rb`, `config.ru`: the Sinatra app
- `src/billionaires.ts`: chart helpers; `src/app.ts`: draws the chart with d3
- `public/data/billionaires.json`: made-up sample data (fictional people, APIfy's shape), used only with `?source=mock`
- `views/`: Haml templates; `public/stylesheets/sass/`: SCSS compiled on request with `sass-embedded`
- `scripts/copy-vendor.ts`: copies browser libraries into `public/vendor`

## Conventions

- `public/javascripts/` and `public/vendor/` are build output; never commit them.
- Keep the sample data in the APIfy shape (`rank`, `name`, `country`, `networth` such as `"$69 B"`, `age`, optional `image`).

<!-- agentic-engineering:skills:start (managed by apify-commons/agentic-engineering-setup.sh) -->
## Agent skills

Skills live in `.agents/skills`, and `.claude/skills` is a symlink to it.
`.agents/skills.yaml` lists them: the pstack skills (start with `poteto-mode`,
which picks the right workflow for a task), the `pdlc-*` product development
skills, and `ponytail-review` for reviewing a change before a PR.

The skills come from git repos pinned as submodules in `.agents/skills-repos`,
which `git clone --recurse-submodules` leaves out. After cloning, and after editing `.agents/skills.yaml`, run
`.agents/install-skills.sh`. Don't edit files under `.agents/skills-repos`:
change a source's `ref` in `.agents/skills.yaml` instead. A skill made for this
repo alone goes in `.agents/skills/<name>/SKILL.md` as a normal folder.
Skills that need per-repo settings (the `pdlc-*` skills) keep them under
`config:` in `.agents/skills.yaml`, which is committed.
<!-- agentic-engineering:skills:end -->
