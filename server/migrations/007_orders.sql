-- Real orders without online payment. Money is whole cents. Nothing here can mark an order as paid:
-- that arrives with the payment gateway.

-- Numbers people can read and quote. The row lock hands out each number once.
CREATE TABLE public.reference_counters (
  prefix text NOT NULL,
  year int NOT NULL,
  last_number int NOT NULL,
  PRIMARY KEY (prefix, year)
);

CREATE TABLE public.promo_codes (
  code text PRIMARY KEY CHECK (code = upper(btrim(code)) AND code <> ''),
  percent_off int NOT NULL CHECK (percent_off BETWEEN 1 AND 100),
  description text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  -- Null for no limit.
  ends_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);

INSERT INTO public.promo_codes (code, percent_off, description) VALUES
  ('SCHOLAR15', 15, '15% academic discount'),
  ('LIBRARY20', 20, '20% library and institution discount');

CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT uuidv7(),
  number text NOT NULL UNIQUE,
  -- No ON DELETE: an account with orders cannot be removed by accident.
  user_id uuid NOT NULL REFERENCES public.users (id),
  idempotency_key uuid NOT NULL,
  request_hash bytea NOT NULL,
  status text NOT NULL CHECK (status IN ('awaiting_payment', 'no_payment_due', 'cancelled')),
  currency text NOT NULL CHECK (currency ~ '^[A-Z]{3}$'),
  subtotal_cents bigint NOT NULL CHECK (subtotal_cents >= 0),
  discount_cents bigint NOT NULL CHECK (discount_cents BETWEEN 0 AND subtotal_cents),
  total_cents bigint NOT NULL GENERATED ALWAYS AS (subtotal_cents - discount_cents) STORED,
  -- A copy, so changing a code later does not change old orders.
  promo_code text,
  payment_preference text NOT NULL CHECK (payment_preference IN ('purchase_order', 'grant', 'card')),
  customer_name text NOT NULL,
  customer_email text NOT NULL,
  institution text NOT NULL,
  street text NOT NULL,
  city text NOT NULL,
  country text NOT NULL,
  postal_code text NOT NULL,
  placed_at timestamptz NOT NULL DEFAULT now(),
  cancelled_at timestamptz,
  handled_at timestamptz,
  UNIQUE (user_id, idempotency_key),
  CHECK ((status = 'cancelled') = (cancelled_at IS NOT NULL))
);
CREATE INDEX orders_user_recent_idx ON public.orders (user_id, placed_at DESC);
CREATE INDEX orders_recent_idx ON public.orders (placed_at DESC);
CREATE INDEX orders_open_idx ON public.orders (placed_at DESC) WHERE handled_at IS NULL;

-- What was ordered, as it was on that day. Not linked to the book, which may change or disappear.
CREATE TABLE public.order_items (
  order_id uuid NOT NULL REFERENCES public.orders (id) ON DELETE CASCADE,
  position int NOT NULL,
  book_slug text NOT NULL,
  format text NOT NULL,
  title text NOT NULL,
  isbn text NOT NULL,
  quantity int NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  unit_price_cents bigint NOT NULL CHECK (unit_price_cents >= 0),
  PRIMARY KEY (order_id, position),
  UNIQUE (order_id, book_slug, format)
);
