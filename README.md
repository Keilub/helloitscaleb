# Priam – Personal Portfolio Theme for HUGO

Unlock the potential of your creative prowess with Priam, a stunning and innovative portfolio theme for Hugo. Whether you're an artist, designer, developer, or any professional looking to showcase your skills and accomplishments, this theme provides the perfect canvas for your online presence.

* * *

### Demo

Check the theme in action [Live Demo](https://priam-hugo.netlify.app/) |
[Anvod Studio](https://themeforest.net/user/anvodstudio)

* * *

### Theme features

- Dark and Light Mode
- No jQuery, Only Vanilla JS
- 100% Responsive Design
- Clean Code
- Optimized for Mobile Devices
- Section Blog
- Section Projects
- Section Gallery
- Super Fast performance
- Social Sharing Buttons
- Syntax Highlighting
- Compatible with Modern Browsers
- Medium Style Image Zoom
- Image Lazy Loading
- Image Gallery
- Tags Page
- Supports Video Posts
- Supports Contact Form (Formspree)
- Supports MailChimp Newsletter
- Supports Disqus Comments
- Supports Google Analytics
- Font Awesome icons
- Free Google Fonts

* * *

### Deployment

To run the theme locally, navigate to the theme directory and run `hugo` to start building websites, then run `hugo server` or `hugo server --disableFastRender` to start the HUGO server.

I would recommend checking the [Deployment Methods](https://gohugo.io/hosting-and-deployment/) page on HUGO website.

* * *

### Documentation

Before using the Priam theme, please read the attached documentation.
---

## Writing a case study ("study")

Front matter (top of each file in `content/projects/`):

```yaml
title: early order program          # shown big on the study page
index_title: "Early orders fit on one page."   # the short sentence on the home page
description: One sentence under the title.
date: 2024-02-10 08:00:00 -0500      # sets the order on the home page (newest first). Keep it in the past: Hugo skips future-dated posts
image: '/images/Cover_EOP1.jpg'      # cover, numbered [fig. 01]
photo_header: gray                    # optional: green | black | gray. Use when the cover isn't a photo
                                      # that works full width; the header becomes a color band instead
client: SEPRO
role: Lead designer
discipline: Campaign
year: 2024                            # optional
brief:                                # optional: the (a)(b)(c) summary under the header
  challenge: ...
  approach: ...
  outcome: ...
```

Layout pieces you can use in the body (every image is numbered automatically):

```
{{< fig src="/images/x.jpg" caption="What it shows" size="wide" >}}     size: text | wide | full

{{< gallery cols="3" size="wide" caption="What these show" >}}
/images/a.jpg
/images/b.jpg
{{< /gallery >}}

{{< split src="/images/x.jpg" caption="..." side="left" >}}
## Heading
Text that sits beside the image.
{{< /split >}}

{{< block cols="2" label="small label" >}}
A section set off by a thin rule and a label. cols="1" makes a big statement.
(color="gray|black|green" turns it into a color box; use sparingly.)
{{< /block >}}

{{< video id="YOUTUBE_ID" caption="..." >}}
```

Plain paragraphs, `## headings`, lists and `> quotes` between them sit in a centered reading column.

## Quick preview without Hugo

`python3 preview.py` opens a snapshot at http://localhost:8000 (`_preview/` + `static/`). Use `hugo server` for the real, live build. Netlify ignores `_preview/` and `preview.py`.

Home page: each `index_title` sentence gets one of five styles in rotation (light, bold, serif italic,
small caps, serif), so no sentence matches the two before or after it.

## Kind words

Quotes live with their case study, in its front matter:

```yaml
kind_words:
  - text: "Just wow. This is a new SEPRO. Great booth!"
    by: "Longtime partner in the greenhouse industry"
```

Put `{{< kind-words >}}` in the body where the quote should appear. Every quote is also collected on
the kind words page (footer link), linking back to its case study. Quotes that aren't from a case study
go in the `extra:` list at the top of `content/kind-words.md`.

## Home page tags

Each sentence ends with a tag: the project number (newest is highest) over its `discipline`.

## Say Hey: the contact form (Netlify Forms, no outside service)

The form on `/contact/` is handled by Netlify itself. Nothing to sign up for. Spam is filtered in layers:

1. **Akismet**: Netlify filters every submission automatically.
2. **Honeypot**: a hidden `company_website` field. Bots fill it in; Netlify quietly rejects those.
3. **Time trap**: `assets/js/contact.js` ignores anything sent within 4 seconds of the page loading.
4. **Link limit**: messages with more than 2 links are stopped before sending.

One-time setup in the Netlify dashboard:

- **Forms → Enable form detection**, then redeploy. A form named `contact` will appear.
- **Project configuration → Notifications → Emails and webhooks → Form submission notifications → Add notification → Email notification**, and enter the address you want messages sent to.
- Submissions (and anything flagged as spam) are also listed under **Forms** in the dashboard.

The form only sends on the live Netlify site, not in `hugo server` or the local preview.

## About page pieces

- `{{< role title="…" org="…" when="…" >}}…{{< /role >}}`: one job (left column: company and dates; right: title and text)
- `{{< chips >}}` one item per line `{{< /chips >}}`: rounded skill tags
- FAQ: plain `<details><summary>Question?</summary> … </details>` blocks

## By the numbers

A post's results go in its front matter, not the body. They show at the very end of the post, centered in the green band above the "next study" link. Use at least two:

```yaml
stats:
  - value: "+37%"
    label: "sales over the previous year"
  - value: "−7%"
    label: "customer complaints about cost"
```


## Image descriptions (alt text)

Every image has a short description for screen readers and search. Keep this up when adding images:

- Cover: `image_alt: "What the cover shows"` in the post's front matter.
- Single image or image-with-text: `{{< fig src="/images/x.jpg" alt="What it shows" caption="..." >}}` (same `alt` for `split`).
- Gallery: put the description after a `|` on each line, e.g. `/images/a.jpg | What image a shows`.
- Maple and Sushi photos: `- "/images/x.jpg | What it shows"`.

Describe what someone would see (the subject, key words on the design), not "image of".

## Link previews

When a page is shared (LinkedIn, Slack, texts), it shows a title, description and a 1200 x 630 picture:

- Each case study uses `share_image: /images/share/<post>.jpg`, made from its cover. For a new study, export a 1200 x 630 JPG (not WebP, which LinkedIn ignores) into `static/images/share/` and add the line.
- Every other page uses the site card, `static/images/share/site.jpg`.
- The home page description is `description` under `[params]` in config.toml.
- After launch, paste a link into LinkedIn's Post Inspector (linkedin.com/post-inspector) to refresh its cached preview.

## About photo

`photo:` and `photo_alt:` in content/about.md set the small portrait at the top of the side column.

## Intro panel colour

The title, subtitle and (a)(b)(c) of every case study sit on a coloured panel that starts right where the cover photo ends (the cover's [fig.] caption sits inside it).

- Change a post's colour with `intro_bg: "#ebebeb"` at the top of its file. Any hex colour works (`#5A7D71`, `#1f3a5f`, `#ccc`).
- The text switches between dark and white on its own, using the same contrast rule as accessibility checkers, worked out when the site builds (layouts/partials/text-tone.html).
- `intro_text: "light"` or `"dark"` overrides the automatic choice if you ever prefer the other.
- `photo_header: false` makes the panel open the page instead, with the cover shown after the (a)(b)(c).

## Cover hold (scroll effect)

On posts that open with a photo, the cover stays in place while the colour panel and then the story roll up over it (CSS `position: sticky` in _study.scss, under "Cover hold", plus assets/js/hero.js). A cover taller than the screen scrolls until its bottom edge shows, then holds. To turn the effect off, delete that "Cover hold" block from _study.scss.
