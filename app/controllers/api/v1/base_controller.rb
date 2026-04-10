module Api
  module V1
    class BaseController < ApplicationController
      # Base controller for API v1 endpoints
      # Add common functionality here
      
      private
      
      def render_error(message, status: :unprocessable_entity)
        render json: { error: message }, status: status
      end
      
      def render_not_found
        render_error("Resource not found", status: :not_found)
      end
    end
  end
end
