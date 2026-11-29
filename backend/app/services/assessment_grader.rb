module AssessmentGrader
  AUTO = %w[single multiple order match short_text code_read predict find_bug sql logs].freeze
  module_function

  def call(questions, answers)
    items = Array(questions).map { |question| grade(question.stringify_keys, answers) }
    automatic = items.reject { |item| item[:correct].nil? }
    {
      auto_correct: automatic.count { |item| item[:correct] },
      auto_total: automatic.size,
      items: items
    }
  end

  def grade(question, answers)
    given = answers[question["id"]] || answers[question["id"].to_s]
    correct = automatic?(question) ? matches?(question, given) : nil
    {
      id: question["id"],
      correct: correct,
      explanation: question["explanation"].to_s,
      related_topic_slugs: Array(question["related_topic_slugs"])
    }
  end

  def automatic?(question)
    AUTO.include?(question["kind"]) && question.key?("answer")
  end

  def matches?(question, given)
    expected = question["answer"]
    case question["kind"]
    when "multiple", "order", "match"
      Array(normalize_text(given)) == Array(expected).map { |item| normalize_text(item) }
    when "short_text", "predict", "find_bug", "sql", "code_read", "logs"
      accepted = Array(expected).map { |item| normalize_text(item) }
      accepted.include?(normalize_text(given))
    else
      normalize_text(given) == normalize_text(expected)
    end
  end

  def normalize_text(value)
    value.is_a?(Array) ? value.map { |item| normalize_text(item) } : value.to_s.strip.downcase
  end
end
