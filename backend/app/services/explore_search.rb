class ExploreSearch
  RESULT_LIMIT = 12
  EXCERPT_LENGTH = 180
  SEARCHED_EXERCISE_FIELDS = %w[title goal context requirements].freeze

  def initialize(user, query)
    @user = user
    @query = query.is_a?(String) ? query.scrub.delete("\0").strip.first(120) : ""
    @pattern = "%#{ApplicationRecord.sanitize_sql_like(@query)}%"
  end

  def call
    return [] if query.blank?

    explore_matches + topic_matches + roadmap_matches + direction_matches + milestone_matches +
      exercise_matches + note_matches + bookmark_matches
  end

  private
    attr_reader :user, :query, :pattern

    def explore_matches
      terms = query.scan(/[\p{L}\p{N}_]+/).first(8)
      return [] if terms.empty?

      tsquery = terms.map { |term| "#{term}:*" }.join(" & ")
      revisions = ExploreRevision.latest_published.includes(:explore_item).order(:title, :id)
        .where("#{ExploreRevision::SEARCH_DOCUMENT} @@ to_tsquery('simple'::regconfig, ?)", tsquery)
        .limit(RESULT_LIMIT)
      revisions.map do |revision|
        payload = revision.content_payload
        match = excerpt(revision.title, revision.summary, revision.body, revision.data.values.grep(String).join(" "))
        payload.merge("body" => match, "data" => { "match" => match })
      end
    end

    def topic_matches
      revisions = matching_text(published_topics, "title", "body").includes(:topic)
      states = states_for(revisions)
      revisions.map do |revision|
        data = topic_metadata(revision, states[revision.topic_id])
        data[:match] = excerpt(revision.title, revision.body)
        result("topic", slug: revision.topic.slug, title: revision.title, **data)
      end
    end

    def roadmap_matches
      revisions = matching_text(latest(RoadmapRevision, :roadmap_id), "title", "description").includes(:roadmap)
      revisions.map do |revision|
        result("roadmap", slug: revision.roadmap.slug, title: revision.title,
          href: "/roadmaps/#{revision.roadmap_id}", match: excerpt(revision.title, revision.description))
      end
    end

    def direction_matches
      matching_text(LearningDirection.all, "title", "description").map do |direction|
        result("direction", slug: direction.slug, title: direction.title,
          href: "/catalog", match: excerpt(direction.title, direction.description))
      end
    end

    def milestone_matches
      revisions = matching_text(latest(MilestoneRevision, :milestone_id), "title", "description", "requirements", "testing_notes")
        .includes(:milestone)
      revisions.map do |revision|
        result("milestone", slug: revision.milestone.slug, title: revision.title,
          href: "/projects/taskflow#milestone-#{revision.milestone.slug}",
          match: excerpt(revision.title, revision.description, revision.requirements, revision.testing_notes))
      end
    end

    def exercise_matches
      revisions = published_topics.includes(:topic).order(:id).limit(RESULT_LIMIT).where(<<~SQL, pattern:)
        EXISTS (
          SELECT 1 FROM jsonb_array_elements(exercises) AS exercise
          WHERE concat_ws(' ', exercise->>'title', exercise->>'goal', exercise->>'context', exercise->>'requirements') ILIKE :pattern
        )
      SQL
      states = states_for(revisions)
      revisions.flat_map { |revision| exercise_results(revision, states[revision.topic_id]) }.first(RESULT_LIMIT)
    end

    def exercise_results(revision, state)
      revision.exercises.filter_map do |exercise|
        next unless exercise.is_a?(Hash) && exercise["id"].present?

        fields = exercise.values_at(*SEARCHED_EXERCISE_FIELDS).flatten.grep(String)
        next unless fields.join(" ").downcase.include?(query.downcase)

        data = topic_metadata(revision, state)
        data[:match] = excerpt(*fields)
        data[:href] = "/topics/#{revision.topic_id}#exercise-#{exercise.fetch('id')}"
        result("exercise", slug: "#{revision.topic.slug}-#{exercise.fetch('id')}", title: exercise["title"].presence || revision.title, **data)
      end
    end

    def note_matches
      states = user.topic_learning_states.where("note ILIKE ?", pattern).order(updated_at: :desc, id: :desc).limit(RESULT_LIMIT)
        .index_by(&:topic_id)
      revisions = published_topics.where(topic_id: states.keys).includes(:topic).index_by(&:topic_id)
      states.filter_map do |topic_id, state|
        revision = revisions[topic_id]
        next unless revision

        data = topic_metadata(revision, state)
        data[:match] = excerpt(state.note)
        result("note", slug: revision.topic.slug, title: revision.title, **data)
      end
    end

    def bookmark_matches
      topic_ids = user.topic_learning_states.where(bookmarked: true).select(:topic_id)
      revisions = matching_text(published_topics.where(topic_id: topic_ids), "title", "body").includes(:topic)
      states = states_for(revisions)
      revisions.map do |revision|
        data = topic_metadata(revision, states[revision.topic_id])
        data[:match] = excerpt(revision.title, revision.body)
        result("bookmark", slug: revision.topic.slug, title: revision.title, **data)
      end
    end

    def topic_metadata(revision, state)
      { href: "/topics/#{revision.topic_id}", level: revision.level, status: state&.status || "not_started" }
    end

    def states_for(revisions)
      user.topic_learning_states.where(topic_id: revisions.map(&:topic_id)).index_by(&:topic_id)
    end

    def published_topics
      latest(TopicRevision, :topic_id)
    end

    def latest(model, owner_key)
      ids = model.published.select("DISTINCT ON (#{owner_key}) id").order(owner_key, number: :desc)
      model.published.where(id: ids)
    end

    def matching_text(scope, *fields)
      scope.where("concat_ws(' ', #{fields.join(', ')}) ILIKE ?", pattern).order(:title, :id).limit(RESULT_LIMIT)
    end

    def result(kind, slug:, title:, **data)
      match = data.fetch(:match)
      { kind:, slug:, title:, summary: match, body: match, related: [], data: }
    end

    def excerpt(*values)
      candidates = values.map { |value| value.to_s.squish }
      words = query.downcase.scan(/[\p{L}\p{N}_]+/)
      matched = candidates.find { |value| value.downcase.include?(query.downcase) }
      matched ||= candidates.find { |value| words.any? { |word| value.downcase.include?(word) } }
      text = matched || candidates.find(&:present?) || ""
      position = text.downcase.index(query.downcase) || words.filter_map { |word| text.downcase.index(word) }.min || 0
      start = [ position - EXCERPT_LENGTH / 4, 0 ].max
      fragment = text[start, EXCERPT_LENGTH].to_s
      fragment = "…#{fragment}" if start.positive?
      fragment = "#{fragment}…" if start + EXCERPT_LENGTH < text.length
      fragment
    end
end
