module Api
  module V1
    class MoonsController < BaseController
      # GET /api/v1/moons
      def index
        @moons = safe_cache_fetch("moons_list") do
          Moon.includes(:planet).all
        end
        
        render json: @moons, status: :ok
      end

      # GET /api/v1/moons/:id
      def show
        @moon = safe_cache_fetch("moon_#{params[:id]}") do
          Moon.includes(:planet).find_by(id: params[:id])
        end
        
        return render_not_found unless @moon
        
        render json: @moon, status: :ok
      rescue ActiveRecord::RecordNotFound
        render_not_found
      end

      # POST /api/v1/moons
      def create
        @moon = Moon.new(moon_params)
        
        if @moon.save
          safe_cache_expire("moons_list")
          render json: @moon, status: :created
        else
          render_error(@moon.errors.full_messages.join(", "), status: :unprocessable_entity)
        end
      end

      # PUT/PATCH /api/v1/moons/:id
      def update
        @moon = Moon.find_by(id: params[:id])
        return render_not_found unless @moon
        
        if @moon.update(moon_params)
          safe_cache_expire("moons_list")
          render json: @moon, status: :ok
        else
          render_error(@moon.errors.full_messages.join(", "), status: :unprocessable_entity)
        end
      end

      # DELETE /api/v1/moons/:id
      def destroy
        @moon = Moon.find_by(id: params[:id])
        return render_not_found unless @moon
        
        @moon.destroy
        safe_cache_expire("moons_list")
        head :no_content
      end

      private

      def moon_params
        params.require(:moon).permit(
          :name, :mass, :radius, :orbital_period,
          :distance_from_sun, :texture_url, :tilt_angle, :planet_id
        )
      end

      def safe_cache_fetch(key, &block)
        Rails.cache.fetch(key, expires_in: 1.hour, &block)
      rescue Redis::CannotConnectError, Errno::ECONNREFUSED
        Rails.logger.warn "Redis unavailable, executing block directly"
        yield
      end

      def safe_cache_expire(*keys)
        keys.each { |key| Rails.cache.delete(key) }
      rescue Redis::CannotConnectError, Errno::ECONNREFUSED
        Rails.logger.warn "Redis unavailable, cache expiration skipped"
      end
    end
  end
end
