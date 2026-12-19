# How to update davidokunlola.com

You never need to edit code. You describe the change to Claude, check it on your own computer, and Claude publishes it.

## 1. Ask for a change

Open this project folder in Claude and say what you want. Any of these work:

- **Describe it:** "On the About page, make the photos smaller."
- **Point at Figma:** paste the link to the frame you changed and say "match this".
- **Show a reference:** paste a screenshot or a link to a site you like and say what you like about it.
- **Send content:** paste the real text, or drop in images, and say where they go.

Several changes in one message is fine.

## 2. Check it before it goes live

Ask Claude to "show me locally". It opens the site on your own computer at `http://localhost:8787`. Nobody else can see that address. Look it over on desktop and phone sizes, and ask for tweaks until you are happy.

## 3. Publish

Say "publish it" (or "upload it"). Claude sends the change to GitHub, and Cloudflare puts it on davidokunlola.com by itself, usually within two minutes. Claude waits and tells you when it is live.

If you ever see the old version after publishing, refresh the page once.

## 4. Undo something

Say "undo the last change" and Claude reverses it and publishes again. Every published version is kept, so nothing is lost.

## Write or edit a case study

Case studies live in Sanity, a form in your browser. You do not need Claude for the words or the pictures.

1. Go to https://davidokunlola.sanity.studio and sign in.
2. Click **Case studies**, then the one you want. To start a new one, click the pencil icon at the top of the list.
3. Fill in the four tabs: **Listing** (the home tile and the Work lists), **Overview** (the top of the page), **Sections** (everything below it) and **Search** (what Google shows).
4. Click **Publish** at the bottom. Until you do, your changes are a draft that only you can see. Publishing rebuilds the website by itself, and the change is live in about two minutes. If it has not appeared after five, refresh the page once, then ask Claude to check.

**Sections are yours to arrange.** Every case study can have different ones, in any order:

- Click **Add item** and pick a kind: **Text, pictures and video**, **Numbered list** (goals, steps) or **Numbers** (up to three big figures).
- Give it a **Section name**. This is the small label above the section and its entry in the contents list beside the page, so "First draft", "Research" or "Testing" all work.
- Drag a section by its handle to move it. Remove one and it disappears from the page and the contents list.
- **Pictures:** one picture shows on its own. Add two or more and visitors click through them with an arrow on a computer, or see them stacked on a phone. Each picture can have its own caption.
- **GIFs:** add one the same way as a picture. It stays animated.
- **Videos:** in the same list, choose **Video** and upload an MP4. It plays without sound on a loop, like a GIF, and only while it is on screen. Keep videos short and small (5 to 30 seconds, ideally under 15 MB): a screen recording as MP4 looks sharper than a GIF and is far lighter.
- A section with no pictures is fine. On a computer the previous section's picture stays on screen beside it.

Good to know:

- A field you leave empty simply does not show on the page.
- **Position on the Work page** decides the order, and which project is suggested as "Next project".
- A new case study gets its own page, a tile on the home page and a row on the Work page.
- To take a case study off the site, open it, click the arrow beside Publish, and choose **Unpublish**.
- **Changing a case study's address** (the "slug" in the Listing tab) breaks the old address: anyone who saved or shared it, and Google, will get "page not found". If the page has already been live for a while, tell Claude the old and the new address and it will forward one to the other.
- The confidential case study is not in Sanity, because Sanity's free plan lets anyone read what is stored there. Ask Claude to change that one. It is listed on the Work page but is not a tile on the home page.
- **Home tiles**: a case study with **Show on home page** ticked gets a tile. If it has no **Home tile picture (tall)**, the tile shows the middle of its cover picture; upload a tall picture (around 800 × 1040) when you want to choose the crop yourself. **Home order** decides the sequence, lowest first.
- Ask Claude if you want a new field, a different layout, or another kind of content managed this way.

## Add or remove photos on the About page

Once the Drive folder is connected, you do not need Claude for this.

