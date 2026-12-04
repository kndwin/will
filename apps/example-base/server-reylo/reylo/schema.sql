create table invoices (
  id text primary key not null,
  customer text not null,
  total integer not null check (total > 0),
  status text not null,
  receipt text not null
);
