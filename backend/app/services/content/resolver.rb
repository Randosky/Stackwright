module Content
  class Resolver
    def self.call(author:, kind:, slug:, choice:)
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
