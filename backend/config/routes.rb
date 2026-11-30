Rails.application.routes.draw do
  root "home#show"
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api, defaults: { format: :json } do
    resource :status, only: :show, controller: "status"
    resource :session, only: [ :show, :create, :destroy ], controller: "sessions"
    post :register, to: "sessions#register"
    resource :profile, only: :update
    resources :catalog, only: [ :index, :show ], controller: "catalog"
    resources :topics, only: :show do
      resource :learning_state, only: :update
      post "exercises/:exercise_id/hints", to: "exercise_attempts#create"
      patch "exercises/:exercise_id/checks", to: "exercise_attempts#update"
      resources :assessments, only: [ :index, :create ]
      resource :review, only: :create, controller: "topic_reviews"
    end
    resources :learning_states, only: :index
    resources :reviews, only: :index
    resource :recommendations, only: :show
    get "paths/fullstack", to: "paths#fullstack"
    get "projects/taskflow", to: "projects#taskflow"
    get "explore", to: "explore#index"
    get "explore/search", to: "explore#search"
    resources :milestones, only: [], param: :slug do
      resource :progress, only: :update, controller: "milestone_progresses"
      post :hints, to: "milestone_progresses#hint"
    end

    namespace :admin do
      get :catalog, to: "catalog#index"
      resources :directions, only: :create
      resources :topics, :roadmaps, only: [ :create, :update ] do
        post :publish, on: :member
      end
      resources :documents, only: :show
      get "content/diff", to: "content#diff"
      post "content/import", to: "content#import"
      post "content/export", to: "content#export"
      post "content/resolve", to: "content#resolve"
      post "content/publish", to: "content#publish"
    end
  end

  %w[login register profile catalog progress notes bookmarks review paths/fullstack projects/taskflow roadmaps/:id topics/:id].each do |path|
    get path, to: "home#show"
  end

  %w[explore explore/search explore/:kind explore/:kind/:slug sandbox].each do |path|
    get path, to: "home#show"
  end

  %w[admin admin/changelog admin/todo admin/content].each do |path|
    get path, to: "home#admin"
  end
end
