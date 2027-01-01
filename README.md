# Architecture and Design Portfolio

A responsive static site for GitHub Pages. Rain & Rhythm is followed by five fictional starter projects with AI-generated images. Edit each project’s `subheading` in `content.js` to change its subtitle across the site.

## Private portfolio editor

[Create a codespace on GitHub](https://github.com/codespaces/new?repo=1520508968&ref=main) · [Resume an existing codespace](https://github.com/codespaces)

1. Sign in as **chrisongtina** and use **main**. If the link doesn't open, use the green **Code** button above the [repository files](https://github.com/chrisongtina/personal-website), then **Codespaces → Create codespace on main**. The smallest machine is enough.
2. Open the link in **OPEN-EDITOR.md** if the editor doesn't open automatically. You can also select **Ports → 4173 → Open in Browser**. Keep the port **Private**. Anyone with access to that port could publish using the codespace's permissions.
3. Click text on the page to type. Use **Enter** to finish and **Shift+Enter** for a new line in a description. Click a project photo to open it. Select **About** to manage the bio, education and experience, or **Contact** to edit both links.
4. Use **Add project** or drag a row in the sidebar to change the order. Drag photos onto the upload area or onto an existing photo to replace it. The first photo is the cover. The **…** menu includes moves, image descriptions and removal.
5. Check **Desktop**, **Mobile** and **Preview**. Select **Publish → Publish to GitHub** when ready. Follow the [Pages deployment](https://github.com/chrisongtina/personal-website/actions) and check the [live portfolio](https://chrisongtina.github.io/personal-website/).
6. [Stop the codespace](https://github.com/codespaces) when done to conserve compute hours. GitHub applies account quotas and may charge for usage beyond the included amounts if billing is enabled.

Drafts stay in the same browser and codespace URL. Wait for **Draft saved locally** before closing. Keep one editing tab open at a time. If main changes elsewhere, download the old draft when prompted and reapply your edits to the newest version. Draft downloads are for reference.

Use JPG, PNG, WebP or GIF files up to 15 MB each and 45 MB per publish. Uploaded files are public after publishing, including embedded metadata. Removing a project or photo from the page leaves the underlying files in the repository.

### How publishing works

The editor uses the private Codespaces port and its GitHub sign-in. No access token goes in the page. The server reads the latest main branch and publishes the content and new images together in one commit as chrisongtina. It leaves the workspace files and staging area alone. If you also edit files manually, pull main first. The editor rewrites the portfolio object in content.js on publish, so keep custom behavior in site.js.

If your codespace predates the editor, create a new one from main. To check or restart the editor, open **Terminal → New Terminal** in the codespace and run `bash .devcontainer/editor/start.sh`. It prints your private link or the startup error.

## Personalize the site

1. In [content.js](content.js), set `name`, `bio`, `email`, and `linkedIn`. Enter the email address without a `mailto:` prefix.
2. Upload your images to [images](images). Use short filenames with no spaces, and match the capitalization exactly. The grid crops covers to a 3:2 landscape frame. Detail pages show the complete images.
3. Replace the entries in `projects` in display order. The first project provides the About image unless you set a separate `profileImage` as shown below. Give each project a permanent, unique `slug` using lowercase letters, numbers, and hyphens. Its link ends in `#project/your-slug`.
4. Update the sample image credit in `content.js` when you replace the examples. Set it to an empty string to hide it.

### Update education and experience

Edit `education` and `experience` in [content.js](content.js). The About page lists entries in the order shown in the file. Each role expands to show its `description`. The `minors` and `gpa` fields are optional.

### Include drawings or more photos

Inside a project, add an `additional` field. Each image displays at full width below the overview. For example, the end of an entry might look like this.

```js
    image: "images/house.webp",
    alt: "View of the house from the garden.",
    additional: [
      { image: "images/plan.png", alt: "Ground floor plan showing the central courtyard." },
      { image: "images/section.png", alt: "Section through the stair and upper terrace." }
    ]
  },
```

For a personal photo, add this line below `bio` after uploading the image.

```js
  profileImage: { image: "images/portrait.jpg", alt: "Portrait of Christina (Kieun) Song" },
```

## Preview and publish

Open `index.html` or run `python3 -m http.server 8080` from this directory for a local preview. No build step or package installation is needed.

In **Settings → Pages**, choose **Deploy from a branch**, select **main** and **/ (root)**, then save. After each push to main, follow **Actions → pages build and deployment**. Settings → Pages shows the published URL.

[Inter](https://rsms.me/inter/) is hosted locally under the [SIL Open Font License](fonts/OFL.txt).
