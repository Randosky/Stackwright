class AddContentIdentityAndAssessment < ActiveRecord::Migration[8.1]
  def change
    add_identity :learning_directions, "direction"
    add_identity :topics, "topic"
    add_column :topics, :archived_at, :datetime
    add_identity :roadmaps, "roadmap"
    add_column :roadmaps, :archived_at, :datetime

    add_revision_metadata :topic_revisions
    add_column :topic_revisions, :prerequisites, :jsonb, null: false, default: []
    add_column :topic_revisions, :exercises, :jsonb, null: false, default: []
    add_column :topic_revisions, :questions, :jsonb, null: false, default: []
    add_column :topic_revisions, :review_prompts, :jsonb, null: false, default: []

    add_revision_metadata :roadmap_revisions

    add_reference :topic_learning_states, :review_requested_revision, foreign_key: { to_table: :topic_revisions }

    create_attempts
    create_reviews
    create_milestones
  end

  private
    def add_identity(table, prefix)
      add_column table, :slug, :string
      add_column table, :checksum, :string, null: false, default: "" unless table == :topics || table == :roadmaps
      reversible do |direction|
        direction.up { execute "UPDATE #{table} SET slug = '#{prefix}-' || id WHERE slug IS NULL" }
      end
      change_column_null table, :slug, false
      add_index table, :slug, unique: true
    end

    def add_revision_metadata(table)
      add_column table, :checksum, :string, null: false, default: ""
      add_column table, :base_checksum, :string
      add_column table, :origin, :string, null: false, default: "panel"
      add_column table, :change_summary, :text, null: false, default: ""
      add_column table, :significance, :string
      add_check_constraint table, "origin IN ('panel', 'import')", name: "#{table}_origin"
    end

    def create_attempts
      create_table :exercise_attempts do |t|
        t.references :user, null: false, foreign_key: true
        t.references :topic, null: false, foreign_key: true
        t.references :topic_revision, null: false, foreign_key: true
        t.string :exercise_id, null: false
        t.integer :hint_level, null: false, default: 0
        t.jsonb :acceptance_checks, null: false, default: {}
        t.timestamps
      end
      add_index :exercise_attempts, [ :user_id, :topic_id, :exercise_id ], name: "index_exercise_attempts_on_user_topic_exercise"
      add_check_constraint :exercise_attempts, "hint_level BETWEEN 0 AND 6", name: "exercise_attempts_hint_level"

      create_table :assessment_attempts do |t|
        t.references :user, null: false, foreign_key: true
        t.references :topic, null: false, foreign_key: true
        t.references :topic_revision, null: false, foreign_key: true
        t.jsonb :answers, null: false, default: {}
        t.integer :auto_correct, null: false, default: 0
        t.integer :auto_total, null: false, default: 0
        t.jsonb :self_review, null: false, default: {}
        t.timestamps
      end
      add_index :assessment_attempts, [ :user_id, :topic_id, :created_at ], name: "index_assessment_attempts_on_user_topic_time"
    end

    def create_reviews
      create_table :topic_review_schedules do |t|
        t.references :user, null: false, foreign_key: true
        t.references :topic, null: false, foreign_key: true
        t.date :last_reviewed_on
        t.date :next_review_on, null: false
        t.integer :interval_days, null: false, default: 0
        t.integer :success_count, null: false, default: 0
        t.integer :failure_count, null: false, default: 0
        t.string :last_rating
        t.string :algorithm, null: false, default: "simple-v1"
        t.jsonb :algorithm_params, null: false, default: {}
        t.timestamps
      end
      add_index :topic_review_schedules, [ :user_id, :topic_id ], unique: true, name: "index_topic_reviews_on_user_and_topic"
      add_index :topic_review_schedules, :next_review_on

      create_table :topic_review_events do |t|
        t.references :topic_review_schedule, null: false, foreign_key: true, index: { name: "index_review_events_on_schedule" }
        t.references :topic_revision, null: false, foreign_key: true
        t.string :rating, null: false
        t.integer :interval_days_after, null: false
        t.date :next_review_on, null: false
        t.timestamps
      end
    end

    def create_milestones
      create_table :milestones do |t|
        t.string :slug, null: false
        t.datetime :archived_at
        t.timestamps
      end
      add_index :milestones, :slug, unique: true

      create_table :milestone_revisions do |t|
        t.references :milestone, null: false, foreign_key: true
        t.references :author, null: false, foreign_key: { to_table: :users }
        t.integer :number, null: false
        t.string :title, null: false
        t.text :description, null: false, default: ""
        t.jsonb :topic_ids, null: false, default: []
        t.jsonb :knowledge, null: false, default: []
        t.text :requirements, null: false, default: ""
        t.jsonb :acceptance, null: false, default: []
        t.text :testing_notes, null: false, default: ""
        t.jsonb :checklist, null: false, default: []
        t.jsonb :hints, null: false, default: []
        t.text :reference, null: false, default: ""
        t.jsonb :source_urls, null: false, default: []
        t.datetime :published_at
        t.string :checksum, null: false, default: ""
        t.string :base_checksum
        t.string :origin, null: false, default: "panel"
        t.text :change_summary, null: false, default: ""
        t.string :significance
        t.timestamps
      end
      add_index :milestone_revisions, [ :milestone_id, :number ], unique: true
      add_index :milestone_revisions, :milestone_id, unique: true, where: "published_at IS NULL", name: "milestone_one_draft"
      add_check_constraint :milestone_revisions, "origin IN ('panel', 'import')", name: "milestone_revisions_origin"

      create_table :milestone_progresses do |t|
        t.references :user, null: false, foreign_key: true
        t.references :milestone, null: false, foreign_key: true
        t.references :milestone_revision, foreign_key: true
        t.string :status, null: false, default: "not_started"
        t.string :git_url, null: false, default: ""
        t.string :git_ref, null: false, default: ""
        t.integer :hint_level, null: false, default: 0
        t.jsonb :checklist_checks, null: false, default: {}
        t.timestamps
      end
      add_index :milestone_progresses, [ :user_id, :milestone_id ], unique: true, name: "index_milestone_progress_on_user_and_milestone"
      add_check_constraint :milestone_progresses,
        "status IN ('not_started', 'in_progress', 'done')",
        name: "milestone_progresses_status"
      add_check_constraint :milestone_progresses, "hint_level BETWEEN 0 AND 6", name: "milestone_progresses_hint_level"
    end
end
