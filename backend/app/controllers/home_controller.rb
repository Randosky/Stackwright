class HomeController < ApplicationController
  def admin
    no_store
    return redirect_to "/login" unless current_user
    return head :forbidden unless current_user.admin?

    show
  end

  def show
    no_store
    if Rails.env.development? && ENV["VITE_DEV_PORT"].present?
      @vite_origin = "#{request.protocol}#{request.host}:#{Integer(ENV.fetch("VITE_DEV_PORT"))}"
      return render template: "home/development", layout: false
    end

    index = Rails.public_path.join("frontend/index.html")
    return head :service_unavailable unless index.file?

    send_file index, type: "text/html", disposition: "inline"
  end
end
