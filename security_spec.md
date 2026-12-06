# AharaLens Firestore Security Specification

## 1. Data Invariants
1. All collections and documents outside `/users/{uid}` and `/users/{uid}/scans/{scanId}` are denied by default.
2. Only authenticated, email-verified users (`request.auth != null && request.auth.token.email_verified == true`) may access their own `users/{uid}` profile or `users/{uid}/scans/{scanId}` subcollection.
3. Cross-user reads, list queries, writes, updates, and deletes on `/users/{otherUid}` or `/users/{otherUid}/scans/*` must always fail with `PERMISSION_DENIED`.
4. `users/{uid}` documents cannot be listed across the collection (`allow list: if false;`), isolating PII (`email`, `displayName`, dietary allergies).
5. `users/{uid}` documents require exact allowlisted keys (`hasAll` + `hasOnly`), type/size limits, `email == request.auth.token.email`, `createdAt == request.time` on create, and immutable `email` and `createdAt` on update (`updatedAt == request.time`).
6. `users/{uid}/scans/{scanId}` documents require parent `/users/{uid}` existence (Master Gate), exact allowlisted keys, immutable snapshots (`allow update: if false;`), `createdAt == request.time` on create, and no image/binary base64 blobs inside `analysisSummary`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA`.
2. Unauthenticated write to `/users/userA/scans/scan_001`.
3. Cross-user `get` by `userB` on `/users/userA`.
4. Cross-user `list` by `userB` on `/users/userA/scans`.
5. Collection-wide `list` by `userA` on `/users`.
6. Unverified email claim (`email_verified == false`) attempting to create `/users/userA`.
7. Spoofed `email` on `/users/userA` create (`email: "someone_else@example.com"` != `request.auth.token.email`).
8. Ghost/shadow field injection on `/users/userA` create or update (e.g., `"isAdmin": true`, `"role": "admin"`).
9. Mutating immutable `email` or `createdAt` on `/users/userA` update.
10. Client-forged `createdAt` or `updatedAt` timestamp (not equal to `request.time`).
11. Oversized `displayName` (>100 chars) or oversized `scanId` path poisoning (>128 chars or invalid characters).
12. Creating `/users/userA/scans/scan_001` with `confirmedIngredients` empty or with an unallowed extra field (`imageBase64`).
