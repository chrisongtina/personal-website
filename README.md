# Architecture portfolio

A responsive static site for GitHub Pages. The six projects are fictional design studies with AI-generated images, locations, dates, and descriptions for the starter layout.

## Personalize the site

1. In [content.js](content.js), set `name`, `bio`, `email`, and `linkedIn`. Enter the email address without a `mailto:` prefix.
2. Upload your images to [images](images). Use short filenames with no spaces, and match the capitalization exactly. The grid crops covers to a 3:2 landscape frame. Detail pages show the complete images.
3. Replace the entries in `projects` in display order. The first project provides the About image unless you set a separate `profileImage` as shown below. Give each project a permanent, unique `slug` using lowercase letters, numbers, and hyphens. Its link ends in `#project/your-slug`.
4. Update the sample image credit in `content.js` when you replace the examples. Set it to an empty string to hide it.

### Add a CV or résumé

Upload a public copy of your CV as `resume.pdf` beside `index.html` and set `resume: "resume.pdf"` in [content.js](content.js). You can also use a public HTTPS link. If the field is empty, the About page lets visitors request a CV by email.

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
