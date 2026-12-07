# Aurium Sports — Open-Map, Local Pack & Geospatial Directory Submission Pack

> **Master NAP (Use Identically Everywhere — Never Vary Punctuation or Abbreviations):**
> - **Brand Name:** `Aurium Sports (The Aurium Academy)`
> - **Legal Entity:** `Aurium Academy Pvt. Ltd.`
> - **Founder & Sports Director:** `Diwas Agasti`
> - **Canonical Website:** `https://www.auriumsports.com`
> - **HQ Street Address:** `House No. 41/11 Ka, Matakumari Marg, Baneshwor Height, Kathmandu 44600, Bagmati Province, Nepal`
> - **Phone / WhatsApp:** `+977-9828978044`
> - **Official Emails:** `auriumsports@gmail.com` | `inquiry@theauriumacademy.com`
> - **Socials:** Instagram (`@auriumsports`), Facebook (`/auriumsports`), TikTok (`@auriumsports`)

---

## 1. OpenStreetMap (OSM) & Overture Maps Node Tags

Submitting accurate, verifiable nodes to [OpenStreetMap](https://www.openstreetmap.org/) automatically feeds **Overture Maps Foundation**, **DuckDuckGo Maps**, **Organic Maps**, **Mapbox**, **Facebook/Meta Places**, and **AI Geospatial Search** pipelines.

### Node 1 — Baneshwor Height HQ (Kathmandu)
- **Coordinates:** `27.6915, 85.3340`
- **OSM Tags:**
```ini
name=Aurium Sports (The Aurium Academy)
alt_name=The Aurium Academy;Aurium Sports HQ
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
amenity=school
website=https://www.auriumsports.com
contact:website=https://www.auriumsports.com/football-academy-kathmandu
phone=+977-9828978044
contact:whatsapp=+977-9828978044
email=auriumsports@gmail.com
addr:housenumber=41/11 Ka
addr:street=Matakumari Marg
addr:suburb=Baneshwor Height
addr:city=Kathmandu
addr:district=Kathmandu
addr:province=Bagmati Province
addr:postcode=44600
addr:country=NP
opening_hours=Mo-Su 06:00-19:00
description=Youth football academy (Ages 3-16), goalkeeper lab, and sports wellbeing center in Baneshwor Height, Kathmandu.
```

### Node 2 — Sinamangal Branch — Orchid Futsal (Kathmandu)
- **Coordinates:** `27.6980, 85.3490`
- **OSM Tags:**
```ini
name=Aurium Sports KTM Branch - Orchid Futsal (Sinamangal)
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
website=https://www.auriumsports.com/locations/sinamangal-kathmandu
phone=+977-9828978044
email=auriumsports@gmail.com
addr:suburb=Sinamangal
addr:city=Kathmandu
addr:district=Kathmandu
addr:province=Bagmati Province
addr:postcode=44600
addr:country=NP
description=Aurium Sports youth football academy branch at Orchid Futsal, Sinamangal, Kathmandu.
```

### Node 3 — Shantinagar Branch — Shantinagar Futsal (Kathmandu)
- **Coordinates:** `27.6889, 85.3458`
- **OSM Tags:**
```ini
name=Aurium Sports KTM Branch - Shantinagar Futsal
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
website=https://www.auriumsports.com/locations/shantinagar-kathmandu
phone=+977-9828978044
email=auriumsports@gmail.com
addr:suburb=Shantinagar
addr:city=Kathmandu
addr:district=Kathmandu
addr:province=Bagmati Province
addr:postcode=44600
addr:country=NP
description=Aurium Sports youth and girls football development branch at Shantinagar Futsal, Kathmandu.
```

### Node 4 — Nikoshera Branch — Dreams Sindhu Futsal (Bhaktapur)
- **Coordinates:** `27.6810, 85.3980`
- **OSM Tags:**
```ini
name=Aurium Sports BKT Branch - Dreams Sindhu Futsal - Nikoshera
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
website=https://www.auriumsports.com/locations/nikoshera-bhaktapur
phone=+977-9828978044
email=auriumsports@gmail.com
addr:suburb=Nikoshera
addr:city=Bhaktapur
addr:district=Bhaktapur
addr:province=Bagmati Province
addr:postcode=44800
addr:country=NP
description=Aurium Sports youth football branch at Dreams Sindhu Futsal, Nikoshera, Bhaktapur.
```

### Node 5 — Sirutar Branch — Countryside Recreation Center (Bhaktapur)
- **Coordinates:** `27.6495, 85.3672`
- **OSM Tags:**
```ini
name=Aurium Sports BKT Branch - Countryside Recreation Center - Sirutar
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
website=https://www.auriumsports.com/locations/sirutar-bhaktapur
phone=+977-9828978044
email=auriumsports@gmail.com
addr:suburb=Sirutar
addr:city=Bhaktapur
addr:district=Bhaktapur
addr:province=Bagmati Province
addr:postcode=44800
addr:country=NP
description=Aurium Sports youth football academy branch at Countryside Recreation Center, Sirutar, Bhaktapur.
```

### Node 6 — Budhanilkantha Branch — Pasikot (Kathmandu)
- **Coordinates:** `27.7680, 85.3560`
- **OSM Tags:**
```ini
name=Aurium Sports Football Club (Pasikot, Budhanilkantha)
operator=Aurium Academy Pvt. Ltd.
club=sport
sport=soccer
leisure=sports_centre
website=https://www.auriumsports.com/locations/budhanilkantha-kathmandu
phone=+977-9828978044
email=auriumsports@gmail.com
addr:suburb=Pasikot
addr:city=Budhanilkantha
addr:district=Kathmandu
addr:province=Bagmati Province
addr:postcode=44600
addr:country=NP
description=Aurium Sports North Kathmandu youth football branch in Pasikot, Budhanilkantha.
```

> **Post-Submission Step:** Once the HQ node is live on OpenStreetMap, copy its exact `https://www.openstreetmap.org/node/<NODE_ID>` URL and update `site.osmUrl` in `src/data/site.ts` so Google and AI crawlers verify the exact OSM entity link via `sameAs`.

---

## 2. Google Business Profile (GBP) Setup & Category Matrix

Use a unified Brand Group in Google Business Profile (`auriumsports@gmail.com`) and verify HQ first, then add each training hub where Aurium holds staffed signage/sessions.

- **Primary Category (Choose One per Listing):**
  - `Soccer club` (recommended for HQ & training hubs) OR `Sports school`
- **Secondary Categories (Add All Applicable):**
  - `Sports school` (if Primary is `Soccer club`)
  - `Youth club`
  - `Athletic club`
  - `Sports complex`
- **Service Areas (Set on HQ & Hubs):**
  - `Kathmandu, Nepal`
  - `Lalitpur, Nepal`
  - `Bhaktapur, Nepal`
  - `Bagmati Province, Nepal`
- **Business Description (750-char limit — Ready to Paste):**
  > Aurium Sports (The Aurium Academy, operated by Aurium Academy Pvt. Ltd.) is a youth football and sports development organization headquartered in Baneshwor Height, Kathmandu, Nepal. Led by Founder & Sports Director Diwas Agasti, we deliver structured football coaching for boys and girls aged 3–16 across 5 Kathmandu Valley branches (Sinamangal, Shantinagar, Sirutar, Nikoshera, and Budhanilkantha). Core offerings include Little Ballers (3–5), Academy Prep (6–8), Foundation (9–12), Youth Development (13–16), Goalkeeper Academy, Girls' Development, Invite-Only Elite squads, Aurium SportsEd school PE/ECA partnerships, B.U.S.T. sports mental wellbeing, NextSportz TPR analytics, and international tournament pathways (Dana Cup, Norway Cup, Yangshuo Cup).
- **Website Links per Branch:**
  - Sinamangal Branch (Orchid Futsal) → `https://www.auriumsports.com/locations/sinamangal-kathmandu`
  - Shantinagar Branch (Shantinagar Futsal) → `https://www.auriumsports.com/locations/shantinagar-kathmandu`
  - Sirutar Branch (Countryside Recreation Center) → `https://www.auriumsports.com/locations/sirutar-bhaktapur`
  - Nikoshera Branch (Dreams Sindhu Futsal) → `https://www.auriumsports.com/locations/nikoshera-bhaktapur`
  - Budhanilkantha Branch (Pasikot) → `https://www.auriumsports.com/locations/budhanilkantha-kathmandu`
- **Appointment / Trial URL:** `https://www.auriumsports.com/schedule`

---

## 3. Apple Business Connect (Apple Maps & Siri Search)

1. Sign in at [businessconnect.apple.com](https://businessconnect.apple.com/) using an Apple ID managed by `auriumsports@gmail.com`.
2. Register Company: `Aurium Academy Pvt. Ltd.` (Brand: `Aurium Sports`).
3. Add **Baneshwor Height HQ** first with exact coordinates (`27.6915, 85.3340`) and verify via official business registration document or utility bill.
4. Set Primary Category: **Soccer Club** / **Sports School**.
5. Add **Action Link:** `Book Trial` → `https://www.auriumsports.com/schedule`.
6. Upload crisp 1200×900 action photography and the square `logo-512.png`.

---

## 4. Bing Places for Business (Powers Bing Search, Copilot & ChatGPT Local Results)

1. Sign in at [bingplaces.com](https://www.bingplaces.com/).
2. Use **"Import from Google Business Profile"** once GBP is verified to keep NAP 100% synced automatically.
3. Confirm categories (`Soccer Club`, `Sports School`, `Youth Organization`), phone (`+977-9828978044`), and canonical website (`https://www.auriumsports.com`).

---

## 5. Overture Maps & Nepal Local Citation Checklist

- [ ] **OpenStreetMap** — Submit HQ + 4 hub nodes with tags above (feeds Overture Maps quarterly release).
- [ ] **Google Business Profile** — Verify HQ + active hubs, upload weekly training photos, and share review link (`https://g.page/r/CZ8XbZDAyw6pEAE/review`) with academy parents.
- [ ] **Apple Business Connect** — Verify HQ Place Card for iOS Maps & Siri.
- [ ] **Bing Places** — Sync from Google Business Profile for Bing & AI Search.
- [ ] **Wikidata / Crunchbase / LinkedIn Company Page** — Create/update official `Aurium Sports (Aurium Academy Pvt. Ltd.)` entity profile with canonical URL `https://www.auriumsports.com` and `Diwas Agasti` as Founder, then add those URLs to `SAME_AS_URLS` in `src/lib/schema.ts`.
