class CreateAccounts < ActiveRecord::Migration[8.1]
  def change
    create_table :users do |t|
      t.string :email, null: false
      t.string :password_digest, null: false
      t.string :name, null: false
      t.string :role, default: "student", null: false
      t.string :theme, default: "system", null: false
      t.timestamps
    end

    add_index :users, :email, unique: true
    add_check_constraint :users, "role IN ('student', 'admin')", name: "users_valid_role"
    add_check_constraint :users, "theme IN ('system', 'light', 'dark')", name: "users_valid_theme"

    create_table :account_sessions do |t|
      t.references :user, null: false, foreign_key: true
      t.datetime :expires_at, null: false
      t.timestamps
    end
    add_index :account_sessions, :expires_at
  end
end
