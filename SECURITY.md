# Security

## Reporting a vulnerability

Please report security issues privately to **kandulanikhilvarma@gmail.com**
rather than opening a public issue. Include the affected URL or file, steps to
reproduce, and what an attacker could do.

You can expect a reply within three working days and a fix or a plan within
fourteen. Please give us that window before disclosing publicly.

## Scope

- The deployed site and its server actions
- The Supabase schema and row-level security policies in `supabase/migrations/`
- Anything in this repository that handles personal data

## What the design already assumes

- The browser only ever holds the Supabase publishable key. Row-level security
  is the boundary: the anonymous role can insert into `waitlist` and nothing
  else, and cannot read any table.
- No secret key lives in this repository. CI fails if a non-template `.env`
  file or a secret-looking key is committed.
- Waitlist responses are identical for new and existing emails, so the form
  cannot be used to check who has signed up.
