source "https://rubygems.org"

gem "rails", "~> 8.1.3"
# Use sqlite3 for development, postgresql for production
gem "sqlite3", "~> 2.9"
gem "pg", "~> 1.1", group: :production
gem "puma", ">= 5.0"
gem "tzinfo-data", platforms: %i[ windows jruby ]
gem "rack-cors"
gem "redis"
gem "hiredis"
gem "kamal", require: false
gem "thruster", require: false
gem "image_processing", "~> 1.2"

group :development, :test do
  gem "debug", platforms: %i[ mri windows ], require: "debug/prelude"
  gem "bundler-audit", require: false
  gem "brakeman", require: false
  gem "rubocop-rails-omakase", require: false
end
