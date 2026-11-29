module LearningRecommendations
  module_function

  def call(user, on: Date.current)
    items = review_items(user, on)
    items.concat(continue_items(user))
    items.concat(prerequisite_items(user))
    items.concat(quiz_items(user))
    items.concat(practice_items(user))
    items.concat(milestone_items(user))
    items.concat(next_topic_items(user))
    items.uniq { |item| [ item[:code], item[:topicId], item[:milestoneSlug] ] }.first(8)
  end

  def review_items(user, on)
    user.topic_review_schedules.where(next_review_on: ..on).filter_map do |schedule|
      revision = schedule.topic.published_revision
      next unless revision

      item("review", "Наступила дата повторения «#{revision.title}».", revision.topic_id, revision.title, nil)
    end
  end

  def continue_items(user)
    state = user.topic_learning_states.where(status: "in_progress").order(updated_at: :desc).first
    return [] unless state

    revision = state.topic.published_revision
    return [] unless revision

    [ item("continue", "Можно продолжить «#{revision.title}» с места остановки.", state.topic_id, revision.title, nil) ]
  end

  def prerequisite_items(user)
    mastered = user.topic_learning_states.where(status: "mastered").pluck(:topic_id)
    TopicRevision.latest_by_topic.filter_map do |revision|
      missing = Topic.where(slug: revision.prerequisites).where.not(id: mastered).first
      next unless missing&.published_revision

      item(
        "prerequisite",
        "Перед «#{revision.title}» не отмечена тема «#{missing.published_revision.title}».",
        missing.id, missing.published_revision.title, nil
      )
    end
  end

  def quiz_items(user)
    TopicRevision.latest_by_topic.filter_map do |revision|
      next if revision.questions.empty?

      state = user.topic_learning_states.find_by(topic_id: revision.topic_id)
      next unless state&.theory_completed

      passed = user.assessment_attempts.where(topic_id: revision.topic_id).exists?([ "auto_total > 0 AND auto_correct = auto_total" ])
      next if passed

      item("quiz", "Теория «#{revision.title}» отмечена, а тест ещё не пройден.", revision.topic_id, revision.title, nil)
    end
  end

  def practice_items(user)
    TopicRevision.latest_by_topic.filter_map do |revision|
      next if revision.exercises.empty?

      state = user.topic_learning_states.find_by(topic_id: revision.topic_id)
      next unless state&.theory_completed && !state.practice_completed

      item("practice", "В «#{revision.title}» осталось практическое задание.", revision.topic_id, revision.title, nil)
    end
  end

  def milestone_items(user)
    Milestone.find_each.filter_map do |milestone|
      revision = milestone.published_revision
      next unless revision
      next if user.milestone_progresses.find_by(milestone:)&.status == "done"
      next unless Topic.where(id: revision.topic_ids).count == revision.topic_ids.size

      learned = user.topic_learning_states.where(topic_id: revision.topic_ids, status: "mastered").count
      next unless learned == revision.topic_ids.size

      item("milestone", "Можно закрыть контрольную точку «#{revision.title}».", nil, nil, milestone.slug)
    end
  end

  def next_topic_items(user)
    roadmap = Roadmap.find_by(slug: "fullstack")&.published_revision
    return [] unless roadmap

    mastered = user.topic_learning_states.where(status: "mastered").pluck(:topic_id)
    required = roadmap.edges.select { |edge| edge["kind"] == "required" }
    ordered = TSortGraph.new(roadmap.topic_ids, required).tsort
    topic_id = ordered.find { |id| mastered.exclude?(id) }
    return [] unless topic_id

    revision = Topic.find(topic_id).published_revision
    return [] unless revision

    [ item("next", "Следующая тема маршрута — «#{revision.title}».", topic_id, revision.title, nil) ]
  rescue TSort::Cyclic
    []
  end

  def item(code, text, topic_id, title, milestone_slug)
    { code:, text:, topicId: topic_id, title:, milestoneSlug: milestone_slug }
  end
end
