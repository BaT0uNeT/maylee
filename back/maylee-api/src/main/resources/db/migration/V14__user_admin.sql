-- Comptes qui ont accès aux routes /api/admin
alter table app_user add column is_admin boolean not null default false;
