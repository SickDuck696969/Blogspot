# Daybook

A private personal diary. The static UI needs no build step. Add the Supabase project settings to enable email sign-in and sync across devices.

## Deploy

The Supabase setup must be complete before publishing so the public site opens behind the sign-in screen.

### Vercel

1. Put this folder in a **private** GitHub repository, or deploy this folder with the Vercel CLI.
2. In Vercel, import the repository (or run `vercel --prod` from this folder after `vercel login`). Choose **Other** as the framework, leave the build command empty, and use `.` as the output directory.
3. After the first deployment, add its `https://…vercel.app` URL to Supabase Authentication → URL Configuration as both the Site URL and an allowed redirect URL.
4. Open the deployed URL, request the sign-in link, and confirm the entries load.

Keep the GitHub repository private. The app's Supabase anon/publishable key is public by design; the SQL row policies protect diary data.

## Private sign-in and cloud sync

1. Create a Supabase project.
2. Open [`supabase/schema.sql`](supabase/schema.sql), copy its contents, paste them into Supabase **SQL Editor**, and click **Run**. Do not paste the filename.
3. In Supabase **Authentication → Users**, invite `ptp2709@gmail.com`. Disable public sign-ups under the email provider settings.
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

The diary stays behind the sign-in screen, and database access is enforced by Supabase policies as well as the UI. Entries sync to the project so the owner can sign in from different devices. The Supabase SDK loads from jsDelivr.

## Writing tools

Rich text formatting, headings, quotes, bulleted and numbered lists, checklists, links, images by URL, undo/redo, search, tags, favorites, drafts, word count, reading time, autosave, entry duplication, and entry deletion are included. Use **N** for a new entry and **Ctrl/⌘ K** to focus search.

Switch between English and Vietnamese with the language selector. Choose Sage, Sand, Rose, or Sky for the page background. Each entry can include a background track using a direct HTTPS URL to an MP3, WAV, or OGG file; playback is user controlled and loops while playing.

Mood check-ins are saved per entry. The writing-prompt button inserts a short prompt at the cursor. Focus mode hides navigation and the entry list (`Alt+Shift+F` toggles it). Entry cards and controls use short transitions and respect reduced-motion preferences.

Before Supabase is configured, the app remains in local-only mode. Use **Export diary** regularly to download a JSON backup; **Import backup** restores entries from that file. On first sign-in with cloud sync configured, local entries from that browser are copied into the account. Exporting an individual entry downloads a text file. Google Fonts are loaded remotely when available; the site falls back to system fonts if offline.
