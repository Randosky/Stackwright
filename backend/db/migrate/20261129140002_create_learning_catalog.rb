class CreateLearningCatalog < ActiveRecord::Migration[8.1]
  def change
    create_table :learning_directions do |t|
      t.string :title, null: false
      t.text :description, default: "", null: false
      t.timestamps
    end

    create_table :topics do |t|
      t.references :learning_direction, null: false, foreign_key: true
      t.timestamps
    end

    create_table :topic_revisions do |t|
      t.references :topic, null: false, foreign_key: true
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.integer :number, null: false
      t.string :title, null: false
      t.string :level, null: false
      t.text :body, default: "", null: false
      t.jsonb :sources, default: [], null: false
      t.datetime :published_at
      t.timestamps
    end

    add_index :topic_revisions, [ :topic_id, :number ], unique: true
    add_index :topic_revisions, :topic_id, unique: true, where: "published_at IS NULL", name: "topic_one_draft"

    create_table :roadmaps do |t|
      t.references :learning_direction, null: false, foreign_key: true
      t.timestamps
    end

    create_table :roadmap_revisions do |t|
      t.references :roadmap, null: false, foreign_key: true
      t.references :author, null: false, foreign_key: { to_table: :users }
      t.integer :number, null: false
      t.string :title, null: false
      t.text :description, default: "", null: false
      t.jsonb :topic_ids, default: [], null: false
      t.jsonb :edges, default: [], null: false
      t.datetime :published_at
      t.timestamps
    end

    add_index :roadmap_revisions, [ :roadmap_id, :number ], unique: true
    add_index :roadmap_revisions, :roadmap_id, unique: true, where: "published_at IS NULL", name: "roadmap_one_draft"
  end
end
