# LOLLIPOP - Real Build

## 1. Terminal - start
```bash
cd lollipop-app
npm install
cp .env.example .env
# edit .env with your Supabase URL + ANON KEY
npm run dev
# open http://localhost:5173
```

## 2. Supabase - 2 mins
1. supabase.com > New Project
2. SQL Editor > paste supabase/schema.sql > Run
3. Storage > New bucket `dog-photos` > Public ON
4. Settings > API > copy URL + anon key into .env

## 3. Deploy (Vercel)
```bash
npm i -g vercel
vercel
# add VITE_SUPABASE_URL + VITE_SUPABASE_ANON_KEY in Vercel > Settings > Env Vars
```

## What works now
- Wall: 1000x1000 canvas = 1,000,000 pixels, zoom
- Buy modal: Small $1 / Medium $5 / Large $25 / XL $100
- Upload YOUR OWN dog photo -> Supabase Storage
- Front = photo + name, Back = message (140 chars) + 1 link
- Claim saves to Supabase `pixels` table

## Next (v2)
- Stripe webhook: verify payment before insert
- Real allocator: find first free rectangle, no overlap
- Flip card: click pixel -> see back (message + link)
- Admin approve / report
