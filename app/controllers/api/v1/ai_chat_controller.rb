require 'net/http'
require 'json'
require 'uri'

module Api
  module V1
    class AiChatController < BaseController
      # Load .env file if it exists (never committed to git)
      ENV_FILE = Rails.root.join('.env')
      if File.exist?(ENV_FILE)
        File.readlines(ENV_FILE).each do |line|
          key, value = line.strip.split('=', 2)
          ENV[key] ||= value if key && value && !key.start_with?('#')
        end
      end
      
      GEMINI_API_KEY = ENV.fetch("GEMINI_API_KEY") { "" }
      GEMINI_API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"

      # POST /api/v1/ai/chat
      def chat
        question = params[:question]&.strip
        return render_error("Question is required", status: :bad_request) unless question

        context = build_planet_context
        prompt = build_system_prompt(context, question)
        
        answer = call_gemini_api(prompt)
        
        render json: { 
          question: question, 
          answer: answer, 
          context: "Solar System Explorer AI (Gemini)", 
          timestamp: Time.current.iso8601 
        }, status: :ok
      end

      # POST /api/v1/ai/chat/planet/:id
      def planet_info
        planet = Planet.find_by(id: params[:id])
        return render_not_found unless planet

        prompt = <<~PROMPT
          You are an enthusiastic astronomer. Tell me 5 fascinating facts about #{planet.name} in an engaging way.
          
          Data: Mass=#{planet.mass}kg, Radius=#{planet.radius}km, Orbital Period=#{planet.orbital_period}days, 
          Distance from Sun=#{planet.distance_from_sun}km, Tilt=#{planet.tilt_angle}°
          
          Keep it under 150 words, exciting and educational.
        PROMPT
        
        facts = call_gemini_api(prompt)
        
        render json: { 
          planet: planet.as_json, 
          ai_facts: facts, 
          timestamp: Time.current.iso8601 
        }, status: :ok
      end

      # GET /api/v1/ai/chat/suggestions
      def suggestions
        render json: { 
          suggestions: [
            "Which planet has the most moons?",
            "How long would it take to travel to Mars?",
            "What is the hottest planet in our solar system?",
            "Why does Saturn have rings?",
            "Which planet spins on its side?",
            "How big is the Sun compared to Earth?",
            "What is the Great Red Spot on Jupiter?",
            "Could humans live on Mars?",
            "Which planet has the strongest winds?",
            "How was the Moon formed?"
          ] 
        }, status: :ok
      end

      private

      def build_planet_context
        planets = Planet.all
        return "" if planets.empty?
        
        context = "Current Solar System Data:\n\n"
        planets.each do |planet|
          context += "#{planet.name}: "
          context += "Mass=#{planet.mass}kg, " if planet.mass
          context += "Radius=#{planet.radius}km, " if planet.radius
          context += "Orbital Period=#{planet.orbital_period}days, " if planet.orbital_period
          context += "Distance from Sun=#{planet.distance_from_sun}km, " if planet.distance_from_sun
          context += "Axial Tilt=#{planet.tilt_angle}°" if planet.tilt_angle
          context += "\n"
        end
        context
      end

      def build_system_prompt(context, question)
        <<~PROMPT
          You are SolarBot, a friendly and knowledgeable astronomy assistant for a 3D Solar System Explorer app.
          
          #{context}
          
          User Question: #{question}
          
          Guidelines:
          - Be enthusiastic and engaging with emojis
          - Use the data above when relevant
          - Keep answers concise (under 150 words)
          - If asked about something not in the data, use your general knowledge
          - Always be educational and fun
          - Format nicely for display in a chat UI
          
          Answer:
        PROMPT
      end

      def call_gemini_api(prompt)
        uri = URI("#{GEMINI_API_URL}?key=#{GEMINI_API_KEY}")
        
        http = Net::HTTP.new(uri.host, uri.port)
        http.use_ssl = true
        http.read_timeout = 15
        http.open_timeout = 10
        
        request = Net::HTTP::Post.new(uri.request_uri)
        request["Content-Type"] = "application/json"
        
        request.body = {
          contents: [{
            parts: [{ text: prompt }]
          }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 500,
            topP: 0.8,
            topK: 40
          },
          safetySettings: [
            { category: "HARM_CATEGORY_HARASSMENT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_HATE_SPEECH", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_SEXUALLY_EXPLICIT", threshold: "BLOCK_NONE" },
            { category: "HARM_CATEGORY_DANGEROUS_CONTENT", threshold: "BLOCK_NONE" }
          ]
        }.to_json
        
        begin
          response = http.request(request)
          
          if response.is_a?(Net::HTTPSuccess)
            result = JSON.parse(response.body)
            
            # Extract response text
            if result["candidates"] && result["candidates"][0]
              text = result["candidates"][0]["content"]["parts"][0]["text"]
              return text
            end
          else
            Rails.logger.error "Gemini API error: #{response.code} - #{response.body}"
          end
        rescue => e
          Rails.logger.error "Gemini API call failed: #{e.message}"
        end
        
        # Fallback response if API fails
        "I'm having trouble connecting to my AI brain right now 🤖 Please try again in a moment! In the meantime, did you know that our solar system is about 4.6 billion years old?"
      end
    end
  end
end
