require "test_helper"

class SpacedRepetitionTest < ActiveSupport::TestCase
  test "забытая тема сокращает интервал и сохраняет прежние успехи" do
    result = SpacedRepetition.advance(interval: 14, success_count: 3, failure_count: 1, rating: "forgot")

    assert_equal 1, result.fetch(:interval)
    assert_equal 3, result.fetch(:success_count)
    assert_equal 2, result.fetch(:failure_count)
  end

  test "уверенный ответ увеличивает интервал и не переписывает прошлые неудачи" do
    result = SpacedRepetition.advance(interval: 0, success_count: 0, failure_count: 2, rating: "confident")

    assert_equal [ 14, 1, 2 ], result.values_at(:interval, :success_count, :failure_count)
  end

  test "повторное знание удваивает интервал, а откладывание не меняет счётчики" do
    remembered = SpacedRepetition.advance(interval: 7, success_count: 1, failure_count: 0, rating: "remember")
    postponed = SpacedRepetition.advance(interval: 7, success_count: 1, failure_count: 0, rating: "postponed")

    assert_equal 14, remembered.fetch(:interval)
    assert_equal [ 7, 1, 0 ], postponed.values_at(:interval, :success_count, :failure_count)
  end
end
