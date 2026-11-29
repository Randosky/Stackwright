FROM node:24.21.0-bookworm-slim AS frontend-dependencies
WORKDIR /frontend
RUN corepack enable && corepack prepare yarn@1.22.22 --activate \
    && chown node:node /frontend
COPY --chown=node:node frontend/package.json frontend/yarn.lock ./
USER node
RUN yarn install --frozen-lockfile

FROM frontend-dependencies AS frontend-development
COPY --chown=node:node frontend/ ./
EXPOSE 5173
CMD ["yarn", "dev"]

FROM frontend-dependencies AS frontend-build
COPY --chown=node:node frontend/ ./
RUN yarn build

FROM ruby:3.4.13-slim-bookworm AS ruby-base
WORKDIR /rails
ENV BUNDLE_FROZEN=1
RUN apt-get update && apt-get install -y --no-install-recommends libpq5 \
    && rm -rf /var/lib/apt/lists/* \
    && groupadd --system --gid 1000 app \
    && useradd --system --uid 1000 --gid app --create-home app \
    && install -d -o app -g app log tmp tmp/pids

FROM ruby-base AS ruby-build
RUN apt-get update && apt-get install -y --no-install-recommends build-essential libpq-dev \
    && rm -rf /var/lib/apt/lists/*
COPY backend/Gemfile backend/Gemfile.lock ./

FROM ruby-build AS development-gems
RUN bundle install

FROM ruby-base AS backend-development
COPY --from=development-gems /usr/local/bundle/ /usr/local/bundle/
COPY --chown=app:app backend/ ./
USER app
EXPOSE 3000
ENTRYPOINT ["bin/docker-entrypoint"]
CMD ["bin/rails", "server", "-b", "0.0.0.0"]

FROM ruby-build AS production-gems
ENV BUNDLE_WITHOUT=development:test
RUN bundle install

FROM ruby-base AS production
ENV RAILS_ENV=production BUNDLE_WITHOUT=development:test
COPY --from=production-gems /usr/local/bundle/ /usr/local/bundle/
COPY --chown=app:app backend/ ./
COPY --chown=app:app CHANGELOG.md TODO.md project_docs/
COPY --chown=app:app content/ content/
COPY --chown=app:app --from=frontend-build /frontend/dist/ public/frontend/
USER app
EXPOSE 3000
ENTRYPOINT ["bin/docker-entrypoint"]
CMD ["bin/rails", "server", "-b", "0.0.0.0"]
