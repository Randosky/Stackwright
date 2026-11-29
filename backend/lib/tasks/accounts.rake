namespace :stackwright do
  desc "Создать администратора из STACKWRIGHT_ADMIN_EMAIL и STACKWRIGHT_ADMIN_PASSWORD"
  task admin: :environment do
    User.create!(
      email: ENV.fetch("STACKWRIGHT_ADMIN_EMAIL"),
      password: ENV.fetch("STACKWRIGHT_ADMIN_PASSWORD"),
      name: ENV.fetch("STACKWRIGHT_ADMIN_NAME", "Администратор"),
      role: :admin
    )
    puts "Аккаунт администратора создан"
  end
end
