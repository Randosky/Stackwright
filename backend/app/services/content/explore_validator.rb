module Content
  class ExploreValidator
    KINDS = %w[simulation lab architecture term history].freeze

    def initialize(content)
      @slug, @kind, @title, @summary, @body, @related, @data =
        content.values_at("slug", "kind", "title", "summary", "body", "related", "data")
    end

    def errors
      failures = []
      failures << "некорректный slug" unless slug?(slug)
      failures << "неизвестный вид материала" unless KINDS.include?(kind)
      failures << "укажите заголовок до 120 символов" unless text?(title, 120)
      failures << "укажите аннотацию до 500 символов" unless text?(summary, 500)
      failures << "укажите текст до 100 000 символов" unless text?(body, 100_000)
      failures << "related содержит неверные или повторяющиеся идентификаторы" unless valid_related?
      failures << "data не соответствует схеме #{kind}" unless valid_data?
      failures
    end

    private
      attr_reader :slug, :kind, :title, :summary, :body, :related, :data

      def slug?(value)
        value.is_a?(String) && value.length <= 120 && Slug::FORMAT.match?(value)
      end

      def text?(value, limit = 20_000)
        value.is_a?(String) && value.present? && value.length <= limit
      end

      def string_list?(value)
        value.is_a?(Array) && value.all? { |item| text?(item) }
      end

      def valid_related?
        related.is_a?(Array) && related.size <= 100 && related.uniq == related &&
          related.exclude?(slug) && related.all? { |value| slug?(value) }
      end

      def valid_data?
        return false unless data.is_a?(Hash) && valid_sources?

        case kind
        when "simulation" then simulation?
        when "lab" then lab?
        when "architecture" then architecture?
        when "term", "history" then string_list?(data["aliases"]) && data["sources"].present?
        else false
        end
      end

      def valid_sources?
        return true unless data.key?("sources")

        sources = data["sources"]
        string_list?(sources) && sources.uniq == sources && sources.all? { |url| HttpSource.valid?(url) }
      end

      def simulation?
        states = data["states"]
        return false unless identified_records?(states) && states.size <= 150

        ids = states.pluck("id")
        ids.include?(data["initial"]) && states.all? { |state| simulation_state?(state, ids) }
      end

      def simulation_state?(state, ids)
        values = state["values"]
        actions = state["actions"]
        text?(state["title"]) && text?(state["detail"]) && values.is_a?(Hash) &&
          values.all? { |key, value| text?(key) && value.is_a?(String) } && actions.is_a?(Array) &&
          actions.all? { |action| action.is_a?(Hash) && text?(action["label"]) && ids.include?(action["target"]) }
      end

      def lab?
        choices = data["choices"]
        evidence = data["evidence"]
        string_list?(data["symptoms"]) && data["symptoms"].present? &&
          text?(data["expected"]) && string_list?(data["hints"]) && evidence.is_a?(Array) &&
          evidence.all? { |item| item.is_a?(Hash) && text?(item["title"]) && text?(item["body"]) } &&
          choices.is_a?(Array) && choices.size >= 2 && choices.all? { |choice| lab_choice?(choice) } &&
          choices.one? { |choice| choice["correct"] }
      end

      def lab_choice?(choice)
        choice.is_a?(Hash) && text?(choice["label"]) && text?(choice["feedback"]) && [ true, false ].include?(choice["correct"])
      end

      def architecture?
        stages = data["stages"]
        stages.is_a?(Array) && stages.present? && stages.all? { |stage| architecture_stage?(stage) }
      end

      def architecture_stage?(stage)
        return false unless stage.is_a?(Hash) && text?(stage["title"]) && text?(stage["reason"])

        nodes = stage["nodes"]
        edges = stage["edges"]
        return false unless identified_records?(nodes) && edges.is_a?(Array)

        ids = nodes.pluck("id")
        nodes.all? { |node| text?(node["label"]) && text?(node["detail"]) } &&
          edges.all? { |edge| architecture_edge?(edge, ids) }
      end

      def architecture_edge?(edge, ids)
        edge.is_a?(Hash) && ids.include?(edge["from"]) && ids.include?(edge["to"]) && text?(edge["label"])
      end

      def identified_records?(items)
        return false unless items.is_a?(Array) && items.present?
        return false unless items.all? { |item| item.is_a?(Hash) && slug?(item["id"]) }

        ids = items.pluck("id")
        ids.uniq == ids
      end
  end
end
