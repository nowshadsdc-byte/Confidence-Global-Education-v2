# Running with Docker

Two containers, defined in `docker-compose.yml`:

| Service | What | Data |
|---|---|---|
| `db` | PostgreSQL 17 | Docker volume `cge-payload-websitev2_pgdata` |
| `app` | The website + Payload admin (Next.js production build) | Uploads in `./public/media` on your disk |

Settings come from `.env` (copy `.env.example` on a new machine). `POSTGRES_USER`, `POSTGRES_PASSWORD` and `POSTGRES_DB` must match the `DATABASE_URL` line.

## Start

```bash
docker compose up -d db              # 1. database first: the build reads it
docker compose up -d --build app     # 2. build and start the site → http://localhost:3000
```

After that, `docker compose up -d` starts both. Repeat step 2 after code changes.

- To use another port, run `APP_PORT=8080 docker compose up -d app`.
- To see the logs, run `docker compose logs -f app`.
- To stop, run `docker compose down`. The data stays in the volume.
- `docker compose down -v` **deletes the database volume**. Only run it if you mean to.

## Local development (`npm run dev`)

`npm run dev` on your machine uses the same Postgres container, through `localhost:5432` in `.env`, so start `db` first. If you run `npm run dev` and the Docker app at the same time, both need port 3000: give the Docker app another port with `APP_PORT`.

## Changing collections or fields

Postgres schema changes go through migrations. Automatic "push" is off, because the database is shared with Docker.

```bash
npm run payload migrate:create my-change   # writes src/migrations/<date>_my-change.ts
npm run payload migrate                    # applies it to the database
```

Commit the migration files. The Docker app also applies any pending migrations when it starts.

## The data from the old SQLite file

The old SQLite file has already been copied into Postgres. `cge-payload-websitev2.db` itself is unchanged, so you can keep it as a backup.

To copy it again, for example into a fresh database on a server:

```bash
docker compose up -d db
npm run payload migrate                     # create the tables
npm run db:copy-from-sqlite                 # copy every row
npm run db:copy-from-sqlite -- --replace    # empty Postgres first, then copy
```

The script checks that the row counts in every table match.

## Backup and restore

```bash
docker compose exec -T db pg_dump -U cge -d cge -Fc > backup.dump
docker compose exec -T db pg_restore -U cge -d cge --clean --if-exists < backup.dump
```

## Notes

- `.env` is passed to the image build as a secret. It is not stored in the image, and `.dockerignore` keeps it, `*.db` files and `public/media` out of the build context.
- On a Linux server, make sure the container user (uid 1001) can write to `./public/media`: `sudo chown -R 1001:1001 public/media`.
- In production, set `NEXT_PUBLIC_SERVER_URL` in `.env` to the real domain before building, because it is built into the site.
