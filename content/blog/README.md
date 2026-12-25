# GRIP blog posts

Each `.md` file in this folder is one blog post. The file name becomes the URL:

`content/blog/business-networking-chennai.md` → `https://gripforum.com/blog/business-networking-chennai`

Use lowercase words joined by hyphens for the file name, ideally the main keyword.

## Adding a post

1. Copy an existing post and rename the file.
2. Edit the block between the `---` lines at the top:

```
---
title: Business Networking in Chennai: A Practical Guide
description: One or two sentences (about 150 characters). Shown on Google and on the blog list.
date: 2026-12-09
updated: 2026-12-20          (optional, when you edit an old post)
author: GRIP Team
image: /assets/images/grip/grip3.jpg     (or a full https:// image URL)
imageAlt: Describe what is in the picture
tags: [business networking, chennai]
draft: false                 (true hides the post from the site)
---
```

3. Write the article below the second `---` in Markdown:
   - `## Heading` for sections (the post title is already the page's H1, so don't add another `#` heading)
   - `- item` for bullet lists, `1. item` for numbered lists
   - `**bold**`, `[link text](/enquiry)`
4. Commit and push. Netlify rebuilds the site and the post appears on /blog and in the sitemap.

Pictures for posts can go in `public/assets/images/blog/` and be referenced as `/assets/images/blog/name.jpg`.
