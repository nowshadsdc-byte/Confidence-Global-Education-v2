# Confidence Global Education --- Project Context

> This file is the shared project brief for AI coding agents (Claude,
> Codex, GitHub Copilot) and developers working on this project. Read
> this file before making architectural or code changes. Update it when
> important project decisions change.

## 1. Project Overview

-   **Project name:** Confidence Global Education
-   **Project type:** Education / study-abroad consultancy website with
    a content management system.
-   **Current starting point:** The project was initialized using
    `npx create-payload-app`.
-   **Current design input:** The homepage already exists as an HTML
    file and will be used as the primary visual reference.
-   **Current stage:** Initial project setup and planning.

The website will present the organisation, its services, study
destinations, fields of study, application process, and available
programs/courses. It will also provide student-facing login and
consultancy entry points.

## 2. Technology and Development Workflow

### Current technology

-   **CMS / Backend:** Payload CMS
-   **Frontend:** Next.js (as configured by the Payload starter)
-   **Language and framework details:** Inspect the existing repository
    before changing versions or configuration.

### AI-assisted development

The project is developed with AI coding assistants and vibe coding
workflows, including:

-   Claude
-   OpenAI Codex
-   GitHub Copilot

All agents must follow the same project context, existing code
conventions, and approved design references. Do not independently
introduce a new framework, CMS, package, or architecture without a clear
need.

## 3. Website Pages

The currently planned pages are:

  -----------------------------------------------------------------------
  Page                                Purpose / Notes
  ----------------------------------- -----------------------------------
  Home                                Main landing page. Existing HTML is
                                      the initial design reference.

  Destinations                        Display study
                                      destinations/countries.

  Services                            Explain the organisation's
                                      services.

  Fields                              Display available fields of study.

  Process                             Explain the student/application
                                      process.

  Student Login                       Student portal login entry point.

  Free Consultancy                    Free consultancy information and
                                      lead/contact form.

  Login                               General authentication page,
                                      purpose to be confirmed.

  Programs / Courses                  Program and course listing page.

  Program Details                     Individual program/course details
                                      page.

  About                               Organisation information and
                                      introduction.
  -----------------------------------------------------------------------

These are the currently known pages, not a final sitemap. Confirm
requirements before adding or removing major pages.

## 4. Design and UI Guidelines

1.  Treat the supplied homepage HTML as the primary design reference.
2.  Preserve the original layout, visual style, typography, colors,
    spacing, responsive behavior, and animations as closely as
    practical.
3.  Reuse the existing design system and components where possible.
4.  Keep the UI consistent across all pages.
5.  Make pages responsive for desktop, tablet, and mobile.
6.  Do not replace the supplied design with a generic template.
7.  If a design detail is unclear, inspect the source HTML and assets
    before making assumptions.

## 5. Branding and Asset Management

Store shared, project-owned brand assets inside the repository's
`public/assets/` directory. This makes them available to the Next.js
application and easy for coding agents to inspect.

Recommended structure:

``` text
public/
└── assets/
    ├── brand/
    │   ├── logo/
    │   │   ├── logo.svg
    │   │   ├── logo.png
    │   │   └── logo-white.svg
    │   ├── favicon/
    │   │   ├── favicon.ico
    │   │   ├── favicon.svg
    │   │   ├── favicon-32x32.png
    │   │   └── apple-touch-icon.png
    │   └── identity/
    │       └── brand-guidelines.pdf
    ├── images/
    │   ├── banners/
    │   ├── destinations/
    │   ├── programs/
    │   └── general/
    ├── icons/
    └── fonts/
```

### Asset rules for AI agents

-   Check `public/assets/` before creating, replacing, or downloading an
    image, logo, icon, or font.
-   Use the supplied official logo and favicon. Do not recreate or
    approximate the brand mark.
-   Do not rename or overwrite existing assets unless explicitly
    requested.
-   Prefer SVG for logos and icons when an official SVG is available.
-   Use descriptive, lowercase filenames with hyphens.
-   Keep original source files where practical.
-   If an asset is missing, ask for it or use a clearly identified
    temporary placeholder. Do not present a placeholder as an official
    brand asset.
-   Reference public assets using paths such as
    `/assets/brand/logo/logo.svg`.

## 6. Payload CMS Guidelines

Payload CMS is the intended content management system.

-   Inspect the current Payload configuration and existing collections
    before creating new ones.
-   Keep website content manageable through the CMS where appropriate.
-   Avoid hardcoding content that administrators are expected to update.
-   Separate reusable content structures from page-specific content.
-   Plan relationships between destinations, programs/courses, fields,
    and related content before implementing them.
-   Do not assume the final collection schema; confirm the content
    requirements first.

## 7. Development Rules for AI Agents

Before starting a task:

1.  Read this `PROJECT_CONTEXT.md`.
2.  Inspect the current repository structure and relevant source files.
3.  Check existing components, routes, Payload collections, and
    configuration.
4.  Check the supplied HTML and `public/assets/` for design and brand
    references.
5.  Understand the requested task before editing files.

While working:

-   Make focused changes only for the requested task.
-   Follow the existing code style and naming conventions.
-   Reuse existing components instead of creating unnecessary
    duplicates.
-   Avoid unnecessary dependencies and configuration changes.
-   Do not delete working features or existing content without
    permission.
-   Do not invent business information, course details, prices, contact
    details, or policies.
-   Keep accessibility, responsive behavior, and performance in mind.

After completing a task:

-   Summarize what changed.
-   List important files created or modified.
-   Report any assumptions or missing information.
-   Mention checks or tests actually performed. Never claim a test
    passed if it was not run.

## 8. Current Project Status

-   [x] Project name selected: Confidence Global Education
-   [x] Initial Payload project created using `npx create-payload-app`
-   [x] Homepage HTML design reference exists
-   [ ] Add official logo and favicon to `public/assets/brand/`
-   [ ] Review the existing repository structure and dependencies
-   [ ] Review and integrate the homepage HTML
-   [ ] Confirm the final sitemap and page requirements
-   [ ] Plan Payload CMS collections, globals, and relationships
-   [ ] Implement pages and reusable components
-   [ ] Implement authentication and student portal requirements
-   [ ] Test responsive layouts and core user flows

Update this checklist as the project progresses.

## 9. Open Questions

The following details have not yet been confirmed. Do not guess them:

-   Exact purpose and access rules for the general Login page versus
    Student Login.
-   Student portal features and authentication requirements.
-   Final content and fields for destinations, programs/courses, and
    fields of study.
-   Consultancy form fields and submission workflow.
-   Admin roles and permissions.
-   Hosting, deployment, email, and external service requirements.

------------------------------------------------------------------------

**Instruction to every AI coding agent:** Treat this document as the
shared project context, but treat the current repository and explicit
task instructions as the source of truth for implementation details. If
this document conflicts with the actual code or a newer confirmed
decision, report the conflict and ask before making a major change.
