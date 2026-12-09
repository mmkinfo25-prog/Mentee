# Security Specification — Crimson Archive Student Directory & Portal

## 1. Data Invariants
1. **Strict PII Isolation**: Every `/students/{studentId}` record contains PII (`mobile`, `parentMobile`, `address`, `customValues`). Only the faculty owner (`ownerId == request.auth.uid`), the explicitly linked student (`studentUid == request.auth.uid`), or a verified admin may read or query the record.
2. **Identity Integrity**: On creation, `ownerId` MUST match `request.auth.uid` and the user MUST have a verified email (`request.auth.token.email_verified == true`). `ownerId` and `createdAt` are immutable after creation.
3. **Path Variable Hardening**: Every single-document operation (`get`, `create`, `update`, `delete`) validates `isValidId(docId)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
4. **Workspace Ownership**: `/workspaces/{workspaceId}` is strictly bound to `workspaceId == request.auth.uid` and `ownerId == request.auth.uid`. `customFieldDefs` is bounded to `<= 20` items with validated structure.
5. **Temporal Integrity**: `createdAt` on create and `updatedAt` on create/update MUST equal `request.time`.
6. **Tiered Updates**:
   - Tier 1 (Faculty Owner / Admin): Can update all non-immutable student fields via explicit allowlisted `affectedKeys().hasOnly(...)`.
   - Tier 2 (Linked Student): Can update self-service profile fields only; cannot alter `ownerId`, `studentUid`, `regNo`, `rollNo`, or `createdAt`.
7. **Admin Protection**: `/admins/{adminId}` denies all client writes; admin email check requires `request.auth.token.email_verified == true`.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unauthenticated Student Read**: `GET /students/s1` with `auth = null`.
2. **Cross-User PII Read**: `GET /students/s1` where `s1.ownerId = "facultyA"` as `facultyB` (non-admin, non-linked).
3. **Unscoped List Query**: `LIST /students` as `facultyB` without matching `ownerId == "facultyB"` or `studentUid == "facultyB"`.
4. **Shadow Field Injection on Create**: `CREATE /students/s99` including extra key `isAdmin: true`.
5. **Identity Spoofing on Create**: `CREATE /students/s99` as `facultyB` with `ownerId: "facultyA"`.
6. **Unverified Email Write**: `CREATE /students/s99` with `auth.token.email_verified = false`.
7. **ID Poisoning**: `CREATE /students/../../../bad$id` with invalid characters or length > 128.
8. **Immutable Field Mutation**: `UPDATE /students/s1` attempting to change `ownerId` or `createdAt`.
9. **Client Timestamp Forgery**: `UPDATE /students/s1` setting `updatedAt` to a client-chosen timestamp instead of `request.time`.
10. **Value Poisoning on Update**: `UPDATE /students/s1` setting `stayType: "InvalidStay"` or `name` to a 500-char string or `arrears: -5`.
11. **Tier 2 Privilege Escalation**: Linked student attempting to update `regNo` or `rollNo` on `/students/s1`.
12. **Unbounded Array / Admin Self-Assignment**: `UPDATE /workspaces/uid` with 25 `customFieldDefs` items, or `CREATE /admins/uid` with `{ role: "admin" }`.
