class ProgressEvent < ApplicationRecord
  belongs_to :topic_learning_state
  belongs_to :topic_revision
end
