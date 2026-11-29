module Api
  class CatalogController < BaseController
    def index
      directions = LearningDirection.order(:title).as_json(only: [ :id, :title, :description ])
      roads = RoadmapRevision.published.includes(:roadmap).order(:title)
        .where(id: RoadmapRevision.published.select("DISTINCT ON (roadmap_id) id").order(:roadmap_id, number: :desc))
      render json: {
        directions: directions,
        roadmaps: roads.map { |revision| LearningSerializer.roadmap(revision).merge(directionId: revision.roadmap.learning_direction_id) }
      }
    end

    def show
      revision = Roadmap.find(params[:id]).published_revision || raise(ActiveRecord::RecordNotFound)
      render json: RoadmapReader.payload(revision)
    end
  end
end
