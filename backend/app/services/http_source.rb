module HttpSource
  module_function

  def valid?(url)
    uri = URI.parse(url)
    uri.is_a?(URI::HTTP) && uri.host.present? && uri.userinfo.nil?
  rescue URI::InvalidURIError, TypeError
    false
  end

  def urls(items)
    Array(items).map { |item| item.is_a?(Hash) ? (item["url"] || item[:url]).to_s : item.to_s }
  end
end
