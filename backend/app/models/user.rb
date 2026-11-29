class User < ApplicationRecord
  has_secure_password

  has_many :account_sessions, dependent: :delete_all
  has_many :topic_learning_states, dependent: :destroy
  has_many :exercise_attempts, dependent: :destroy
  has_many :assessment_attempts, dependent: :destroy
  has_many :topic_review_schedules, dependent: :destroy
  has_many :milestone_progresses, dependent: :destroy

  normalizes :email, with: ->(email) { email.strip.downcase }
  enum :role, { student: "student", admin: "admin" }, validate: true
  enum :theme, { system: "system", light: "light", dark: "dark" }, validate: true

  validates :email, presence: true, length: { maximum: 254 }, format: { with: URI::MailTo::EMAIL_REGEXP }
  validates :name, presence: true, length: { maximum: 80 }
  validates :password, length: { minimum: 12 }, allow_nil: true
end
