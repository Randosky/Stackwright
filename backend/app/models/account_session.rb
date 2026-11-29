class AccountSession < ApplicationRecord
  LIFETIME = 14.days

  belongs_to :user
  scope :active, -> { where("expires_at > ?", Time.current) }
end
