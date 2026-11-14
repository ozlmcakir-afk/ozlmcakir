# Security Specification — 3-A Öğretmen Ajandası

## 1. Data Invariants
1. **Strict Ownership**: Every document in `dailyPlans`, `topicGames`, `students`, and `performances` belongs to a single verified teacher (`ownerId == request.auth.uid`) with `request.auth.token.email_verified == true`.
2. **No Cross-Teacher Leakage**: `allow list` and `allow get` strictly evaluate `resource.data.ownerId == request.auth.uid`. No blanket `isSignedIn()` reads exist.
3. **Referential Integrity**: A `StudentPerformance` document cannot be created unless the referenced `studentId` exists (or is created in the same atomic batch) in `/students/{studentId}` and belongs to the same `request.auth.uid`.
4. **Temporal & Identity Immutability**: `id`, `ownerId`, and `createdAt` are immutable after creation. `createdAt` and `updatedAt` must equal `request.time`.
5. **Bounded Payloads**: All strings, IDs (`^[a-zA-Z0-9_\-]+$`, max 128 chars), enums, and numeric ranges are strictly validated by `isValid[Entity](incoming())` on both `create` and `update`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Read/Write**: Reading `/dailyPlans` without `request.auth`.
2. **Unverified Email Spoofing**: Writing with `request.auth != null` where `email_verified: false`.
3. **Shadow / Ghost Field Injection**: Creating a `TopicGame` with an extra `{ isAdmin: true }` field (blocked by `keys().hasOnly()`).
4. **Cross-Owner Spoof on Create**: Creating a `Student` with `ownerId: "other-teacher-uid"` (blocked by `data.ownerId == request.auth.uid`).
5. **Owner Reassignment on Update**: Updating a `DailyPlan` to change `ownerId` (blocked by `affectedKeys().hasOnly()` and `incoming().ownerId == existing().ownerId`).
6. **ID Poisoning**: Creating a document with a 1500-character ID or invalid characters `../etc/passwd` (blocked by `isValidId()`).
7. **Resource Exhaustion**: Writing a 50KB string into `DailyPlan.generalNote` (blocked by `.size() <= 4000`).
8. **Type Confusion / Value Poisoning**: Updating `StudentPerformance.score` to `"five"` or `999` (blocked by `score is number && score >= 1 && score <= 5`).
9. **Client Timestamp Forgery**: Setting `createdAt` to a past date instead of `request.time` (blocked by `incoming().createdAt == request.time`).
10. **Orphaned Performance Record**: Creating a `StudentPerformance` with a non-existent `studentId` or another teacher's `studentId` (blocked by `getAfter` ownership check).
11. **Enum Bypass**: Creating a `StudentPerformance` with `attendance: "izinli_fake"` (blocked by enum check).
12. **Global List Scraping**: Querying `/students` without a matching `where('ownerId', '==', uid)` filter (blocked by `allow list: if isSignedIn() && existing().ownerId == request.auth.uid`).

## 3. Red Team Audit Summary
- **Global Safety Net**: `match /{document=**} { allow read, write: if false; }` placed first.
- **No `request.resource` in `read`/`delete`**: Checked and verified.
- **All `update` blocks start with `isValid[Entity](incoming())`**: Checked and verified.
- **No `get()`/`exists()` inside `allow list`**: Checked and verified.
