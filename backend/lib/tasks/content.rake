namespace :content do
  desc "Проверить файлы образовательного контента"
  task validate: :environment do
    errors = Content::Validator.new(Content::Package.load(Content::Root.path)).errors
    if errors.any?
      warn errors.join("\n")
      abort "Проверка контента не пройдена"
    end
    puts "Контент прошёл проверку"
  end

  desc "Импортировать content/ черновиками"
  task import: :environment do
    author = User.find_by!(email: ENV.fetch("STACKWRIGHT_ADMIN_EMAIL"), role: :admin)
    Content::Importer.call(author:)
    puts "Импорт завершён"
  end

  desc "Опубликовать черновики из content/"
  task publish: :environment do
    puts "Опубликовано редакций: #{Content::Publisher.call}"
  rescue Content::ImportError, ActiveRecord::RecordInvalid => error
    abort error.message
  end

  desc "Экспортировать образовательный контент в content/"
  task export: :environment do
    Content::Exporter.call
    puts "Экспорт завершён"
  end

  desc "Показать различия файлов и базы"
  task diff: :environment do
    entries = Content::Diff.call.fetch(:entries)
    changed = entries.reject { |entry| entry[:state] == "unchanged" }
    changed.each { |entry| puts "#{entry[:kind]}\t#{entry[:slug]}\t#{entry[:state]}" }
    abort "Есть различия" if changed.any?
    puts "Различий нет"
  end
end
