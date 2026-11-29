module Api
  module Admin
    class ContentController < BaseController
      rescue_from Content::ImportError, with: :import_failed

      def diff
        render json: Content::Diff.call
      end

      def import
        Content::Importer.call(author: current_user, force: Array(params[:force]))
        render json: Content::Diff.call
      end

      def export
        Content::Exporter.call
        render json: Content::Diff.call
      end

      def resolve
        resolution = params.expect(resolution: [ :kind, :slug, :choice ])
        Content::Resolver.call(author: current_user, **resolution.to_h.symbolize_keys)
        render json: Content::Diff.call
      end

      def publish
        render json: { published: Content::Publisher.call }
      end

      private
        def import_failed(error)
          status = error.conflicts.any? ? :conflict : :unprocessable_content
          render json: { error: error.message }, status:
        end
    end
  end
end
