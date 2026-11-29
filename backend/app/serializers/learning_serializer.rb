module LearningSerializer
  module_function

  def topic_summary(revision)
    { id: revision.topic_id, slug: revision.topic.slug, title: revision.title, level: revision.level }
  end

  def topic(revision, user: nil)
    topic_summary(revision).merge(
      body: revision.body,
      sources: HttpSource.urls(revision.sources),
      sourceDetails: Array(revision.sources).map { |item| source_detail(item) },
      prerequisites: revision.prerequisites,
      missingPrerequisites: missing_prerequisites(revision, user),
      exercises: exercises_for(revision, user),
      questions: Array(revision.questions).map { |question| question_payload(question) },
      reviewPrompts: Array(revision.review_prompts).map { |prompt| prompt_payload(prompt) },
      number: revision.number,
      publishedAt: revision.published_at
    )
  end

  def roadmap(revision)
    {
      id: revision.roadmap_id, slug: revision.roadmap.slug, title: revision.title, description: revision.description,
      topicIds: revision.topic_ids, edges: revision.edges, number: revision.number, publishedAt: revision.published_at
    }
  end

  def state(record)
    {
      topicId: record.topic_id, status: record.status, theoryCompleted: record.theory_completed,
      practiceCompleted: record.practice_completed, bookmarked: record.bookmarked, note: record.note,
      reviewRequested: record.review_requested_revision_id.present?
    }
  end

  def milestone(revision, user = nil)
    progress = user&.milestone_progresses&.find_by(milestone_id: revision.milestone_id)
    opened = progress&.hint_level.to_i
    hints = Array(revision.hints).map { |hint| hint.stringify_keys }
    {
      slug: revision.milestone.slug, title: revision.title, description: revision.description,
      requirements: revision.requirements, acceptance: revision.acceptance, testingNotes: revision.testing_notes,
      checklist: revision.checklist, knowledge: revision.knowledge,
      hints: hints.select { |hint| hint["level"].to_i.between?(1, opened) && hint["level"].to_i < 6 },
      hintCount: hints.count { |hint| hint["level"].to_i.between?(1, 6) },
      openedLevel: opened,
      reference: opened >= 6 ? revision.reference : nil,
      progress: {
        status: progress&.status || "not_started",
        gitUrl: progress&.git_url.to_s,
        gitRef: progress&.git_ref.to_s,
        checklistChecks: progress&.checklist_checks || {}
      }
    }
  end

  def review(schedule)
    {
      topicId: schedule.topic_id, nextReviewOn: schedule.next_review_on, intervalDays: schedule.interval_days,
      lastRating: schedule.last_rating, successCount: schedule.success_count, failureCount: schedule.failure_count
    }
  end

  def missing_prerequisites(revision, user)
    topics = Topic.where(slug: revision.prerequisites).index_by(&:slug)
    mastered = user ? user.topic_learning_states.where(status: "mastered").pluck(:topic_id) : []
    Array(revision.prerequisites).filter_map do |slug|
      topic = topics[slug]
      next unless topic
      next if mastered.include?(topic.id)

      { slug:, title: topic.published_revision&.title || slug, topicId: topic.id }
    end
  end

  def exercises_for(revision, user)
    attempts = user ? revision.topic.exercise_attempts.where(user:).order(id: :desc).to_a : []
    Array(revision.exercises).map do |exercise|
      data = exercise.stringify_keys
      latest = attempts.find { |attempt| attempt.exercise_id == data["id"] }
      exercise_payload(data, latest&.hint_level.to_i, latest&.acceptance_checks || {})
    end
  end

  def exercise_payload(exercise, opened, checks)
    hints = Array(exercise["hints"]).map { |hint| hint.stringify_keys }
    {
      id: exercise["id"], goal: exercise["goal"].to_s, requirements: Array(exercise["requirements"]),
      context: exercise["context"].to_s, constraints: Array(exercise["constraints"]),
      acceptance: Array(exercise["acceptance"]),
      hintCount: hints.count { |hint| hint["level"].to_i.between?(1, 6) },
      openedLevel: opened,
      hints: hints.select { |hint| hint["level"].to_i.between?(1, opened) && hint["level"].to_i < 6 },
      reference: opened >= 6 ? hints.find { |hint| hint["level"].to_i == 6 }&.dig("body") : nil,
      checks: checks
    }
  end

  def source_detail(item)
    data = Content::Checksum.normalize_source(item)
    {
      url: data["url"], title: data["title"], description: data["description"], kind: data["kind"],
      language: data["language"], checkedOn: data["checked_on"]
    }
  end

  def question_payload(question)
    data = question.stringify_keys
    {
      id: data["id"], kind: data["kind"], prompt: data["prompt"].to_s,
      choices: Array(data["choices"]).map { |choice| choice.stringify_keys.slice("id", "text") }
    }
  end

  def prompt_payload(prompt)
    data = prompt.stringify_keys
    { id: data["id"], kind: data["kind"], prompt: data["prompt"].to_s }
  end
end
