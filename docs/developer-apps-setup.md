# Aurium Sports — Official Developer Apps & OAuth 2.0 Setup Guide

> Use these exact verified production URLs when configuring developer apps for **Aurium Sports (`https://www.auriumsports.com`)**.

## Required Compliance URLs (Live on `auriumsports.com`)
- **Privacy Policy:** `https://www.auriumsports.com/privacy`
- **Terms of Service:** `https://www.auriumsports.com/terms`
- **User Data Deletion:** `https://www.auriumsports.com/data-deletion`

---

## 1. Meta for Developers (Facebook Page + Instagram Business + Reels)
- **Portal:** https://developers.facebook.com/apps/
- **App Type:** Business
- **Products to Add:** Facebook Login for Business, Instagram Graph API, Webhooks
- **Valid OAuth Redirect URI:**
  `https://www.auriumsports.com/api/social/meta/callback`
- **Webhook Callback URL:**
  `https://www.auriumsports.com/api/webhooks/meta`
- **Webhook Verify Token:** Match `META_WEBHOOK_VERIFY_TOKEN` in Vercel
- **Required Scopes (already wired in `/api/social/meta/connect`):**
  `business_management`, `pages_show_list`, `pages_read_engagement`, `pages_manage_posts`, `instagram_basic`, `instagram_content_publish`, `instagram_manage_insights`
- **Env Vars:** `META_APP_ID`, `META_APP_SECRET`, `META_WEBHOOK_VERIFY_TOKEN`

---

## 2. Google Cloud Console (Shared OAuth Client for YouTube + GBP + Google Drive)
- **Portal:** https://console.cloud.google.com/
- **APIs to Enable:**
  1. `YouTube Data API v3`
  2. `YouTube Analytics API`
  3. `Google Drive API`
  4. `Google Business Profile API` (`My Business Account Management API`, `My Business Business Information API`, `Business Profile Performance API`)
- **Authorized Redirect URIs (Add ALL 3 to the single OAuth 2.0 Web Client):**
  1. `https://www.auriumsports.com/api/social/youtube/callback`
  2. `https://www.auriumsports.com/api/social/gbp/callback`
  3. `https://www.auriumsports.com/api/admin/ame/drive/callback`
- **Env Vars:** `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`

---

## 3. TikTok for Developers (Login Kit + Content Posting API)
- **Portal:** https://developers.tiktok.com/
- **Products:** Login Kit, Content Posting API
- **Redirect URI:**
  `https://www.auriumsports.com/api/social/tiktok/callback`
- **Scopes:** `user.info.basic`, `video.publish`, `video.upload`, `video.list`
- **Note:** Uses Inbox/Draft upload until TikTok Content Posting API audit approves public Direct Post.
- **Env Vars:** `TIKTOK_CLIENT_KEY`, `TIKTOK_CLIENT_SECRET`

---

## 4. LinkedIn Developers (Company Page: `urn:li:organization:105182970`, `@auriumsports`)
- **Portal:** https://www.linkedin.com/developers/apps
- **Products:** Share on LinkedIn, Sign In with LinkedIn using OpenID Connect, (request) Community Management API
- **Authorized Redirect URL:**
  `https://www.auriumsports.com/api/social/linkedin/callback`
- **Note:** Member posting (`w_member_social`) works immediately; set `LINKEDIN_ENABLE_ORG_SCOPE=true` once Community Management API is approved for Organization Page posting.
- **Env Vars:** `LINKEDIN_CLIENT_ID`, `LINKEDIN_CLIENT_SECRET`
