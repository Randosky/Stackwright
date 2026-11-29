class RoadmapRevision < ApplicationRecord
  include RevisionMetadata

  EDGE_TYPES = %w[required recommended related].freeze

  belongs_to :roadmap
  belongs_to :author, class_name: "User"

  scope :published, -> { where.not(published_at: nil) }
  scope :draft, -> { where(published_at: nil) }

  before_validation :assign_checksum

  validates :title, presence: true, length: { maximum: 120 }
  validates :description, exclusion: { in: [ nil ] }, length: { maximum: 2000 }
  validate :graph_fields_are_arrays
  validate :valid_graph, on: :publish

  private
    def assign_checksum
      slugs = Topic.where(id: topic_ids).pluck(:id, :slug).to_h
      self.checksum = Content::Checksum.roadmap(
        slug: roadmap.slug,
        direction: roadmap.learning_direction.slug,
        title:,
        description:,
        topics: Array(topic_ids).map { |id| slugs[id] },
        edges: Array(edges).map { |edge|
          { "from" => slugs[edge["from"]], "to" => slugs[edge["to"]], "kind" => edge["kind"] }
        }
      )
    end

    def graph_fields_are_arrays
      errors.add(:topic_ids, :invalid) unless topic_ids.is_a?(Array)
      errors.add(:edges, :invalid) unless edges.is_a?(Array)
    end

    def valid_graph
      unless topic_ids.is_a?(Array) && topic_ids.size.between?(1, 150) && topic_ids.uniq == topic_ids
        errors.add(:topic_ids, "выберите от 1 до 150 уникальных тем")
        return
      end

      available = Topic.joins(:revisions).merge(TopicRevision.published).where(id: topic_ids).distinct.count
      errors.add(:topic_ids, "используйте опубликованные темы") unless available == topic_ids.size

      unless edges.is_a?(Array) && edges.size <= 700 && edges.uniq == edges && edges.all? { |edge| valid_edge?(edge) }
        errors.add(:edges, "укажите уникальные связи между включёнными темами")
        return
      end

      errors.add(:edges, "обязательные зависимости образуют цикл") if required_cycle?
    end

    def valid_edge?(edge)
      edge.is_a?(Hash) && edge["from"] != edge["to"] && topic_ids.include?(edge["from"]) &&
        topic_ids.include?(edge["to"]) && EDGE_TYPES.include?(edge["kind"])
    end

    def required_cycle?
      graph = TSortGraph.new(topic_ids, edges.select { |edge| edge["kind"] == "required" })
      graph.tsort
      false
    rescue TSort::Cyclic
      true
    end
end
