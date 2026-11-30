module Api
  class ExploreController < BaseController
    def index
      revisions = ExploreRevision.latest_published.includes(:explore_item).order(:kind, :title, :id)
      render json: { items: revisions.map(&:content_payload) }
    end

    def search
      render json: { items: ExploreSearch.new(current_user, params[:q]).call }
    end
  end
end
