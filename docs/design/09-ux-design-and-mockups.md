# UX Design and Mockups

## Product Feel

This is a work-focused creation tool. It should feel calm, fast, and organized. Avoid a marketing landing page as the first screen. The first screen should be the usable dashboard.

## Navigation

Primary sections:

- Dashboard
- Generate
- Editor
- Calendar
- Knowledge Base
- Visual Studio
- Analytics
- Settings

## Design System Direction

Use shadcn/ui with:

- Neutral background
- Clear typography
- Compact controls
- Low visual noise
- Status badges for draft/scheduled/published/failed
- Icons for editor tools and actions
- Tabs for content views
- Menus for tone/format options
- Calendar with predictable drag-and-drop behavior

## Dashboard Mockup

```text
+---------------------------------------------------------------+
| LinkedIn AI Studio                         [Generate] [Publish]|
+-------------------+-------------------------------------------+
| Sidebar           | Today                                     |
| - Dashboard       | +---------------------------------------+ |
| - Generate        | | Draft ready: AI content platform idea | |
| - Calendar        | | Scheduled: 2 posts this week          | |
| - Knowledge Base  | | LinkedIn: Connected/Not connected     | |
| - Visual Studio   | +---------------------------------------+ |
| - Analytics       |                                           |
| - Settings        | Upcoming                                  |
|                   | +----------+----------------------------+ |
|                   | | Tue 9:30 | Founder lesson draft      | |
|                   | | Thu 8:00 | Educational carousel idea | |
|                   | +----------+----------------------------+ |
+-------------------+-------------------------------------------+
```

## Generate Screen Mockup

```text
+---------------------------------------------------------------+
| Generate LinkedIn Post                                        |
+---------------------------------------------------------------+
| Input                                                         |
| +-----------------------------------------------------------+ |
| | Paste idea, topic, notes, or reference text...            | |
| +-----------------------------------------------------------+ |
|                                                               |
| Format [Thought Leadership v]  Tone [Founder v]  Variants [3] |
| [Use Knowledge Base] [Generate]                               |
|                                                               |
| Variations                                                    |
| +-------------------+ +-------------------+ +---------------+ |
| | Variation 1       | | Variation 2       | | Variation 3   | |
| | Hook...           | | Hook...           | | Hook...       | |
| | [Edit] [Save]     | | [Edit] [Save]     | | [Edit] [Save] | |
| +-------------------+ +-------------------+ +---------------+ |
+---------------------------------------------------------------+
```

## Editor Mockup

```text
+---------------------------------------------------------------+
| Post Editor                                  [Schedule] [Copy] |
+---------------------------------------------------------------+
| Title: Building a personal AI content workflow                 |
| Format: Thought Leadership      Tone: Founder                  |
|                                                               |
| Toolbar: [B] [I] [List] [Rewrite] [Shorten] [Expand] [Tone]   |
| +-----------------------------------------------------------+ |
| | Editable LinkedIn post content...                         | |
| |                                                           | |
| +-----------------------------------------------------------+ |
|                                                               |
| Right Panel                                                   |
| - Knowledge used                                              |
| - Version history                                             |
| - AI suggestions                                              |
| - Visual asset                                                |
+---------------------------------------------------------------+
```

## Calendar Mockup

```text
+---------------------------------------------------------------+
| Content Calendar                         [Month] [Week] [List]|
+---------------------------------------------------------------+
| Mon       Tue       Wed       Thu       Fri       Sat       Sun |
|           +------+            +------+                         |
|           | 9:30 |            | 8:00 |                         |
|           | Post |            | Post |                         |
|           +------+            +------+                         |
|                                                               |
| Filters: [Draft] [Scheduled] [Published] [Failed]              |
+---------------------------------------------------------------+
```

## Knowledge Base Mockup

```text
+---------------------------------------------------------------+
| Knowledge Base                                  [Add Source]   |
+---------------------------------------------------------------+
| Brand Profile                                                 |
| Headline, audience, content pillars, voice rules               |
|                                                               |
| Sources                                                       |
| +-------------------+------------+----------+----------------+ |
| | Resume            | Resume     | Ready    | [View] [Delete]| |
| | Portfolio Notes   | Notes      | Ready    | [View] [Delete]| |
| | Company Info      | Company    | Pending  | [Process]      | |
| +-------------------+------------+----------+----------------+ |
+---------------------------------------------------------------+
```

## Visual Studio Mockup

```text
+---------------------------------------------------------------+
| Visual Studio                              [Export PNG]        |
+---------------------------------------------------------------+
| Templates: [Quote Card] [Banner] [Announcement]                |
|                                                               |
| Preview                                                       |
| +-----------------------------------------------------------+ |
| |                                                           | |
| | "Strong quote from the post"                              | |
| |                                                           | |
| | Name / Brand                                              | |
| +-----------------------------------------------------------+ |
|                                                               |
| Controls: Brand color, logo, font, layout, image background    |
+---------------------------------------------------------------+
```

## Key UX Rules

- Never publish without a clear user action.
- Always show editable output before scheduling.
- Keep AI controls close to the text being edited.
- Show cost/usage in settings, not as distracting UI everywhere.
- Use manual fallback when LinkedIn API is unavailable.
- Keep the MVP optimized for speed over feature density.
