module Api
  module Admin
    class DocumentsController < BaseController
      FILES = { "changelog" => "CHANGELOG.md", "todo" => "TODO.md" }.freeze

      def show
        filename = FILES[params[:id]] || raise(ActiveRecord::RecordNotFound)
        path = Rails.root.join("project_docs", filename)
        raise ActiveRecord::RecordNotFound unless path.file?

        render json: { body: path.read(encoding: "UTF-8") }
      end
    end
  end
end
