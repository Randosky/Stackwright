module Api
  class TopicsController < BaseController
    def show
      revision = Topic.find(params[:id]).published_revision || raise(ActiveRecord::RecordNotFound)
      render json: LearningSerializer.topic(revision, user: current_user)
    end
  end
end
