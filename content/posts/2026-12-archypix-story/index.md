---
title: The twisting story of Archypix, and how AI allowed me to reach v1.0
date: 2026-12-05
type: retrospective
entries: [archypix]
tags: [dev, self-hosted, web, open-source]
summary: Archypix was a piece of software I dreamt about for years. I rebuilt it three times with new ambitions. Ambitions that were so high that it took me 4 years to release the v1.0.
#cover: ./cover.jpg
lang: en
---

I always had this frustration when managing my pictures on Android. Google photos felt too restrictive: I wanted to be able to view my pictures on my PC, neatly sorted into directories, but copying files over USB was not enough for me: I wanted a tool to organize them automatically, rename them properly, fixing EXIF and interpolating GPS for pictures without location information.

## 1. December 2022: [PicturesManager](https://github.com/ClementGre/PicturesManager)

I started scheming a desktop app that would allow to define automatic grouping rules to organize pictures on the disk based on EXIF attributes.

This was in 2022, when I just joined my school, INSA Lyon. I discovered Rust this year, and [**PicturesManager**](https://github.com/ClementGre/PicturesManager) became my first Rust project, aiming to fix my pictures issues with an ambitious stack built with [Tauri](https://tauri.app/): a Rust backend coupled with a Rust [WebAssembly](https://webassembly.org/) frontend written in [Yew](https://yew.rs/).

My mistake here was to focus on the quality of the code and on the UI rather than the core features. I remember working on the menu bar to have nice mouse and keyboard navigation. It took me more than a month to code it in [Yew](https://yew.rs/), and it was beautiful. But the app was not a menu bar, it was a picture manager. 

::gallery
![PicturesManager grid view](./picturesmanager.png "PicturesManager innovative grid view")
![PicturesManager carousel view](./picturesmanager-carousel.png "PicturesManager carousel view.")
::

I stopped soon enough in early 2023, and this app became one of the projects we start and never finish.
It felt more like a fun way to discover Rust than building a final product.
But what I wanted was to build my idea, and it kept running in my head during a full year.

Nonetheless, I still reuse the UX elements I built in PicturesManager: the latest version of Archypix reused the custom adaptative grid view, allowing pictures to keep their aspect ratio while covering all the usable area, something I took hours to build in 2023.


## 2. March 2024: [PMCloud](https://github.com/ClementGre/PMCloud)

I arrived in March 2024 with a new implementation for my core problem, and it was taking a whole new step compared to my original desktop app: I was making a web app, and to mark the transition, I called it [**PMCloud**](https://github.com/ClementGre/PMCloud) for PicturesManager Cloud.
Repelled by the complexity of Yew, I decided to get back on a simpler [Vue.js](https://vuejs.org/) frontend.
I kept Rust as a backend, with a [Rocket](https://rocket.rs/) API and the [Diesel](https://diesel.rs/) ORM.

Moving to the web meant a whole new infrastructural challenge, and also a whole new design. PMCloud organized pictures this way:
- Pictures have tags, and tags belong to a tag group. A tag group can be `multiple`, allowing a picture to have multiple tags from that group, and a tag group can be `required`, requiring all pictures to have at least one tag from that tag group.
- There was the same mechanism with arrangements and groups: The user could configure an Arrangement strategy which is a way to sort pictures within groups of that arrangement based on the pictures tags.
- Sharing was made at the level of a group, and the match-conversion mechanism reversed the strategy of an arrangement to automatically make the received pictures match an owned group.
- Hierarchies was a way to project arrangements and groups to a hierarchical view, that could later be synchronized in WebDAV to desktops and Android phones.

The concept was here, and the database schema was built:
::gallery
![The database schema of PMCloud](./pmcloud-database.png "Database schema of PMCloud: tags chain, groups and arrangements with strategy as JSON.")
::
But once again, I did the same mistake: focusing on details rather than the features that would have made PMCloud a MVP. I polished the sign-in flow with email confirmation, [TOTP](https://en.wikipedia.org/wiki/Time-based_one-time_password) 2FA support, neat email templates, clean landing page, SSR and frontend routing with [Nuxt](https://nuxt.com/), but I developed nothing of the actual features. I had the premium authentication framework, but none of the pictures features.

![The sign in page of PMCloud](./pmcloud-signin.png "Sign in page of PMCloud")

## 3. January 2025: Archypix (first generation) ([back](https://github.com/ClementGre/old-archypix-app-back) / [front](https://github.com/ClementGre/old-archypix-app-front))

This was more of a rebranding and restructuration of the codebase than a whole new project, and that’s where I started building real features, creating a working MVP of Archypix. In the end of 2025, tags and arrangement were working perfectly and were fully poslished. Hierarchies and sharing were not here yet.

::gallery
![Tags and sidebar in Archypix 1st gen](./archypix-1gen-tags-view.png "Filter by tag and sidebar showing tags, EXIF, and attributes")
![Tag group config in Archypix 1st gen](./archypix-1gen-tags-config.png "Configuration of a Tag Group’s tags")
![Arrangement config in Archypix 1st gen](./archypix-1gen-arrangement-config.png "Configuration of an arrangement with recursive AND/OR/NOT blocks.")
::

The catch here was that the complexity I left by switching to Vue returned into my face with Diesel. I spent hours fighting with types to build complex filtering SQL queries on the fly. Diesel was just not flexible enough for me.

But the bigger deal was that I realized that the arrangement rules were heavy to process: they had to be done on every single picture, and every tag change could span on multiple account’s arrangement strategies if the picture were shared. I had a strange feeling that this would never scale, and that the project was way too ambitious. I was working very slowly on Archypix, with all my other projects and my new Head of IT position in the Student Union letting it a very small space to live.

In the end, all these hours fighting with Rust got me a Rust development internship on a cluster scheduler in 2025, so all of this wasn’t for nothing, I learned a lot, but that didn’t confort me enough: I wanted to finaly migrate my pictures out of [Nextcloud](https://nextcloud.com/) and store them in a dedicated app. I tried [Immich](https://immich.app/), but it felt too much like Google photos, with no room left for organization.

## January 2026: [Archypix](https://github.com/ClementGre/Archypix) (current, from scratch)

This time I redesigned for the second time the core features of the app. I transformed it into a tags-first system, dropping the arrangement system: strategies are not anymore used to organize pictures into groups based on predicate: they become **Tagging Services** which directly tag pictures based on predicate (recursive predicate, incoming-share mapping, timeline segmentation, or ML grouping (faces, kind, geotemporal clustering)). Sharing is now at the tag level, [Diesel](https://diesel.rs/) is replaced by [SQLx](https://github.com/transact-rs/sqlx), and Nuxt is replaced by React.

But the bigger change is decentralization. I wanted Archypix to be able to scale infinitely, and since it is aimed to be a self-hostable app, I wanted to allow users to share pictures cross-instance. Killing two birds with one stone, I also allowed federation within a single domain, so a large organization can distribute users on multiple instances seamlessly.
I inspired my federation protocol from the [Matrix](https://matrix.org/) one. Users are denoted `@username:domain.com`, and a [Webfinger](https://webfinger.net/)-like protocol allows to resolve `domain.com` to the actual Archypix backend domain that handles a given user. 

In June 2026, I subscribed to Claude Code Pro, and started building Archypix with it. This is what allowed me to reach the v1.0 today. In the beginning, I worked a lot on the groundwork: the instance configuration framework, the routine framework, the controller/services/repository layers, etc. Even with LLMs, it took me months, but in two months I had a production app running on my homelab, with all basic features working, and with a two-instances federation, just to prove that it can do it. That was a success. AI made my dream possible, and it took 120k lines of code. I kept working on improving Archypix until reaching the v1.0, and without realizing it, I switched from developer to architect and product owner. I was deciding how I layed out my routines framework, how I handled app configuration in my config system. I was the one choosing to drop the idempotency key on my jobs table, making the jobs idempotent themselves instead. And this was my position from the start: I had ideas and technical solutions in mind, I was just missing the time for this enormous project.
