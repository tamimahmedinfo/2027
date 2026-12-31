# Security Specification — Our New Year Universe 2027

## 1. Data Invariants
1. A `Universe` document at `/universes/{universeId}` must have a URL-safe `slug` matching `universeId` (`^[a-zA-Z0-9_-]{3,64}$`).
2. `ownerId` and `createdAt` on a `Universe` are immutable after creation and must always equal `request.auth.uid` and `request.time` respectively at creation time.
3. No PII (email, phone, physical address) may ever be stored inside `/universes/{universeId}` or `/universes/{universeId}/wishes/{wishId}` because shareable links are readable by link holders.
4. Collection listing (`allow list`) on `/universes` is strictly restricted to `resource.data.ownerId == request.auth.uid` so strangers cannot enumerate or scrape other users' universes.
5. All write operations (`create`, `update`, `delete`) require a signed-in user with `request.auth.token.email_verified == true`.
6. All nested maps (`couple`, `opening`, `hero`, `poems`, `story`, `letter`, `garden`, `fireworks`, `gallery`, `surprise`, `music`) must pass strict key/type/size validation and bound list lengths to stay safely inside Firestore limits.
7. A `Wish` at `/universes/{universeId}/wishes/{wishId}` cannot exist without an existing parent `/universes/{universeId}` document, and its `universeId` field must match the path wildcard.
8. `Wish` documents are immutable once created (`allow update: if false`). Deletion is allowed only by the wish's `authorUid` or the parent universe's `ownerId`.
9. Collection listing on `/universes/{universeId}/wishes` must evaluate `resource.data.universeId == universeId`.
10. Document IDs on all single-document operations must pass `isValidId(id)`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Identity Spoofing (Universe Create)**: Authenticated user A creates `/universes/alice-2027` with `ownerId: "user-b-uid"`. Must be `PERMISSION_DENIED`.
2. **Unverified Email Write**: Authenticated user with `email_verified: false` creates `/universes/unverified-2027`. Must be `PERMISSION_DENIED`.
3. **Shadow / Ghost Field Injection (Universe Create)**: Owner includes extra unexpected field `isAdmin: true`. Must be `PERMISSION_DENIED`.
4. **Shadow Update (Universe Update)**: Owner updates `hero` plus ghost field `ownerEmail: "x@y.com"`. Must be `PERMISSION_DENIED`.
5. **Immutable Owner Tampering**: Owner tries to change `ownerId` or `slug` or `createdAt` on update. Must be `PERMISSION_DENIED`.
6. **Client Timestamp Forgery**: Owner creates a universe with `createdAt` set to a past client timestamp instead of `request.time`. Must be `PERMISSION_DENIED`.
7. **ID Poisoning Attack**: Attacker creates `/universes/<200-char-invalid-id>` or `/universes/bad$id!`. Must be `PERMISSION_DENIED`.
8. **Cross-Owner List Enumeration**: User A runs an unfiltered `list` query on `/universes` (without matching `ownerId == uid`). Must be `PERMISSION_DENIED`.
9. **Cross-Owner Update / Delete**: User B attempts to update or delete User A's `/universes/alice-2027`. Must be `PERMISSION_DENIED`.
10. **Oversized / Value Poisoning Attack**: Owner sets `music.title` to a 500-char string, or `poems.items` to 50 items, or `hero.heading` to a boolean. Must be `PERMISSION_DENIED`.
11. **Orphaned Wish Create**: User creates `/universes/nonexistent-999/wishes/w1` where the parent universe does not exist. Must be `PERMISSION_DENIED`.
12. **Cross-Universe Wish Spoofing & Unauthorized Delete**: User creates a wish under `/universes/u1/wishes/w2` with `universeId: "u2"`, or User C (neither wish author nor universe owner) attempts to delete a wish, or attempts to update a wish. Must be `PERMISSION_DENIED`.
