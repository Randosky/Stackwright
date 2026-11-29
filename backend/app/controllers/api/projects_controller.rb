module Api
  class ProjectsController < BaseController
    def taskflow
      overview = Content::Root.path.join("projects/taskflow/overview.md")
      milestones = Milestone.find_each.filter_map { |milestone|
        revision = milestone.published_revision
        LearningSerializer.milestone(revision, current_user) if revision
      }
      text = overview.file? ? File.read(overview, encoding: "UTF-8") : ""
      render json: { overview: text, milestones: }
    end
  end
end
