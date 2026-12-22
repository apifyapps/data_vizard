# DataVizard

DataVizard is a tool for visualization of JSON data using d3.js. It draws the
Forbes billionaires list as a bubble chart: further right means a larger net
worth, further down means older, and hovering a bubble shows the person.

## Data sources

The chart loads its data in the browser from the APIfy billionaires API
(`http://apify.heroku.com/api/billionaires.json`, resource
`4feb6e3b20612e0001000004`). That host no longer resolves, so when the request
times out the page shows sample data from `public/data/billionaires.json`
instead, with a notice saying so. Open `/?source=mock` to use the sample data
straight away.

The sample data is made up: the people in it are fictional, and only the shape
of each entry (`rank`, `name`, `country`, `networth` such as `"$69 B"`, `age`,
optional `image`) matches the APIfy response.

## Requirements

- Ruby 4.0 (see `.ruby-version`) and Bundler
- Node.js 22.18 or later (runs the TypeScript build script without a compile step)

## Run it

```sh
bundle install
npm install
npm run build        # compiles src/*.ts to public/javascripts and copies jQuery, d3 and Bootstrap to public/vendor
bundle exec rackup   # serves the app on http://localhost:9292
```

`public/javascripts/` and `public/vendor/` are build output and are not committed,
so run `npm run build` before starting the app and after changing anything in `src/`.

## Tests

```sh
bundle exec rake test   # Sinatra routes, page markup, SCSS and the sample data file
npm test                # chart helpers in src/billionaires.ts and the sample data
npm run typecheck       # strict type check of the app, tests and build script
```

## Layout

- `app.rb`, `config.rb`, `config.ru`: the Sinatra app
- `views/`: Haml templates
- `public/stylesheets/sass/`: SCSS, compiled on request with Dart Sass (`sass-embedded`)
- `public/data/billionaires.json`: sample data used when the APIfy source is unreachable
- `src/`: TypeScript for the page (`billionaires.ts` holds the logic, `app.ts` draws the chart with d3)
- `scripts/copy-vendor.ts`: copies browser libraries from `node_modules` into `public/vendor`
