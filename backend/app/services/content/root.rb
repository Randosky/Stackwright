module Content
  module Root
    module_function

    def path
      override = ENV["STACKWRIGHT_CONTENT_ROOT"]
      return Pathname(override) if override.present?

      mounted = Rails.root.join("content")
      return mounted if mounted.join("manifest.yaml").file?

      sibling = Rails.root.join("../content")
      return sibling if sibling.join("manifest.yaml").file?

      mounted
    end
  end
end