- **Add a photo:** drop it into your photography folder in Google Drive. It appears on the About page within about five minutes. The newest 12 are shown, newest first, and the number in the Photography tab counts every photo in the folder.
- **Remove a photo:** delete it from the folder, or move it out.
- **The label on a photo:** it is the file's name, so rename the file to "Casio watch" and that is what the label says. Photos still called something like IMG_1234 show no label.
- **The icon beside the label:** it is picked from words in the name. "Flower" gets a plant, "Lagos" or "street" a city, "bird" a bird, "traffic" a car, "evening" a sunset, and so on (26 icons). A name that matches nothing gets a camera. Ask Claude to add a word or a new icon.
- **Quality:** your originals in Drive are never changed. The site shows smaller copies sized for the page so it loads quickly.
- **Careful:** anything in that folder is public on the site within minutes. Keep it only for photos you want shown.

The folder link is not stored in this project. It is saved in Cloudflare as a secret called `PHOTOS_DRIVE_FOLDER`, next to a Google key called `GOOGLE_DRIVE_API_KEY`. To point the site at a different folder, change `PHOTOS_DRIVE_FOLDER` the same way as the password below.

## Add an exploration

Explorations live in Sanity too. You do not need Claude to add, change or remove one.

The Exploration page is a board of tiles that visitors move around by scrolling or dragging. Pointing at a tile shows its name, a short description and a link to view it. On a phone, tapping a tile shows the same details with a View button.

1. Go to https://davidokunlola.sanity.studio and sign in.
2. Click **Explorations**. To add one, click the pencil icon at the top of the list. To change one, click it.
3. Fill in the form and click **Publish**. The live site updates by itself in a minute or two.

- **Picture or GIF:** landscape fills the tile best, because the tiles are wider than they are tall.
- **Video:** optional, and plays instead of the picture. Keep it very small (5 to 15 seconds, under 5 MB), because the same video shows several times on the board.
- **Link:** optional. With a link, clicking the tile opens it. Without one, clicking shows the picture larger.
- **Order:** lower numbers come first.
- **Home page:** tick the box to list it under Explorations on the home page, and write the few words shown beside its name.
- **Remove one:** open it, click the arrow beside Publish, and choose **Unpublish**.
- **Careful:** Sanity's free plan lets anyone read what is stored there, so do not add work that is under NDA.

The board repeats your explorations to fill the screen, so it looks fuller with each one you add.

## Music on the About page

Under the Playlists heading there are two things, and both come straight from your Spotify. There is nothing to maintain here.

- **Now playing:** the small row with the spinning record shows the song you are playing right now. When nothing is playing it shows the last song you played. Podcasts are not shown.
- **Your playlists:** the list shows the playlists you chose, in the order you chose. Four are in view and visitors scroll for the rest. Each one's name, cover and number of songs come from Spotify, so renaming a playlist or adding songs updates the site by itself within about ten minutes.

To add, remove or reorder playlists, tell Claude which ones (the name is enough, or paste the link from Spotify: three dots, **Share**, **Copy link to playlist**).

Good to know:

- A playlist must be public on Spotify to show. One that is set to private is skipped.
- It only works while your Spotify account has Premium. If Premium lapses, both parts disappear until it is renewed. Nothing else on the site is affected.
- If they disappear for another reason (for example after you change your Spotify password), ask Claude to "reconnect Spotify". You will be asked to click Agree on a Spotify page again, then to update one secret in Cloudflare.
- To switch it all off, remove the secret SPOTIFY_REFRESH_TOKEN in Cloudflare, or ask Claude.

Three secrets make it work, saved in Cloudflare next to the photo ones: SPOTIFY_CLIENT_ID, SPOTIFY_CLIENT_SECRET and SPOTIFY_REFRESH_TOKEN. The first two come from the app you made at developer.spotify.com.

## See who visits and what they do

Two free tools, each opened in its own dashboard. Neither shows anything on the site itself.

- **Cloudflare Web Analytics** (dash.cloudflare.com, **Analytics & Logs**, **Web Analytics**): where visits come from, countries, devices, and the most visited pages. It uses no cookies.
- **Microsoft Clarity** (clarity.microsoft.com): heatmaps, how far people scroll, and replays of visits, to see where people spend their time on a page.

How they are set up on this site:

