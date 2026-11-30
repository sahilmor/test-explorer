-- JEE Main numerical questions: no options, the key holds the number instead of an option.
alter table public.question_answer_keys
  alter column correct_option_id drop not null,
  add column correct_value numeric,
  add constraint answer_key_one_kind check ((correct_option_id is null) <> (correct_value is null));
