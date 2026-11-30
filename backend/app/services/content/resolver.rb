module Content
  class Resolver
    KINDS = %w[direction topic roadmap milestone explore].freeze

    def self.call(author:, kind:, slug:, choice:)
      unless KINDS.include?(kind) && Slug::FORMAT.match?(slug.to_s)
        raise ImportError, "Укажите тип и идентификатор материала"
      end

      case choice
      when "database"
        Exporter.call(only: { kind => [ slug ] })
      when "file"
        Importer.call(author:, force: [ "#{kind}:#{slug}" ], only: { kind => [ slug ] })
      else
        raise ImportError, "Выберите файл или базу"
      end
    end
  end
end
