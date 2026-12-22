ENV['APP_ENV'] = 'test'

require 'json'
require 'minitest/autorun'
require 'rack/test'
require_relative '../app'

class VizardTest < Minitest::Test
  include Rack::Test::Methods

  def app
    Vizard
  end

  def test_home_page_renders_the_chart_page
    get '/'

    assert last_response.ok?
    body = last_response.body
    assert_includes body, '<title>DataVizard</title>'
    assert_includes body, 'id="chart"'
    assert_includes body, 'id="source-notice"'
    assert_includes body, 'src="/vendor/d3/d3.min.js"'
    assert_includes body, 'src="/javascripts/app.js"'
    assert_includes body, 'src="http://placehold.it/50x50"'
  end

  def test_styles_are_compiled_from_scss
    get '/stylesheets/styles.css'

    assert last_response.ok?
    assert_match %r{text/css}, last_response.content_type
    assert_match(/\.title\s*\{\s*padding:\s*10px;/, last_response.body)
  end

  def test_unknown_stylesheet_is_not_found
    get '/stylesheets/missing.css'

    assert_equal 404, last_response.status
  end

  def test_sample_data_is_served_as_json
    get '/data/billionaires.json'

    assert last_response.ok?
    data = JSON.parse(last_response.body)
    assert_equal 1, data.first['rank']
    assert(data.all? { |d| d['name'] && d['networth'] && d['country'] && d['image'] })
  end
end
