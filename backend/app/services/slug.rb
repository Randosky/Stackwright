module Slug
  FORMAT = /\A[a-z0-9]+(?:-[a-z0-9]+)*\z/
  module_function

  def unique(klass, source)
    parameterized = source.to_s.parameterize
    fallback = "#{klass.model_name.singular.tr("_", "-")}-#{SecureRandom.hex(3)}"
    base = FORMAT.match?(parameterized) ? parameterized : fallback
    candidate = base
    suffix = 2
    while klass.exists?(slug: candidate)
      candidate = "#{base}-#{suffix}"
      suffix += 1
    end
    candidate
  end
end
