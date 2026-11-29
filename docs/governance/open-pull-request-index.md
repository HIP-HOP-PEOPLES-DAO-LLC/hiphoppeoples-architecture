# Open Pull Request Index

**Document ID:** HHP-PR-INDEX-001  
**Indexed:** 2026-11-29 (America/New_York)  
**Repository:** HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture  
**Classification:** Internal governance / non-sensitive summary  
**Source:** GitHub open pull requests at the SHAs below  

This index lists the five pull requests that were open when it was written. It does not amend HHP-EC-STATUS-001 or HHP-HIST-REG-001. The production HOLD remains in effect.

Listing a pull request does not approve a merge, a deployment, a publication, a database write, an authentication-provider activation, or a customer communication. Executive approval is required before merging. Head SHAs are the commits observed at index time. Later commits on a branch are not automatically reflected here.

## Open pull requests

| PR | Title | Head branch | Head SHA | Draft | Hold recorded on the pull request |
|---|---|---|---|---|---|
| [#8](https://github.com/HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture/pull/8) | STEVIE-WEB-ROUTER-001 Sprint 1: Stevie Web Kit + Emerald City XP slice | `cursor/stevie-web-router-001-sprint1-1812` | `17fbe38a3346a4c83bdebcc8b48c20ea955627e6` | No | Does not deploy to production, apply Supabase migrations, transmit merchant applications, or activate payroll. |
| [#7](https://github.com/HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture/pull/7) | DRAFT: Holiday Quest private DLQ + n8n abandoned-sync staff alert | `feature/holiday-quest-dlq-alert-20261109` | `ac3b0be980e27840b8dd31a84884816a779e195f` | Yes | Staged for operator review. No live n8n workflow, no Supabase schema changes, and no emails sent. |
| [#6](https://github.com/HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture/pull/6) | DRAFT: Emerald City Founder and Member Hub — email sign-in, passports, staff queue, District 00 | `feature/emerald-city-member-hub-20261109` | `91ab67d434d356492ba7cf542de159004ee0c37c` | Yes | Do not merge or announce as live enrollment. Supabase G0 schema was not changed. |
| [#4](https://github.com/HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture/pull/4) | docs: Hip Hop Peoples Universe media & marketing layer (UNPUBLISHED draft) | `cursor/hhp-universe-media-marketing-6482` | `b99bf1059e09813b3e00d3d992bb3bea7cea5d19` | Yes | Left as draft. No merge. No Wix publish. No external send. |
| [#3](https://github.com/HIP-HOP-PEOPLES-DAO-LLC/hiphoppeoples-architecture/pull/3) | Draft: Market & Asset Lab implementation architecture v0.1 | `feature/market-asset-lab-2026-09-19` | `e78cdd46040673b771a06d845250bffbbff4b061` | Yes | Draft only. No production chain, payment, token, or liquidity changes are authorized. |

## Rollback

This file is documentation on the review branch `cursor/stevie-cursor-002-docs-repair-0a52`. Revert that branch’s documentation commit, or close its pull request without merging, to remove the index from review. `main` is unchanged until an authorized merge.
