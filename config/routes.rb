Rails.application.routes.draw do
  # Serve the 3D frontend
  root 'pages#index'

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  get "up" => "rails/health#show", as: :rails_health_check

  # API v1 routes
  namespace :api do
    namespace :v1 do
      resources :planets
      resources :moons
      
      # AI Chatbot endpoints
      post "ai/chat", to: "ai_chat#chat"
      post "ai/chat/planet/:id", to: "ai_chat#planet_info", as: "ai_chat_planet"
      get "ai/chat/suggestions", to: "ai_chat#suggestions"
    end
  end
end
