# Secret Santa

Open docs/index.html locally to try the animation. This preview stores the round only in this browser. Reset everyone clears the preview.

## Launch the shared game

1. Install Node.js 24 and open a terminal in the folder containing wrangler.toml. Sign in to Cloudflare and deploy the included Worker.

       npx wrangler login
       npx wrangler deploy
       npx wrangler secret put ADMIN_SECRET

   Enter a long random password when prompted. Save it in your password manager. Keep it out of files and GitHub.
2. Copy the deployed Worker HTTPS URL into the empty quotes on the first line of docs/config.js. Leave off the trailing slash.
3. Upload the docs folder to the root of a GitHub repository on main. Keep the folder name docs. The Worker files can stay on your computer.
4. In GitHub Settings → Pages, select Deploy from a branch, main, /docs and Save. See [GitHub Pages instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
5. Test the Pages link, then choose Reset everyone and enter your organizer password before inviting players. Reset clears every assignment and lock. Refresh any open result screens.

## Privacy and access

All 14 names are visible to visitors. Anyone can claim an unused name. Use with a trusted group. A shared public IP can block other participants. A new browser and IP can claim another name. The Worker stores a digest of each IP, browser tokens and the assignments. A repeat request from the same browser for the same name recovers the original match.

Run node test-worker.mjs for a local simulation of the server. If the roster changes, reset the game, update docs/config.js and redeploy the Worker and the site.
