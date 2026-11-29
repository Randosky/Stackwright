module Api
  class PathsController < BaseController
    def fullstack
      roadmap = Roadmap.find_by!(slug: "fullstack")
      revision = roadmap.published_revision || raise(ActiveRecord::RecordNotFound)
      render json: RoadmapReader.payload(revision)
    end
  end
end
