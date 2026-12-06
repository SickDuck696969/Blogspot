# Daybook

A public reading journal with owner-only publishing and signed-in reader comments. The static UI needs no build step. Supabase provides authentication, public published-post reads, comments, and owner-only post changes.

## Deploy

The Supabase setup must be complete before publishing so visitors can read published entries and sign in to comment.

### Vercel

1. Put this folder in a **private** GitHub repository, or deploy this folder with the Vercel CLI.
2. In Vercel, import the repository (or run `vercel --prod` from this folder after `vercel login`). Choose **Other** as the framework, leave the build command empty, and use `.` as the output directory.
3. After the first deployment, add its `https://…vercel.app` URL to Supabase Authentication → URL Configuration as both the Site URL and an allowed redirect URL.
4. Open the deployed URL as a visitor and confirm published entries are readable. Sign in to verify comments; only the owner account can publish entries.

Keep the GitHub repository private. The app's Supabase anon/publishable key is public by design; the SQL row policies protect diary data.

## Supabase access and cloud sync

1. Create a Supabase project.
2. Open [`supabase/schema.sql`](supabase/schema.sql), copy its contents, paste them into Supabase **SQL Editor**, and click **Run**. Do not paste the filename. Re-run this script when updating an existing project to install the public viewer and comment access rules.
3. In Supabase **Authentication → Sign In / Providers**, enable email sign-in and allow sign-ups so readers can create accounts to comment. The database still restricts post writes to `ptp2709@gmail.com`; signed-in readers only receive comment permissions.
4. In Supabase, click **Connect** to copy the Project URL and publishable key. They are also in **Project Settings → API Keys**. Use the Project URL (`https://<project-ref>.supabase.co`), not the Supabase dashboard address (`https://supabase.com/dashboard/...`). Open [`config.js`](config.js) and replace its empty values:

   ```js
   window.DAYBOOK_CONFIG = {
     supabaseUrl: 'https://YOUR-PROJECT-REF.supabase.co',
     supabaseAnonKey: 'sb_publishable_YOUR_PUBLIC_KEY'
   };
   ```

   Use the publishable key (`sb_publishable_…`) or legacy anon key. Never use a secret key (`sb_secret_…`) or `service_role` key in browser code.
5. Publish the folder. For Vercel, put it in a **private GitHub repository**, then in Vercel choose **Add New → Project** and import that repository. Select **Other**, leave the build command empty, and set the output directory to `.`.
6. Copy the deployed URL, such as `https://your-diary.vercel.app`. In Supabase open **Authentication → URL Configuration**. Set **Site URL** to that URL and add the same exact URL to **Redirect URLs**. The sign-in link returns to this address.

Published entries are public. Unpublished drafts are visible only to the owner. Signed-in readers can comment on published entries; only `ptp2709@gmail.com` can create, edit, publish, unpublish, or delete entries. Supabase row-level security enforces these rules in the database. The Supabase SDK loads from jsDelivr.

## Writing tools

Rich text formatting, headings, quotes, bulleted and numbered lists, checklists, links, images by URL, undo/redo, search, tags, favorites, private drafts, explicit publish/unpublish, word count, reading time, autosave, entry duplication, entry deletion, and comments are included. Use **N** for a new entry, **Ctrl/⌘ K** to focus search, and **Alt+Shift+F** to toggle focus mode.

Switch between English and Vietnamese with the language selector. Choose Sage, Sand, Rose, or Sky for the page background. Each entry can include a background track using a direct HTTPS URL to an MP3, WAV, or OGG file; playback is user controlled and loops while playing.

The writing-prompt button inserts a short prompt at the cursor. Focus mode hides navigation and the entry list. Entry cards, post changes, comments, and controls use short transitions and respect reduced-motion preferences.

Before Supabase is configured, the app remains in local-only owner mode. Use **Export diary** for a JSON backup; **Import backup** restores entries. On the owner's first sign-in, local entries from that browser are copied to the database; titled entries are published, and drafts remain private. Exporting an individual entry downloads a text file. Google Fonts are loaded remotely when available; the site falls back to system fonts if offline.
