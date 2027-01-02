# Portfolio of Arpita Rimal

Plain HTML, CSS and JavaScript. No framework and no build step.

| File | What it does |
|---|---|
| `index.html` | The first screen, the menu, the empty sections and the pop-up boxes |
| `pages/` | One small file for each section. Edit these to change the text |
| `data/projects.json`, `data/skills.json` | The projects and skills |
| `js/main.js` | All the AJAX code |
| `files/` | Your resume. To update it, upload a new PDF with the same name |
| `css/style.css` | Colours and layout |
| `img/` | Your two photos and the browser tab icon |

## See it on your computer

Opening `index.html` by double-clicking will not load the sections, because browsers block AJAX on `file://` pages. In VS Code, install the **Live Server** extension, right-click `index.html` and choose **Open with Live Server**.

## Put it online

Do Part A today. Start Part B the same day, because changing the domain involves a review by other people.

### Part A: get the site online with GitHub Pages (free)

1. Right-click the zip and choose **Extract All**. Open the extracted folder until you can see `index.html`, `pages`, `css`, `js`, `data`, `files` and `img`.
2. Log in at github.com as `arpitahere01`. Click **+** at the top right, then **New repository**.
3. Name it `portfolio`, choose **Public**, and click **Create repository**.
4. On the next page click **uploading an existing file**. Select everything inside the extracted folder (Ctrl+A) and drag it into the browser. Wait for the files to finish, then click **Commit changes**.
5. Check that `index.html` shows in the repository's main list, not inside another folder.
6. Click **Settings**, then **Pages** in the left menu. Under "Source" keep **Deploy from a branch**. Under "Branch" choose `main` and `/(root)`, then click **Save**.
7. Wait a few minutes and open `https://arpitahere01.github.io/portfolio/`. Your site is online.

**Already uploaded an older version?** Open your repository, click **Add file**, then **Upload files**. Drag in everything from the new folder and click **Commit changes**. Files with the same name are replaced. Refresh the site with Ctrl+F5 after a few minutes.

### Part B: connect rimalarpita.com.np

Your domain needs a service that tells browsers where the site is. Cloudflare does this for free.

1. Make a free account at cloudflare.com. Go to **Domains**, then **Onboard a domain**. Type `rimalarpita.com.np`, continue, and choose the **Free** plan.
2. On the DNS records page, delete any A, AAAA or CNAME record it found for `rimalarpita.com.np` or `www`. Then add these five. Click the orange cloud on each so that it turns grey and says **DNS only**.

   | Type | Name | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | CNAME | www | arpitahere01.github.io |

3. Cloudflare shows you two name servers ending in `ns.cloudflare.com`. Copy both exactly. You can find them later on the domain's **Overview** page.
4. Log in at register.com.np with the email you registered with. Open **Active Domain** and click **Edit DNS** beside your domain.
5. Replace `ns1.hosting.net.np` and `ns2.hosting.net.np` with the two Cloudflare name servers. Upload the documents it asks for, because requests without them are ignored. If you're unsure which ones, email hostmaster@mercantile.com.np. Submit.
6. Wait for the approval in your register.com.np dashboard, then for Cloudflare's email saying the domain is active.
7. In your GitHub repository go to **Settings**, then **Pages**. Under "Custom domain" type `rimalarpita.com.np` and click **Save**.
8. When **Enforce HTTPS** can be ticked, tick it. This can take up to 24 hours.
9. Open `https://rimalarpita.com.np`.

### Part C: turn on the question form

The form uses FormSubmit, a free service that turns a form into an email. It needs one confirmation.

1. On `https://rimalarpita.com.np`, send yourself a test question. The first one may say "not sent".
2. Open FormSubmit's email at rimalarpita19@gmail.com (check Spam) and click the confirmation link.
3. Send a second question. It should arrive in your inbox.

You can try this on the github.io address first. You may be asked to confirm again on the final domain.

## Change something later

Open the file in your GitHub repository, click the pencil, edit, and click **Commit changes**. The site updates after a few minutes.

## Explaining the AJAX

AJAX means JavaScript asks a server for data in the background and updates part of the page, without a full reload.

1. **Sections.** `index.html` holds only the first screen and six empty sections. An `IntersectionObserver` notices when the visitor scrolls near a section, and `loadSection()` uses `fetch()` to GET its file from `pages/` and put it in place. Choosing a heading in the menu loads the sections up to that one, then scrolls to it.
2. **Skills** use `XMLHttpRequest`, the original AJAX object. `readyState` 4 means the reply is complete, and `status` 200 means it worked.
3. **Projects** use `fetch()` to GET a JSON file.
4. **GitHub repositories** come live from another server, GitHub's public API.
5. **The question form** uses `fetch()` with POST. `event.preventDefault()` stops the normal reload.

To demonstrate it:

1. Refresh the page and stay at the top. Open the menu (the three lines) and click **AJAX requests** at the bottom. Only the first one or two sections have been requested.
2. Close it, scroll to the end of the page, and open the list again. It now shows the other sections, the skills, the projects and GitHub, and the browser never reloaded.
3. Choose a different skill or send a question, and another row appears.

You can also press F12, open **Network** and choose **Fetch/XHR** to see the same requests in the browser.

Likely questions:

- *Why JSON and not XML?* JSON is shorter and JavaScript reads it directly. The X in AJAX is historical.
- *What does asynchronous mean?* The visitor can keep using the page while it waits for the reply.
- *Why load sections while scrolling?* The first screen opens faster, because the rest is requested only when it is needed.
- *Why `innerHTML` for sections but `textContent` for data?* The page files are my own HTML. Data is shown as plain text, so it can't run as code.
- *Why is there no server code of mine?* A browser can't send email itself, so the form posts to a service that does.

## Add a project link

In `data/projects.json`, put the address between the quotes of `"link": ""`. A "See it on GitHub" link then appears.

updated
