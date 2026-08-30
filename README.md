# QuoteFlow

A quotation management web application for software and finance companies.

## Features

- Secure login with Supabase Authentication
- Create quotations with customer and product details
- Auto-calculation of GST, discounts, and grand total
- Save, view, and delete quotations
- Responsive and professional UI

## Technology Stack

- React.js (Vite)
- Supabase (Database + Authentication)
- Tailwind CSS
- React Router DOM
- Vercel (Deployment)

## Installation

```bash
git clone https://github.com/your-username/quoteflow.git
cd quoteflow
npm install
```

## Environment Variables

Create a `.env` file in the root directory:

```
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Supabase Setup

1. Create a new project at https://supabase.com
2. Run the following SQL in the Supabase SQL editor:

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
```

3. Enable Row Level Security (RLS) on both tables
4. Add your Supabase URL and anon key to `.env`

## Deployment

Deployed on Vercel: [Live URL here]

## Environment Variables Reference

| Variable | Description |
|---|---|
| VITE_SUPABASE_URL | Your Supabase project URL |
| VITE_SUPABASE_ANON_KEY | Your Supabase anonymous key |
