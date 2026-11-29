module SpacedRepetition
  RATINGS = %w[forgot hard remember confident postponed].freeze
  ALGORITHM = "simple-v1"
  MAX_INTERVAL = 180
  module_function

  def advance(interval:, success_count:, failure_count:, rating:)
    raise ArgumentError, "Неизвестная оценка повторения" unless RATINGS.include?(rating)

    next_interval = interval_for(interval.to_i, rating)
    {
      interval: next_interval,
      success_count: success_count.to_i + (remembered?(rating) ? 1 : 0),
      failure_count: failure_count.to_i + (rating == "forgot" ? 1 : 0),
      rating: rating
    }
  end

  def interval_for(interval, rating)
    value = case rating
    when "forgot" then 1
    when "hard" then interval < 3 ? 3 : interval
    when "remember" then interval.zero? ? 7 : interval * 2
    when "confident" then interval.zero? ? 14 : interval * 3
    else [ interval, 1 ].max
    end
    [ value, MAX_INTERVAL ].min
  end

  def remembered?(rating)
    %w[remember confident].include?(rating)
  end
end
