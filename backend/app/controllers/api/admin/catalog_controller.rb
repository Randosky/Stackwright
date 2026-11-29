module Api
  module Admin
    class CatalogController < BaseController
      def index
        render json: {
          directions: LearningDirection.order(:title).as_json(only: [ :id, :title, :description ]),
          topics: Topic.includes(:revisions).order(:id).map { |topic| serialize(topic) },
          roadmaps: Roadmap.includes(:revisions).order(:id).map { |roadmap| serialize(roadmap) }
        }
      end

      private
        def serialize(record)
          published = record.revisions.select(&:published_at).max_by(&:number)
          draft = record.revisions.find { |revision| revision.published_at.nil? }
          serializer = record.is_a?(Topic) ? :topic : :roadmap
          {
            id: record.id, directionId: record.learning_direction_id,
            draft: draft && LearningSerializer.public_send(serializer, draft),
            published: published && LearningSerializer.public_send(serializer, published)
          }
        end
    end
  end
end
