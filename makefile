dev:
	docker compose watch nextjs-dev

migrate:
	npm run db:generate
	npm run db:migrate
