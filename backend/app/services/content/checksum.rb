module Content
  module Checksum
    module_function

    def hex(payload)
      Digest::SHA256.hexdigest(JSON.generate(canonicalize(payload)))
    end

    def topic(slug:, direction:, title:, level:, body:, sources:, prerequisites:, exercises:, questions:, review_prompts:)
      hex(
        "slug" => slug,
        "direction" => direction,
        "title" => title,
        "level" => level,
        "body" => body.to_s,
        "sources" => Array(sources).map { |item| normalize_source(item) },
        "prerequisites" => Array(prerequisites),
        "exercises" => canonicalize(exercises || []),
        "questions" => canonicalize(questions || []),
        "reviewPrompts" => canonicalize(review_prompts || [])
      )
    end

    def direction(slug:, title:, description:)
      hex("slug" => slug, "title" => title, "description" => description.to_s)
    end

    def roadmap(slug:, direction:, title:, description:, topics:, edges:)
      hex(
        "slug" => slug,
        "direction" => direction,
        "title" => title,
        "description" => description.to_s,
        "topics" => Array(topics),
        "edges" => Array(edges).map { |edge| edge.stringify_keys.slice("from", "to", "kind") }
      )
    end

    def milestone(attributes)
      hex(canonicalize(attributes))
    end

    def normalize_source(item)
      data = item.is_a?(Hash) ? item.stringify_keys : { "url" => item.to_s }
      {
        "url" => data["url"].to_s,
        "title" => data["title"].to_s,
        "description" => data["description"].to_s,
        "kind" => data["kind"].to_s,
        "language" => data["language"].to_s,
        "checked_on" => data["checked_on"].to_s
      }
    end

    def canonicalize(value)
      case value
      when Hash
        value.stringify_keys.sort.to_h { |key, item| [ key, canonicalize(item) ] }
      when Array
        value.map { |item| canonicalize(item) }
      else
        value
      end
    end
  end
end
