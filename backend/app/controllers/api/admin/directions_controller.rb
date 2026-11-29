module Api
  module Admin
    class DirectionsController < BaseController
      def create
        direction = LearningDirection.create!(params.expect(direction: [ :title, :description ]))
        render json: direction.as_json(only: [ :id, :title, :description ]), status: :created
      end
    end
  end
end
