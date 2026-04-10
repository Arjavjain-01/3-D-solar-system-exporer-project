class PagesController < ApplicationController
  def index
    # Serve the 3D solar system frontend
    render file: Rails.public_path.join('index.html'), layout: false
  end
end
