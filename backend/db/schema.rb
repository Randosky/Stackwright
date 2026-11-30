# This file is auto-generated from the current state of the database. Instead
# of editing this file, please use the migrations feature of Active Record to
# incrementally modify your database, and then regenerate this schema definition.
#
# This file is the source Rails uses to define your schema when running `bin/rails
# db:schema:load`. When creating a new database, `bin/rails db:schema:load` tends to
# be faster and is potentially less error prone than running all of your
# migrations from scratch. Old migrations may fail to apply correctly if those
# migrations use external dependencies or application code.
#
# It's strongly recommended that you check this file into your version control system.

ActiveRecord::Schema[8.1].define(version: 2026_11_30_000000) do
  # These are extensions that must be enabled in order to support this database
  enable_extension "pg_catalog.plpgsql"

  create_table "account_sessions", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.datetime "expires_at", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["expires_at"], name: "index_account_sessions_on_expires_at"
    t.index ["user_id"], name: "index_account_sessions_on_user_id"
  end

  create_table "assessment_attempts", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "topic_id", null: false
    t.bigint "topic_revision_id", null: false
    t.jsonb "answers", default: {}, null: false
    t.integer "auto_correct", default: 0, null: false
    t.integer "auto_total", default: 0, null: false
    t.jsonb "self_review", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["topic_id"], name: "index_assessment_attempts_on_topic_id"
    t.index ["topic_revision_id"], name: "index_assessment_attempts_on_topic_revision_id"
    t.index ["user_id", "topic_id", "created_at"], name: "index_assessment_attempts_on_user_topic_time"
    t.index ["user_id"], name: "index_assessment_attempts_on_user_id"
  end

  create_table "exercise_attempts", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "topic_id", null: false
    t.bigint "topic_revision_id", null: false
    t.string "exercise_id", null: false
    t.integer "hint_level", default: 0, null: false
    t.jsonb "acceptance_checks", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["topic_id"], name: "index_exercise_attempts_on_topic_id"
    t.index ["topic_revision_id"], name: "index_exercise_attempts_on_topic_revision_id"
    t.index ["user_id", "topic_id", "exercise_id"], name: "index_exercise_attempts_on_user_topic_exercise"
    t.index ["user_id"], name: "index_exercise_attempts_on_user_id"
    t.check_constraint "hint_level >= 0 AND hint_level <= 6", name: "exercise_attempts_hint_level"
  end

  create_table "explore_items", force: :cascade do |t|
    t.string "slug", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_explore_items_on_slug", unique: true
  end

  create_table "explore_revisions", force: :cascade do |t|
    t.bigint "explore_item_id", null: false
    t.bigint "author_id", null: false
    t.integer "number", null: false
    t.string "kind", null: false
    t.string "title", null: false
    t.text "summary", null: false
    t.text "body", null: false
    t.jsonb "related", default: [], null: false
    t.jsonb "data", default: {}, null: false
    t.string "origin", default: "import", null: false
    t.string "checksum", null: false
    t.string "base_checksum"
    t.datetime "published_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index "to_tsvector('simple'::regconfig, (((((((title)::text || ' '::text) || summary) || ' '::text) || body) || ' '::text) || (data)::text))", name: "explore_published_search", where: "(published_at IS NOT NULL)", using: :gin
    t.index ["author_id"], name: "index_explore_revisions_on_author_id"
    t.index ["explore_item_id", "number"], name: "index_explore_revisions_on_explore_item_id_and_number", unique: true
    t.index ["explore_item_id"], name: "explore_one_draft", unique: true, where: "(published_at IS NULL)"
    t.index ["explore_item_id"], name: "index_explore_revisions_on_explore_item_id"
    t.check_constraint "kind::text = ANY (ARRAY['simulation'::character varying, 'lab'::character varying, 'architecture'::character varying, 'term'::character varying, 'history'::character varying]::text[])", name: "explore_revisions_valid_kind"
  end

  create_table "learning_directions", force: :cascade do |t|
    t.string "title", null: false
    t.text "description", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "slug", null: false
    t.string "checksum", default: "", null: false
    t.index ["slug"], name: "index_learning_directions_on_slug", unique: true
  end

  create_table "milestone_progresses", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "milestone_id", null: false
    t.bigint "milestone_revision_id"
    t.string "status", default: "not_started", null: false
    t.string "git_url", default: "", null: false
    t.string "git_ref", default: "", null: false
    t.integer "hint_level", default: 0, null: false
    t.jsonb "checklist_checks", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["milestone_id"], name: "index_milestone_progresses_on_milestone_id"
    t.index ["milestone_revision_id"], name: "index_milestone_progresses_on_milestone_revision_id"
    t.index ["user_id", "milestone_id"], name: "index_milestone_progress_on_user_and_milestone", unique: true
    t.index ["user_id"], name: "index_milestone_progresses_on_user_id"
    t.check_constraint "hint_level >= 0 AND hint_level <= 6", name: "milestone_progresses_hint_level"
    t.check_constraint "status::text = ANY (ARRAY['not_started'::character varying::text, 'in_progress'::character varying::text, 'done'::character varying::text])", name: "milestone_progresses_status"
  end

  create_table "milestone_revisions", force: :cascade do |t|
    t.bigint "milestone_id", null: false
    t.bigint "author_id", null: false
    t.integer "number", null: false
    t.string "title", null: false
    t.text "description", default: "", null: false
    t.jsonb "topic_ids", default: [], null: false
    t.jsonb "knowledge", default: [], null: false
    t.text "requirements", default: "", null: false
    t.jsonb "acceptance", default: [], null: false
    t.text "testing_notes", default: "", null: false
    t.jsonb "checklist", default: [], null: false
    t.jsonb "hints", default: [], null: false
    t.text "reference", default: "", null: false
    t.jsonb "source_urls", default: [], null: false
    t.datetime "published_at"
    t.string "checksum", default: "", null: false
    t.string "base_checksum"
    t.string "origin", default: "panel", null: false
    t.text "change_summary", default: "", null: false
    t.string "significance"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["author_id"], name: "index_milestone_revisions_on_author_id"
    t.index ["milestone_id", "number"], name: "index_milestone_revisions_on_milestone_id_and_number", unique: true
    t.index ["milestone_id"], name: "index_milestone_revisions_on_milestone_id"
    t.index ["milestone_id"], name: "milestone_one_draft", unique: true, where: "(published_at IS NULL)"
    t.check_constraint "origin::text = ANY (ARRAY['panel'::character varying::text, 'import'::character varying::text])", name: "milestone_revisions_origin"
  end

  create_table "milestones", force: :cascade do |t|
    t.string "slug", null: false
    t.datetime "archived_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["slug"], name: "index_milestones_on_slug", unique: true
  end

  create_table "progress_events", force: :cascade do |t|
    t.bigint "topic_learning_state_id", null: false
    t.bigint "topic_revision_id", null: false
    t.string "status", null: false
    t.boolean "theory_completed", null: false
    t.boolean "practice_completed", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["topic_learning_state_id"], name: "index_progress_events_on_topic_learning_state_id"
    t.index ["topic_revision_id"], name: "index_progress_events_on_topic_revision_id"
  end

  create_table "roadmap_revisions", force: :cascade do |t|
    t.bigint "roadmap_id", null: false
    t.bigint "author_id", null: false
    t.integer "number", null: false
    t.string "title", null: false
    t.text "description", default: "", null: false
    t.jsonb "topic_ids", default: [], null: false
    t.jsonb "edges", default: [], null: false
    t.datetime "published_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "checksum", default: "", null: false
    t.string "base_checksum"
    t.string "origin", default: "panel", null: false
    t.text "change_summary", default: "", null: false
    t.string "significance"
    t.index ["author_id"], name: "index_roadmap_revisions_on_author_id"
    t.index ["roadmap_id", "number"], name: "index_roadmap_revisions_on_roadmap_id_and_number", unique: true
    t.index ["roadmap_id"], name: "index_roadmap_revisions_on_roadmap_id"
    t.index ["roadmap_id"], name: "roadmap_one_draft", unique: true, where: "(published_at IS NULL)"
    t.check_constraint "origin::text = ANY (ARRAY['panel'::character varying::text, 'import'::character varying::text])", name: "roadmap_revisions_origin"
  end

  create_table "roadmaps", force: :cascade do |t|
    t.bigint "learning_direction_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "slug", null: false
    t.datetime "archived_at"
    t.index ["learning_direction_id"], name: "index_roadmaps_on_learning_direction_id"
    t.index ["slug"], name: "index_roadmaps_on_slug", unique: true
  end

  create_table "topic_learning_states", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "topic_id", null: false
    t.bigint "topic_revision_id"
    t.string "status", default: "not_started", null: false
    t.boolean "bookmarked", default: false, null: false
    t.boolean "theory_completed", default: false, null: false
    t.boolean "practice_completed", default: false, null: false
    t.text "note", default: "", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.bigint "review_requested_revision_id"
    t.index ["review_requested_revision_id"], name: "index_topic_learning_states_on_review_requested_revision_id"
    t.index ["topic_id"], name: "index_topic_learning_states_on_topic_id"
    t.index ["topic_revision_id"], name: "index_topic_learning_states_on_topic_revision_id"
    t.index ["user_id", "topic_id"], name: "index_topic_learning_states_on_user_id_and_topic_id", unique: true
    t.index ["user_id"], name: "index_topic_learning_states_on_user_id"
    t.check_constraint "status::text = ANY (ARRAY['not_started'::character varying::text, 'in_progress'::character varying::text, 'theory_completed'::character varying::text, 'practice_completed'::character varying::text, 'mastered'::character varying::text, 'needs_review'::character varying::text])", name: "topic_learning_states_valid_status"
  end

  create_table "topic_review_events", force: :cascade do |t|
    t.bigint "topic_review_schedule_id", null: false
    t.bigint "topic_revision_id", null: false
    t.string "rating", null: false
    t.integer "interval_days_after", null: false
    t.date "next_review_on", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["topic_review_schedule_id"], name: "index_review_events_on_schedule"
    t.index ["topic_revision_id"], name: "index_topic_review_events_on_topic_revision_id"
  end

  create_table "topic_review_schedules", force: :cascade do |t|
    t.bigint "user_id", null: false
    t.bigint "topic_id", null: false
    t.date "last_reviewed_on"
    t.date "next_review_on", null: false
    t.integer "interval_days", default: 0, null: false
    t.integer "success_count", default: 0, null: false
    t.integer "failure_count", default: 0, null: false
    t.string "last_rating"
    t.string "algorithm", default: "simple-v1", null: false
    t.jsonb "algorithm_params", default: {}, null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["next_review_on"], name: "index_topic_review_schedules_on_next_review_on"
    t.index ["topic_id"], name: "index_topic_review_schedules_on_topic_id"
    t.index ["user_id", "topic_id"], name: "index_topic_reviews_on_user_and_topic", unique: true
    t.index ["user_id"], name: "index_topic_review_schedules_on_user_id"
  end

  create_table "topic_revisions", force: :cascade do |t|
    t.bigint "topic_id", null: false
    t.bigint "author_id", null: false
    t.integer "number", null: false
    t.string "title", null: false
    t.string "level", null: false
    t.text "body", default: "", null: false
    t.jsonb "sources", default: [], null: false
    t.datetime "published_at"
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "checksum", default: "", null: false
    t.string "base_checksum"
    t.string "origin", default: "panel", null: false
    t.text "change_summary", default: "", null: false
    t.string "significance"
    t.jsonb "prerequisites", default: [], null: false
    t.jsonb "exercises", default: [], null: false
    t.jsonb "questions", default: [], null: false
    t.jsonb "review_prompts", default: [], null: false
    t.index ["author_id"], name: "index_topic_revisions_on_author_id"
    t.index ["topic_id", "number"], name: "index_topic_revisions_on_topic_id_and_number", unique: true
    t.index ["topic_id"], name: "index_topic_revisions_on_topic_id"
    t.index ["topic_id"], name: "topic_one_draft", unique: true, where: "(published_at IS NULL)"
    t.check_constraint "origin::text = ANY (ARRAY['panel'::character varying::text, 'import'::character varying::text])", name: "topic_revisions_origin"
  end

  create_table "topics", force: :cascade do |t|
    t.bigint "learning_direction_id", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.string "slug", null: false
    t.datetime "archived_at"
    t.index ["learning_direction_id"], name: "index_topics_on_learning_direction_id"
    t.index ["slug"], name: "index_topics_on_slug", unique: true
  end

  create_table "users", force: :cascade do |t|
    t.string "email", null: false
    t.string "password_digest", null: false
    t.string "name", null: false
    t.string "role", default: "student", null: false
    t.string "theme", default: "system", null: false
    t.datetime "created_at", null: false
    t.datetime "updated_at", null: false
    t.index ["email"], name: "index_users_on_email", unique: true
    t.check_constraint "role::text = ANY (ARRAY['student'::character varying::text, 'admin'::character varying::text])", name: "users_valid_role"
    t.check_constraint "theme::text = ANY (ARRAY['system'::character varying::text, 'light'::character varying::text, 'dark'::character varying::text])", name: "users_valid_theme"
  end

  add_foreign_key "account_sessions", "users"
  add_foreign_key "assessment_attempts", "topic_revisions"
  add_foreign_key "assessment_attempts", "topics"
  add_foreign_key "assessment_attempts", "users"
  add_foreign_key "exercise_attempts", "topic_revisions"
  add_foreign_key "exercise_attempts", "topics"
  add_foreign_key "exercise_attempts", "users"
  add_foreign_key "explore_revisions", "explore_items"
  add_foreign_key "explore_revisions", "users", column: "author_id"
  add_foreign_key "milestone_progresses", "milestone_revisions"
  add_foreign_key "milestone_progresses", "milestones"
  add_foreign_key "milestone_progresses", "users"
  add_foreign_key "milestone_revisions", "milestones"
  add_foreign_key "milestone_revisions", "users", column: "author_id"
  add_foreign_key "progress_events", "topic_learning_states"
  add_foreign_key "progress_events", "topic_revisions"
  add_foreign_key "roadmap_revisions", "roadmaps"
  add_foreign_key "roadmap_revisions", "users", column: "author_id"
  add_foreign_key "roadmaps", "learning_directions"
  add_foreign_key "topic_learning_states", "topic_revisions"
  add_foreign_key "topic_learning_states", "topic_revisions", column: "review_requested_revision_id"
  add_foreign_key "topic_learning_states", "topics"
  add_foreign_key "topic_learning_states", "users"
  add_foreign_key "topic_review_events", "topic_review_schedules"
  add_foreign_key "topic_review_events", "topic_revisions"
  add_foreign_key "topic_review_schedules", "topics"
  add_foreign_key "topic_review_schedules", "users"
  add_foreign_key "topic_revisions", "topics"
  add_foreign_key "topic_revisions", "users", column: "author_id"
  add_foreign_key "topics", "learning_directions"
end
