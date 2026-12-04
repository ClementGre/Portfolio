---
title: "Archypix: tag-based self-hosted photo library with rule-based auto-tagging, WebDAV sync, and cross-instance sharing"
date: 2026-08-01
type: announcement
entries: [archypix]
tags: [dev, self-hosted, open-source]
summary: First public release of Archypix, a photo library where everything is organised by tags, synced over WebDAV and shared across instances.
cover: ./archypix-1.webp
lang: en
---

<!-- Originally posted on r/selfhosted. -->

Everything in Archypix is organised by tags instead of albums, and the rest of the app is a view on top of that. Sync and shares are all projections of your tag tree.

Tags are hierarchical paths (`/Photos/Travel/Alps`), and tagging a deep path implicitly tags its parents. The tagging can be automated with tagging services that re-run on every upload, edit or received share, and can tag by date (calendar segmentation), by metadata through an AND/OR/NOT predicate builder, or by which share a photo came from.

![The Archypix web app showing photos tagged /Place/Paris](./archypix-1.webp "Browsing /Place/Paris: the tag tree on the left, the selected photo's tags and EXIF on the right")

From those tags you build hierarchies with different types of nodes (expand tag subtree, static directory, custom predicate directory, drop directory, ...), and mount the result over WebDAV. It's bidirectional: move a file between folders in your file manager and its tags change on the server. That's what lets it sync with any device and native gallery apps.

Sharing is federated. Users are `@username:domain`, so you can share a tag with someone on another instance; your files stay on your server and their client fetches directly from you. New photos matching the tag are announced automatically, shares are transitive and revocable, and recipients map what they receive into their own tags. Public link shares are also possible.

Also in: clean modern viewer, batch retag/EXIF/trash with dry-run, GPS and capture-date fixing tools, trash retention, per-user quotas, works with any S3-compatible storage.

Not there yet: iOS sync app, face recognition, picture versioning, EXIF history. Pre-1.0.

Built with Rust/Axum, Postgres, Redis, S3, separate Rust workers for thumbnails and EXIF. Try it out with `docker compose up -d`, AGPL-3.0.

[github.com/ClementGre/Archypix](https://github.com/ClementGre/Archypix)

Feedback welcome 😊
