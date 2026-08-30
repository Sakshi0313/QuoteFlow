# QuoteFlow

A quotation management web application for software and finance companies. Built as part of a Software Developer Intern technical assignment.

## Features

- Secure login and sign up with Supabase Authentication
- Create quotations with customer and product details
- Auto-calculation of Gross Amount, Discount, Net, Subtotal, GST (18%), and Grand Total
- Save quotations to Supabase database
- View all quotations in a clean table
- View individual quotation in professional document format
- Edit existing quotations
- Delete quotations with confirmation
- Dark / Light theme toggle
- Responsive and professional UI
- Auto-generated quotation numbers (QT-001, QT-002, ...)

## Technology Stack

- React.js (Vite)
- Supabase (PostgreSQL Database + Authentication)
- Tailwind CSS
- React Router DOM
- Vercel (Deployment)
- Git & GitHub (Version Control)

## Installation

```bash
git clone https://github.com/your-username/quoteflow.git
cd quoteflow
npm install
```

## Environment Variables

Create a `.env` file in the root directory (see `.env.example`):

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Supabase Setup

1. Create a new project at https://supabase.com
2. Go to SQL Editor and run:

```sql
create table quotations (
  id uuid default gen_random_uuid() primary key,
  quotation_number text not null,
  customer_name text not null,
  company_name text,
  email text,
  phone text,
  quotation_date date not null,
  valid_until date,
  subtotal numeric,
  gst numeric,
  total numeric,
  created_at timestamp default now()
);

create table quotation_items (
  id uuid default gen_random_uuid() primary key,
  quotation_id uuid references quotations(id) on delete cascade,
  product_name text,
  quantity numeric,
  unit_price numeric,
  discount numeric,
  amount numeric
);

alter table quotations enable row level security;
alter table quotation_items enable row level security;

create policy "Allow all for authenticated users" on quotations
  for all using (auth.role() = 'authenticated');

create policy "Allow all for authenticated users" on quotation_items
  for all using (auth.role() = 'authenticated');
```

3. Go to Authentication → Users → Add user → create a test user
4. Copy Project URL and anon key from Project Settings → API into your `.env`

## Test Login Credentials

```
Email: your_test_email@example.com
Password: your_test_password
```

> Replace with your actual Supabase test user credentials before submitting.

## Deployment

Deployed on Vercel: [Live URL here]

To deploy:
1. Push code to GitHub
2. Go to vercel.com → Import project from GitHub
3. Set Root Directory to `quoteflow`
4. Add environment variables (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)
5. Click Deploy

## Environment Variables Reference

| Variable | Description |
|---|---|
| VITE_SUPABASE_URL | Your Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Your Supabase anonymous (public) key |

## Database Structure

**quotations** — stores quotation header info
**quotation_items** — stores line items linked to quotations via `quotation_id` (cascade delete enabled)
