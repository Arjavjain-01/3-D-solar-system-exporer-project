# Redis Cache Configuration (Optional - works without Redis)
redis_url = ENV.fetch("REDIS_URL") { "redis://localhost:6379/0" }

begin
  Rails.application.config.cache_store = :redis_cache_store, {
    url: redis_url,
    expires_in: 1.hour,
    namespace: "solar_system_api",
    pool: { size: 5, timeout: 1 },
    error_handler: -> (method:, returning:, exception:) {
      Rails.logger.warn "Redis cache error: #{exception.message}"
    }
  }
rescue => e
  Rails.logger.warn "Redis not available, using memory store: #{e.message}"
  Rails.application.config.cache_store = :memory_store, { size: 64.megabytes }
end
