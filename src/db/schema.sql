DROP TABLE IF EXISTS comments, ticket_history, tickets, sites, users CASCADE;

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('admin','manager','engineer')),
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sites (
  id         SERIAL PRIMARY KEY,
  code       TEXT NOT NULL UNIQUE,
  name       TEXT NOT NULL,
  region     TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE tickets (
  id              SERIAL PRIMARY KEY,
  site_id         INT NOT NULL REFERENCES sites(id),
  title           TEXT NOT NULL,
  description     TEXT NOT NULL,
  priority        TEXT NOT NULL CHECK (priority IN ('critical','high','medium','low')),
  status          TEXT NOT NULL DEFAULT 'open'
                  CHECK (status IN ('open','assigned','in_progress','resolved','closed')),
  assignee_id     INT REFERENCES users(id),
  created_by      INT NOT NULL REFERENCES users(id),
  resolution_note TEXT,
  due_at          TIMESTAMPTZ NOT NULL,
  resolved_at     TIMESTAMPTZ,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE ticket_history (
  id          SERIAL PRIMARY KEY,
  ticket_id   INT NOT NULL REFERENCES tickets(id),
  changed_by  INT NOT NULL REFERENCES users(id),
  field       TEXT NOT NULL,
  old_value   TEXT,
  new_value   TEXT,
  note        TEXT,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE comments (
  id         SERIAL PRIMARY KEY,
  ticket_id  INT NOT NULL REFERENCES tickets(id),
  user_id    INT NOT NULL REFERENCES users(id),
  body       TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX idx_tickets_status   ON tickets(status);
CREATE INDEX idx_tickets_assignee ON tickets(assignee_id);
CREATE INDEX idx_tickets_site     ON tickets(site_id);
CREATE INDEX idx_history_ticket   ON ticket_history(ticket_id);