- Clarity is told not to use cookies, so there is no cookie banner. Because of that it measures each page separately and cannot follow one visitor from page to page.
- Clarity is skipped for visitors whose browser asks not to be tracked, and it never loads on the confidential case study.
- The preview on your own computer is not counted. Your own visits to the live site are, unless you block your own address in Clarity (**Settings**, **IP blocking**).
- Because Clarity measures each page separately, its "sessions" and "unique users" are really pages opened, "pages per session" is always 1, and nobody shows as returning.
- Clarity is told by name when a visitor does one of the things that matter. Look for these on the Clarity dashboard under **Smart events**, or use them as a filter to watch only those visits:
  - **Contact:** copied email, email link, LinkedIn, X, Contact button
  - **Resume:** downloaded PDF
  - **Case study opened from:** home page, Work page, phone menu, another case study
  - **Case study:** read to the end
  - **Exploration:** opened link, viewed picture
  - **Now playing:** opened in Spotify
  - **Playlist:** opened in Spotify
- To see where visitors come from, add a tag to the link you share, for example `https://davidokunlola.com/?utm_source=linkedin` or `?utm_source=whatsapp`. It then shows under **Source** in Clarity.
- To switch either tool off, ask Claude. The two IDs are in `site-source/content/site-details.json`.

## Things only you can do

These live in your own accounts, so Claude will tell you where to click and wait for you.

**Set or change the password for the confidential case study**

1. Go to dash.cloudflare.com and click **Workers & Pages** in the left sidebar.
2. Click **dave-o-portfolio**, then **Settings**.
3. Under **Variables and Secrets**, click **Add**.
4. Choose type **Secret**, name it exactly `CONFIDENTIAL_PROJECT_PASSWORD`, type the password as the value, and click **Deploy**.

Until this is set, nobody can open that case study. Changing it later signs out everyone who had the old one.

**Remove a note someone left on the About page**

1. In the Cloudflare dashboard, open **Storage & Databases**, then **D1**.
2. Click `david-okunlola-portfolio-notes`, open the **notes** table, and delete the row.

Or ask Claude which notes are there and it will guide you.

## Things to ask Claude for when you are ready

- **Search engines.** Every public page is open to Google: Home, About, Work (both lists), Exploration, Resume and the case studies. Only the confidential case study and the "page not found" page stay hidden.
  - **A new case study in Sanity opens by itself** once it has a **Search description** and no placeholder text in square brackets. To keep a finished one out of Google, turn on **Hide from search engines** in its Search tab.
  - **A brand new page of another kind** starts hidden: ask Claude to "let search engines list it".
  - The site's own pictures are still kept out of Google Images. Ask Claude to "let Google list my pictures too" if you want that.
  - Google finds changes faster if you tell it: in Search Console, **URL inspection**, paste the address, **Request indexing**.
- **"Add a testimonial"**: send the quote, the person's name, their role and company, and a photo if you have one. The **Kind words** section on the home page is left out until there is at least one real quote, then it appears by itself.
- **"Add my books"**: send each title, author and number of pages. The **Books** section on the About page is left out until there is at least one.
- **"Add a case study"**: you can write it yourself in Sanity (see above), or send the text and images.
- **"Here is my new resume"**: the Download PDF button fetches the PDF from your Google Drive. If you replace the file in Drive with **Manage versions** (right-click the file, **File information**, **Manage versions**, **Upload new version**), the button keeps working with nothing to publish. If you upload it as a brand new file instead, send Claude the new share link.
- **"Turn the sounds on by default"**, or down. Sounds are off for a first-time visitor; the speaker button in the header turns them on, and the site remembers each visitor's choice.

## Content the site is still waiting for

- Real quotes for **Kind words** (the section is hidden until then)
- Your books for the About page (hidden until then)
- Your role on the confidential project (the Role line is left out until then)
- A measured result for Afemairide and for The Plot Twist Media (a number, or what changed for the business)
- Distinct names for the explorations that currently share one name

## Where everything lives

| What | Where |
|---|---|
| The live site | https://davidokunlola.com |
| The code | https://github.com/aboki-jay/Dave-O-portfolio |
| Hosting and publishing history | Cloudflare dashboard, **Workers & Pages**, **dave-o-portfolio** |
| The designs | Your Figma file "Our Portfolio", section "Main Design for my portfolio - Corrected" |
