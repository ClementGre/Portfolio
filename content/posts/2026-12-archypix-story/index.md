---
title: "Four years, three rebuilds: how Archypix is finally reaching v1.0"
date: 2026-12-05
type: retrospective
entries: [archypix]
tags: [dev, self-hosted, web, open-source]
summary: Archypix is a piece of software I dreamt about for years. I rebuilt it three times, each time with new ambitions, so high that it took me four years to reach v1.0, coming in December 2026.
cover: /media/posts/2026-08-archypix-release/archypix-1.webp
lang: en
---

I always had this frustration when managing my pictures on Android. Google Photos felt too restrictive: I wanted to view my pictures on my PC, neatly sorted into directories. But copying files over USB was not enough for me: I wanted a tool to organize them automatically, rename them properly, fix their EXIF data and interpolate GPS for pictures without location information.

## 1. December 2022: PicturesManager

I started designing a desktop app that would let me define automatic grouping rules to organize pictures on the disk based on EXIF attributes.

This was in 2022, when I had just joined my school, [INSA Lyon](/experience/insa-prep). I discovered Rust that year, and [**PicturesManager**](https://github.com/ClementGre/PicturesManager) became my first Rust project, aiming to fix my picture issues with an ambitious stack built with [Tauri](https://tauri.app/): a Rust backend coupled with a Rust [WebAssembly](https://webassembly.org/) frontend written in [Yew](https://yew.rs/).

My mistake here was to focus on the quality of the code and on the UI rather than on the core features. I remember working on the menu bar to get nice mouse and keyboard navigation. It took me more than a month to code it in Yew, and it was beautiful. But the app was not a menu bar, it was a picture manager.

::gallery
![PicturesManager grid view](./picturesmanager.png "The PicturesManager grid view")
![PicturesManager carousel view](./picturesmanager-carousel.png "The PicturesManager carousel view")
::

I stopped soon enough, in early 2023, and this app became one of those projects you start and never finish. It felt more like a fun way to discover Rust than like building a final product. But what I wanted was to build my idea, and it kept running in my head for a full year.

Nonetheless, the UX elements I built in PicturesManager live on: the latest version of Archypix reuses its custom adaptive grid view, which lets pictures keep their aspect ratio while covering all the available space, something that took me hours to build in 2023.

## 2. March 2024: PMCloud

In March 2024, I came back with a new approach to my core problem, and it was a whole new step compared to my original desktop app: I was making a web app. To mark the transition, I called it [**PMCloud**](https://github.com/ClementGre/PMCloud), for PicturesManager Cloud.

Repelled by the complexity of Yew, I decided to go back to a simpler [Vue.js](https://vuejs.org/) frontend. I kept Rust for the backend, with a [Rocket](https://rocket.rs/) API and the [Diesel](https://diesel.rs/) ORM.

Moving to the web meant a whole new infrastructure challenge, and also a whole new design. PMCloud organized pictures this way:

- Pictures have tags, and tags belong to a tag group. A tag group can be `multiple`, allowing a picture to have several tags from that group, and it can be `required`, requiring every picture to have at least one tag from that group.
- Arrangements and groups followed the same mechanism: the user could configure an arrangement strategy, a way to sort pictures into the groups of that arrangement based on the pictures' tags.
- Sharing happened at the group level, and the match-conversion mechanism reversed the strategy of an arrangement to automatically make received pictures match an owned group.
- Hierarchies were a way to project arrangements and groups into a hierarchical view, which could later be synchronized over WebDAV to desktops and Android phones.

The concept was there, and the database schema was built:

::gallery
![The database schema of PMCloud](./pmcloud-database.png "The PMCloud database schema: the tag chain, groups, and arrangements with their strategy stored as JSON")
::

But once again, I made the same mistake: focusing on details rather than on the features that would have made PMCloud an MVP. I polished the sign-in flow with email confirmation, [TOTP](https://en.wikipedia.org/wiki/Time-based_one-time_password) 2FA support, neat email templates, a clean landing page, SSR and frontend routing with [Nuxt](https://nuxt.com/), but I built none of the actual features. I had a premium authentication framework, and nothing to do with pictures.

![The sign-in page of PMCloud](./pmcloud-signin.png "The PMCloud sign-in page")

## 3. January 2025: Archypix, first generation

This was more of a rebranding and restructuring of the codebase ([backend](https://github.com/ClementGre/old-archypix-app-back) and [frontend](https://github.com/ClementGre/old-archypix-app-front)) than a whole new project, and that's where I started building real features, creating a working MVP of Archypix. By the end of 2025, tags and arrangements were working perfectly and were fully polished. Hierarchies and sharing were not there yet.

::gallery
![Tags and sidebar in Archypix 1st gen](./archypix-1gen-tags-view.png "Filtering by tag, with the sidebar showing tags, EXIF and attributes")
![Tag group config in Archypix 1st gen](./archypix-1gen-tags-config.png "Configuring the tags of a tag group")
![Arrangement config in Archypix 1st gen](./archypix-1gen-arrangement-config.png "Configuring an arrangement with recursive AND/OR/NOT blocks")
::

The catch was that the complexity I had escaped by switching to Vue came back to bite me with Diesel. I spent hours fighting with types to build complex filtering SQL queries on the fly. Diesel was just not flexible enough for me.

But the bigger deal was realizing that arrangement rules were heavy to process: they had to run on every single picture, and every tag change could cascade through the arrangement strategies of multiple accounts if the picture was shared. I had a strange feeling that this would never scale, and that the project was way too ambitious. I was working very slowly on Archypix: my other projects and my new [IT Lead position at the Student Union](/experience/student-union) left it very little room.

In the end, all these hours fighting with Rust got me a [Rust development internship on a cluster scheduler](/experience/inria) in 2025, so none of this was for nothing: I learned a lot. But that wasn't enough for me: I wanted to finally migrate my pictures out of [Nextcloud](https://nextcloud.com/) and store them in a dedicated app. I tried [Immich](https://immich.app/), but it felt too much like Google Photos, with no room left for organization.

## 4. January 2026: Archypix, from scratch

This time, I redesigned the core features for the second time. I turned [Archypix](https://github.com/ClementGre/Archypix) into a tags-first system and dropped arrangements: strategies no longer sort pictures into groups based on predicates. They became **tagging services**, which tag pictures directly based on a recursive predicate, an incoming-share mapping, timeline segmentation, or ML grouping (faces, kind, geotemporal clustering).

Sharing now happens at the tag level, [SQLx](https://github.com/launchbadge/sqlx) replaced Diesel, and React replaced Nuxt.

But the bigger change is decentralization. I wanted Archypix to scale infinitely, and since it is meant to be self-hosted, I wanted users to be able to share pictures across instances. Killing two birds with one stone, I also allowed federation within a single domain, so a large organization can spread its users over multiple instances seamlessly.

My federation protocol is inspired by [Matrix](https://matrix.org/)'s. Users are written `@username:domain.com`, and a [WebFinger](https://webfinger.net/)-like protocol resolves `domain.com` to the Archypix backend that actually handles a given user.

![Archypix federation: archypix.com runs a resolver in front of two backends, while example.com forwards its resolver path to a single self-hosted backend](./federation.svg "Alice, on archypix.com, shares with Bob, self-hosted on example.com: the app asks the resolver where Alice lives (1) and talks to her backend (2), which asks example.com where Bob lives (3) and shares with his backend (4)")

## 5. June 2026: building it with Claude Code

In June 2026, I subscribed to Claude Pro and started building Archypix with [Claude Code](https://claude.com/product/claude-code). This is what is finally getting me to v1.0, coming very soon, in December 2026.

At first, I worked a lot on the groundwork: the instance configuration framework, the routine framework, the controller/service/repository layers, etc. Even with LLMs, this took time, but within two months I had a production app running on my [homelab](/projects/homelab), with all the basic features working and a two-instance federation, just to prove it could be done. That was a success. AI made my dream possible, and it took 120k lines of code.

I kept improving Archypix, [released it publicly](/posts/2026-08-archypix-release) in August, and I'm now putting the finishing touches on v1.0.

![The Archypix web app, a few weeks before v1.0](./archypix-v1.png "Archypix today, the full-featured web app, a few weeks before v1.0")

Without realizing it, I had switched from developer to architect and product owner. I decided how to lay out my routine framework, and how to handle app configuration in my config system. I was the one choosing to drop the idempotency key on my jobs table, and to make the jobs themselves idempotent instead. And this was my position from the start: I had the ideas and the technical solutions in mind, I was just missing the time for such an enormous project.

Today, Archypix already supports custom tagging rules, ML grouping (faces, kind, geotemporal clustering), the complete hierarchy mechanism, cross-instance sharing and public share links. It also has EXIF editing tools, including batch edits and quick GPS fixes with interpolation: the very thing I wanted back in 2022.

v1.0 is coming very soon, in December 2026. In the meantime, if you want to try it, check out [archypix.com](https://archypix.com), or self-host it from the [GitHub repository](https://github.com/ClementGre/Archypix)!
