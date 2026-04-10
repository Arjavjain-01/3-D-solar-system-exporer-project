module Api
  module V1
    class PlanetsController < BaseController
      # GET /api/v1/planets
      def index
        @planets = safe_cache_fetch("planets_list") do
          Planet.includes(:moons).all
        end
        
        render json: @planets, status: :ok
      end

      # GET /api/v1/planets/:id
      def show
        @planet = safe_cache_fetch("planet_#{params[:id]}") do
          Planet.includes(:moons).find_by(id: params[:id])
        end
        
        return render_not_found unless @planet
        
        render json: @planet, status: :ok
      rescue ActiveRecord::RecordNotFound
        render_not_found
      end

      # POST /api/v1/planets
      def create
        @planet = Planet.new(planet_params)
        
        if @planet.save
          safe_cache_expire("planets_list")
          render json: @planet, status: :created
        else
          render_error(@planet.errors.full_messages.join(", "), status: :unprocessable_entity)
        end
      end

      # PUT/PATCH /api/v1/planets/:id
      def update
        @planet = Planet.find_by(id: params[:id])
        return render_not_found unless @planet
        
        if @planet.update(planet_params)
          safe_cache_expire("planets_list")
          render json: @planet, status: :ok
        else
          render_error(@planet.errors.full_messages.join(", "), status: :unprocessable_entity)
        end
      end

      # DELETE /api/v1/planets/:id
      def destroy
        @planet = Planet.find_by(id: params[:id])
        return render_not_found unless @planet
        
        @planet.destroy
        safe_cache_expire("planets_list")
        head :no_content
      end

      private

      def planet_params
        params.require(:planet).permit(
          :name, :mass, :radius, :orbital_period, 
          :distance_from_sun, :texture_url, :tilt_angle
        )
      end

      def safe_cache_fetch(key, &block)
        # Try Redis cache, fallback to direct execution if Redis is unavailable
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
