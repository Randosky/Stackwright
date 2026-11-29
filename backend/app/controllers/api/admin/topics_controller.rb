module Api
  module Admin
    class TopicsController < BaseController
      def create
        direction = LearningDirection.find(params.expect(:direction_id))
        revision = Topic.transaction do
          topic = direction.topics.create!(slug: Slug.unique(Topic, attributes["title"].to_s))
          SaveDraftOperation.call(topic, current_user, attributes)
        end
        render json: LearningSerializer.topic(revision), status: :created
      end

      def update
        revision = SaveDraftOperation.call(Topic.find(params[:id]), current_user, attributes)
        render json: LearningSerializer.topic(revision)
      end

      def publish
        revision = PublishRevisionOperation.call(Topic.find(params[:id]))
        render json: LearningSerializer.topic(revision)
      end

      private
        def attributes
          params.expect(topic: [ :title, :level, :body, sources: [] ]).to_h
        end
    end
  end
end
