# Security Specification (Phase 0: Payload-First Security TDD)

## 1. Data Invariants
1. **Strict Ownership**: Every document in `/users/{userId}` and its subcollections (`leads`, `deliveries`, `kpis`, `pitchKits`, `workspace`) belongs exclusively to `userId == request.auth.uid` with `request.auth.token.email_verified == true`.
2. **No Cross-Tenant Reads/Lists**: No user may read, list, create, update, or delete another user's profile or subcollection documents.
3. **Strict Key Allowlists & Type/Size Bounds**: Every `create` verifies exact required/allowed keys (`hasAll` + `hasOnly`), string `.size()` bounds, numeric bounds, enum values, and valid ID regex `^[a-zA-Z0-9_-]+$`.
4. **Immutable Ownership & Creation Timestamps**: `ownerId` / `uid` and `createdAt` can never change on update; `createdAt` and `updatedAt` must equal `request.time`.
5. **Parent Existence Gate**: Subcollection creates verify `existsAfter(/databases/$(database)/documents/users/$(userId))`.

## 2. "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read/list/write to `/users/userA/leads`.
2. Authenticated but unverified email (`email_verified: false`) create on `/users/userA/leads/L-001`.
3. Cross-tenant read/list on `/users/userB/leads` by `userA`.
4. Cross-tenant write with spoofed `ownerId: "userB"` under `/users/userA/leads/L-001`.
5. Ghost/shadow field injection (`isAdmin: true`) on `Lead` create or update.
6. Invalid document ID poisoning (`L-001/../../other` or 500-char ID) on create.
7. Oversized `notes` string (> 4000 chars) on `Lead` create/update.
8. Invalid `status` enum (`"99 - Hacked"`) on `Lead` update.
9. Tampering with immutable `createdAt` or `ownerId` during `Lead` update.
10. Client-forged timestamp (`createdAt` != `request.time`) on `Lead` or `WorkspaceSettings` create.
11. Unbounded `auditItems` array (> 20 entries) or invalid element type on `PitchKit` write.
12. `users` collection `list` scraping attempt by an authenticated user.
