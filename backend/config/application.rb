require_relative "boot"

require "rails"
require "active_record/railtie"
require "action_controller/railtie"
require "action_view/railtie"
require "rails/test_unit/railtie"

Bundler.require(*Rails.groups)

module Stackwright
  class Application < Rails::Application
    config.load_defaults 8.1
    config.time_zone = "UTC"
    config.active_record.schema_format = :ruby

    configured_hosts = ENV.fetch("APP_ALLOWED_HOSTS", "").split(",").map(&:strip)
    config.hosts = [ "localhost", "127.0.0.1", "[::1]", *configured_hosts.reject(&:empty?) ]
  end
end
