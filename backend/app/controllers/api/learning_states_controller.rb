module Api
  class LearningStatesController < BaseController
    def index
      states = current_user.topic_learning_states.order(updated_at: :desc).to_a
      revisions = TopicRevision.latest_by_topic.where(topic_id: states.map(&:topic_id)).index_by(&:topic_id)

      render json: states.filter_map { |state|
        revision = revisions[state.topic_id]
        LearningSerializer.state(state).merge(title: revision.title) if revision
      }
    end

    def update
      revision = Topic.find(params[:topic_id]).published_revision || raise(ActiveRecord::RecordNotFound)
      permitted = params.expect(state: [ :status, :theory_completed, :practice_completed, :bookmarked, :note ])
      state = UpdateLearningStateOperation.call(current_user, revision, permitted.to_h)
      render json: LearningSerializer.state(state).merge(title: revision.title)
    end
  end
end
