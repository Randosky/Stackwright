module RoadmapReader
  module_function

  def payload(revision)
    topics = TopicRevision.latest_by_topic.where(topic_id: revision.topic_ids).index_by(&:topic_id)
    LearningSerializer.roadmap(revision).merge(
      topics: revision.topic_ids.filter_map { |id| topics[id] && LearningSerializer.topic_summary(topics[id]) }
    )
  end
end
