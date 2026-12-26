# Designing a whole page

Read this before building or redesigning a full page or site. The kit makes each part sound; this
covers what the kit cannot decide: the direction, the opening screen, the words, and the check at
the end. For a single component or a small edit, skip it.

If the user asked for a particular look, that wins over everything here. If the project already has
a design, keep to it. Where this page and SKILL.md section 3 meet, section 3 wins.

## 1. Choose a direction

Settle these before writing markup, and tell the user in a sentence or two.

- **Start from the subject.** Take the colour, contrast and rhythm from its real materials, place
  and audience, not from what sites in that category usually look like.
- **Choose the hue on purpose.** The default (265, indigo) is the kit's, not the project's. Name
  the reason for the number: kelp, copper roof, hospital linen. Decide on light or dark the same
  way. Avoid the two stock answers, cream with rust and dark slate with neon purple, unless asked.
- **At most two font families**, chosen for the subject. A display serif over a plain sans is a
  habit, not a decision; an expressive or geometric sans is often stronger. Keep monospace for
  code. For prices, timers and counts use `font-variant-numeric: tabular-nums`.
- **Few sizes.** Kit components bring their own type scale. For text the page adds itself, use at
  most three sizes below the opening screen: heading, body, small. Separate things by weight and
  `--pz-ink-soft` before adding a size. All body paragraphs share one size, lines stay under about
  65 characters, and nothing on the opening screen is smaller than 13px.

## 2. Open the way the page is used

**No hero** for dashboards, consoles, tools, docs, news, blogs, directories and résumés. Open on
the content itself: the table, the story grid, the workspace. A `Sidebar` or `SiteNav`, a plain
`h1`, then the work.

**A hero** for brands, products, shops, events, portfolios and long stories. Keep it to one
headline, no more than 25 words under it, and one main action. No row of figures along the bottom:
`StatBand` is a section of its own, further down. Choose the form by what there is to show:

- **`Hero`** sets text beside `media`, and keeps the text in its column even without `media`. Use
  it when the thing beside the words explains them, such as a product screen or a player. Do not
  use it for every site; it is the layout people recognise as a template.
- **A wide opening** when the words or one large picture should lead. The kit has no component for
  it, so write the heading in the page's own class and keep the kit's `Button`, tokens and, if it
  suits, `Aurora` behind it:

  ```tsx
  <header className="opening">
    <h1 className="opening__title">Bread that is still warm at your door</h1>
    <p className="opening__lede">Baked at five, cycled over by seven.</p>
    <Button>Order for tomorrow</Button>
  </header>
  ```

  ```css
  .opening {
    display: grid;
    justify-items: center;
    gap: 24px;
    padding-block: clamp(48px, 10vw, 128px);
    text-align: center;
  }
  .opening__title {
    margin: 0;
    max-inline-size: 16ch;
    font: 700 clamp(2.75rem, 8vw, 7rem) / 0.98 var(--pz-font-display);
    letter-spacing: -0.035em;
    text-wrap: balance;
    color: var(--pz-ink);
  }
  .opening__lede {
    margin: 0;
    max-inline-size: 44ch;
    font: 400 1.125rem / 1.5 var(--pz-font-body);
    color: var(--pz-ink-soft);
  }
  ```

  Put a wide picture, live demo or `Parallax` stage directly under it, near enough that its top
  shows on the first screen. Other forms: a photograph to every edge with the words in a calm part
  of it, or a cut-out subject standing in front of very large type.

**Keep the effort up below the first screen.** Vary the pace between wide stages, tools the visitor
can use, uneven splits and quiet reading. A page that turns into rows of three equal cards after
the hero has stopped being designed.

## 3. Pictures

- One picture per item, all in the same light and colour range, each made for the shape of its
  frame (16:9, 4:5, 1:1). Leave them out of dense working screens.
- With an image-generation tool, describe the scene in one to three plain sentences from the
  subject's own world, leave calm space where words will sit, and save the files in the project
  with relative paths.
- Without one, draw SVG or CSS from the tokens, or use what the user supplied. Never invent an
  image URL. Tell the user which pictures are stand-ins.
- Words on a picture need 4.5:1 contrast. Get it from the composition, not a dark sheet over
  the whole image.

## 4. Things to leave out

- **Small labels above headings**, all-capitals kickers, and strings such as "Place · Batch ·
  Status". Start the section with its heading, and leave optional eyebrow text unset.
- **`Badge` and `Tag` as decoration.** They carry a real status or something the user applied.
- **Rows of buttons.** One main action per section. For choosing a mode, size or filter use
  `Segmented`, `Tabs`, `RadioCards` or `Select`.
- **A `Surface` inside a `Surface`.** Group with space, a `--pz-line` rule or `--pz-sunken`.
- **Numbers on headings** (01, 02) unless the order matters, "scroll" hints, and "live" dots on
  things that are not live. The monitoring components are for real readings.
- **Invented proof.** No made-up customers, quotes, ratings or figures presented as real. Mark
  placeholder content and list it for the user.

## 5. Words

Say what the product does and how it helps. Lead a heading with the benefit and put the
specification under it: "Light enough for one hand", then the weight. Cut filler ("seamless",
"elevate", "reimagined"), piled-up adjectives, and any remark about the design itself. Use sentence
case for labels and table headers. Avoid em dashes in text you write; leave the user's own text
as it is.

## 6. Check the rendered page

With a browser or screenshot tool, run the project and look at it. Without one, say that the page
was not checked visually. Look at desktop width, both the first screen and further down, then at
390 by 844, in light and dark unless the scheme is forced:

- The opening matches section 2, and the desktop navigation fits on one line.
- Nothing overlaps, is cut off or scrolls sideways. Large headings are the usual cause.
- Every heading is visible at rest and with reduced motion.
- `variant="spark"` appears at most once, and there is one `h1`.
- Nothing from section 4 slipped in, and the last section is as considered as the first.

Fix what you find in one pass, then look once more at what changed.

---

Adapted from `gemini-frontend-design` 1.0.0 in
[google-gemini/demolab](https://github.com/google-gemini/demolab) (commit 19edd06) by Google
Gemini, under the Apache License 2.0; the text is in `page-design-license.md`. Changed for this
kit: rewritten and shortened, tied to Prism's components and tokens, and with rules added for
invented proof and for dark mode.
