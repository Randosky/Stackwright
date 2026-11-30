class CreateExploreLibrary < ActiveRecord::Migration[8.1]
  def change
    create_table :explore_items do |t|
      t.string :slug, null: false
      t.timestamps
    end
    add_index :explore_items, :slug, unique: true

    create_table :explore_revisions do |t|
      t.references :explore_item, null: false, foreign_key: true
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.integer :number, null: false
      t.string :kind, null: false
      t.string :title, null: false
      t.text :summary, null: false
      t.text :body, null: false
      t.jsonb :related, default: [], null: false
      t.jsonb :data, default: {}, null: false
      t.string :origin, default: "import", null: false
      t.string :checksum, null: false
      t.string :base_checksum
      t.datetime :published_at
      t.timestamps
    end
    add_index :explore_revisions, [ :explore_item_id, :number ], unique: true
    add_index :explore_revisions, :explore_item_id, unique: true, where: "published_at IS NULL", name: "explore_one_draft"
    add_check_constraint :explore_revisions, "kind IN ('simulation', 'lab', 'architecture', 'term', 'history')",
      name: "explore_revisions_valid_kind"

    add_index :explore_revisions,
      "to_tsvector('simple'::regconfig, title || ' ' || summary || ' ' || body || ' ' || data::text)",
      using: :gin, where: "published_at IS NOT NULL", name: "explore_published_search"
  end
end
