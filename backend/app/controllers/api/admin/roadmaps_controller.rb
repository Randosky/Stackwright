module Api
  module Admin
    class RoadmapsController < BaseController
      def create
        direction = LearningDirection.find(params.expect(:direction_id))
        revision = Roadmap.transaction do
          roadmap = direction.roadmaps.create!(slug: Slug.unique(Roadmap, attributes["title"].to_s))
          SaveDraftOperation.call(roadmap, current_user, attributes)
        end
        render json: LearningSerializer.roadmap(revision), status: :created
      end

      def update
        revision = SaveDraftOperation.call(Roadmap.find(params[:id]), current_user, attributes)
        render json: LearningSerializer.roadmap(revision)
      end

      def publish
        revision = PublishRevisionOperation.call(Roadmap.find(params[:id]))
        render json: LearningSerializer.roadmap(revision)
      end

      private
        def attributes
          params.expect(roadmap: [ :title, :description, topic_ids: [], edges: [ [ :from, :to, :kind ] ] ]).to_h
        end
    end
  end
end
