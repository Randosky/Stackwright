class CreateTopicLearningStates < ActiveRecord::Migration[8.1]
  def change
    create_table :topic_learning_states do |t|
      t.references :user, null: false, foreign_key: true
      t.references :topic, null: false, foreign_key: true
      t.references :topic_revision, foreign_key: true
      t.string :status, default: "not_started", null: false
      t.boolean :bookmarked, default: false, null: false
      t.boolean :theory_completed, default: false, null: false
      t.boolean :practice_completed, default: false, null: false
      t.text :note, default: "", null: false
      t.timestamps
    end
    add_index :topic_learning_states, [ :user_id, :topic_id ], unique: true
    add_check_constraint :topic_learning_states,
      "status IN ('not_started', 'in_progress', 'theory_completed', 'practice_completed', 'mastered', 'needs_review')",
      name: "topic_learning_states_valid_status"

    create_table :progress_events do |t|
      t.references :topic_learning_state, null: false, foreign_key: true
      t.references :topic_revision, null: false, foreign_key: true
      t.string :status, null: false
      t.boolean :theory_completed, null: false
      t.boolean :practice_completed, null: false
      t.timestamps
    end
  end
end
