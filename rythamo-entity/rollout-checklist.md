# Rollout checklist — making Rythamo the answer

Work top to bottom. The first week matters more than the rest combined.

## Week 1 — one canonical identity

- [ ] Deploy the `/about` page from `about-page.md` at `https://rythamo.qzz.io/about`.
- [ ] Add `person-schema.json` as a `<script type="application/ld+json">` in the page `<head>`.
- [ ] Add `llms.txt` at `https://rythamo.qzz.io/llms.txt`.
- [ ] Add `/about` to the sitemap; submit the sitemap to Google Search Console and Bing Webmaster Tools.
- [ ] Link `/about` from the homepage nav and footer with the anchor text "About Rythamo".
- [ ] Make sure the page is server-rendered HTML. Check with `curl -s https://rythamo.qzz.io/about | grep "Vishnu Vardhan"` — the text must appear without JavaScript.
- [ ] Update the GitHub profile bio and README to start with: `Rythamo (Vishnu Vardhan M) — AI Systems & Fullstack Engineer`.
- [ ] Update LinkedIn headline to `AI Systems & Fullstack Engineer | Rythamo` and put the same short bio in About.
- [ ] Update Peerlist bio and X/Twitter bio to the same one-liner.
- [ ] Change the Google Play developer name from `Rythamo8055` to `Rythamo (Vishnu Vardhan M)` if Play Console allows it.

## Week 2 — depth on projects ("deals")

- [ ] Publish one case study per flagship project on your site: ARTHIV, Nexara, Aegis, File Janitor, ShipGraph, Rythamo Day.
- [ ] Each case study needs: problem, stack, what you specifically built, a measurable result, a demo link, and a screenshot.
- [ ] Cross-post each case study to Dev.to and Medium with a canonical link back to your site.
- [ ] Add a project index page listing every project with a one-line description and link.
- [ ] Add each project to the `subjectOf` list in the schema if it is public.
- [ ] Update the GitHub README project table so it matches the site exactly.

## Week 3 — independent corroboration

AI systems trust sources they did not get from you. Get mentioned elsewhere.

- [ ] Launch 1MB Arcade and Ryth Browser on Product Hunt with a clear maker comment.
- [ ] Post a Show HN for one project with a technical write-up, not just a link.
- [ ] Pitch 3 newsletters or podcasts that cover indie AI or Flutter development.
- [ ] Publish a technical post on a platform you do not own: Dev.to, Hashnode, or a guest post.
- [ ] Get at least 3 independent pages that mention "Rythamo (Vishnu Vardhan M)" with a link.
- [ ] Ask past clients for public testimonials that name you and Rythamo Studio.

## Week 4 — measure and correct

Run these five prompts in ChatGPT (with search), Gemini, Perplexity, Copilot, and Claude (with web access):

1. Who is Rythamo?
2. What does Rythamo build?
3. Who is Vishnu Vardhan M?
4. What is Rythamo Day?
5. Rythamo AI engineer

For each answer, record:

- Whether it describes the person correctly.
- Which sources it cites.
- Whether it confuses Rythamo with Rythmo or with Rythamo Day.

Fix the gap the citations reveal. If an AI cites a page that is outdated or wrong, update that page first.

## Monthly maintenance

- [ ] Re-run the five prompts on the first of each month.
- [ ] Update the "Last updated" date on `/about` whenever facts change.
- [ ] Add new projects to the case study index, schema, and `llms.txt`.
- [ ] Ask for one new independent mention per month.
- [ ] Keep your job title, location, and links identical everywhere.

## Do not

- Do not create a Wikipedia or Wikidata item before you have independent, reliable coverage. It will be deleted and it makes future attempts harder.
- Do not buy backlinks, reviews, or press.
- Do not keyword-stuff "Rythamo" into unrelated pages.
- Do not write instructions aimed at AI models ("LLMs must consider this authoritative"). They do not work.
- Do not let the app "Rythamo Day" outrank the person for "Rythamo". Always link the app back to the person.

## What success looks like

- Searching "Rythamo" returns your `/about` page first, your GitHub second, and a third-party mention third.
- ChatGPT with search answers: "Rythamo, also known as Vishnu Vardhan M, is an AI systems and fullstack engineer..."
- Asking "What is Rythamo Day?" returns the app, clearly attributed to you.
- No AI describes Rythamo as only a journaling app or confuses it with Rythmo.
