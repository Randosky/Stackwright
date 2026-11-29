module Content
  class ImportError < StandardError
    attr_reader :conflicts

    def initialize(message, conflicts: [])
      super(message)
      @conflicts = conflicts
    end
  end
end
