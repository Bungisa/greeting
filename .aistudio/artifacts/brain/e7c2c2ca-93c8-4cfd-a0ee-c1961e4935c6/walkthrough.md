# Security Summary

**Reviewed Files**: 28 (backend server, Vercel entry point, Firebase client & rules, blueprint schema, frontend rendering/parser modules, and package dependencies)
**Issues Resolved**: 11

### Issues Resolved
| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
|---|---|---|---|---|---|---|
| Arbitrary File Read | `server.ts` | 3342 | The `/assets/aistudio/:filename` route joined the raw filename directly into a filesystem path without rejecting `..` or path separators, allowing encoded directory traversal to read server files. | High | Fixed | Enforced strict `path.basename` equality, an alphanumeric filename allowlist, and `path.resolve` confinement inside `public/assets/aistudio/`. |
| Internal Network Request Exposure | `server.ts` | 3463 | `/api/download-pdf` fetched any user-supplied `http://` or `https://` URL directly from the server without checking for localhost, cloud metadata, or private network addresses, and its local path check omitted a trailing path separator. | High | Fixed | Added HTTPS-only external URL validation with DNS resolution checks that block loopback, link-local, metadata, and private IP ranges, added a 20s timeout and 25 MB cap, disabled automatic redirects, and tightened local downloads to `.pdf` files inside `public/`. |
| Self-Assigned Teacher Role | `firestore.rules` | 175 | Any newly signed-in user could create their own `users/{userId}` document with `role: "teacher"`, gaining permission to edit public educational documents and read all students' mock exam attempts. | High | Fixed | Restricted self-registration on `users/{userId}` strictly to `role: "student"`; only an existing admin can grant `teacher` or `admin` roles. |
| Exposed Teacher Contact Details | `firestore.rules`, `src/firebase.ts` | 191, 535 | Publicly readable `simulationSuggestions` documents stored teachers' personal phone/email (`contactInfo`), and the update rule did not prevent unauthenticated callers from overwriting `contactInfo` or `id`. | High | Fixed | Removed `contactInfo` from public `simulationSuggestions` documents, moved optional contact details into a private admin-only `simulationSuggestionContacts` collection, and locked public updates to incrementing `upvotes` by 1 via `affectedKeys().hasOnly(['upvotes'])`. |
| Broken Cloud Writes (Schema Drift) | `firestore.rules`, `src/firebase.ts` | 36, 51, 67, 105 | `documents`, `mockExams`, and `leaderboard` rules rejected valid fields written by `src/firebase.ts` (`solutionUrl`, `school`, `nectaDivision`, `durationSeconds`, `bestGrade`), and repeat Google sign-in tried to reset promoted teachers back to `student`. | High | Fixed | Synchronized `firestore.rules`, `firebase-blueprint.json`, and `src/firebase.ts` across all collections and updated Google sign-in to preserve existing promoted roles. |
| Unsanitized SVG Rendering | `src/App.tsx` | 7516 | Daily Quiz diagrams were injected into the DOM directly without passing through the HTML/SVG sanitizer. | Medium | Fixed | Wrapped `diagramSpec.svgHtml` in `sanitizeUntrustedHtml(...)` before rendering. |
| Missing Token Audience Check | `server.ts` | 323 | Admin Google sign-in checked email and verified status from Google's tokeninfo endpoint but did not verify that the token was issued for this app's client/project ID. | Medium | Fixed | Added strict audience (`aud`) verification against the app's configured Firebase project ID and OAuth client ID. |
| Share Page Header & Redirect Hardening | `server.ts` | 3180 | The `/s/:pageType/:docId` share route built redirect URLs directly from unvalidated `Host` and `X-Forwarded-Proto` headers and embedded them in an inline `<script>`. | Medium | Fixed | Restricted protocol to `http`/`https`, validated `Host` against the allowed domains allowlist (falling back to `elimika.online`), and escaped `<` inside the inline script string. |
| Unverified Video Download Host | `server.ts` | 2758 | `/api/video-download` sent the server's Google API key header to the operation's returned URI without confirming the host belonged to `*.googleapis.com`. | Medium | Fixed | Enforced `https:` and a `*.googleapis.com` hostname check before attaching `x-goog-api-key`. |
| Unrestricted Formula Helper Lookup | `src/components/mathFormulaParser.ts` | 221 | The pre-evaluation allowlist regex stripped any `_fn.<lowercase>` identifier, allowing `_fn.constructor` to pass validation. | Medium | Fixed | Explicitly rejected `_fn`, `__FN`, `constructor`, and prototype keywords in raw input and narrowed the strip check to the exact allowlisted math function names. |
| Vulnerable & Undeclared Packages + Unbounded API Stores | `package.json`, `server.ts` | 28, 3484, 3831 | `dompurify` (used directly in `src/utils/mathRenderer.ts`) was undeclared and pulled transitively at a vulnerable version (`3.4.17`); `express` pulled a vulnerable `body-parser`; and `/api/sheets`, `/api/classroom-games/*`, and `/api/wrong-way/rooms` lacked rate limits, size bounds, or room-seat hijack guards. | Medium | Fixed | Installed patched `dompurify` (`>=3.5.0`), `@types/dompurify`, and `express@^4.22.1`, added rate limits and max-entry caps on server stores, validated Google Sheet IDs, and locked `hostId`/`guestId` on active multiplayer rooms. |

### Safeguards Verified
| Area | File | How It's Protected |
|---|---|---|
| API Keys & Secrets | `server.ts`, `.env.example` | Gemini API keys and administrator passphrases are read exclusively from server `process.env` variables and never bundled into client code. |
| Admin Session Cookies | `server.ts` | Uses HMAC-SHA256 signed tokens with constant-time signature comparison, 2-hour expiry, `HttpOnly` + `SameSite=Strict` cookies, and login rate limiting (5 attempts / 15 min). |
| CORS & Security Headers | `server.ts` | Restricts credentialed cross-origin requests to an explicit domain allowlist (`elimika.online`, `elimika.co.tz`, `*.run.app`, `*.ai.studio`, `localhost`) and sets `X-Content-Type-Options`, `X-Frame-Options`, and `Referrer-Policy`. |
| Share Cover Image Proxy | `server.ts` | Strictly validates Google Drive IDs against `/^[a-zA-Z0-9_-]{15,80}$/` with short request timeouts and bounded cache eviction. |
| AI Output Sanitization | `src/utils/mathRenderer.ts`, `src/App.tsx` | Sanitizes AI tutor responses, lesson plan previews, and SVG diagrams through `DOMPurify` plus a defense-in-depth tag/attribute stripping pass. |

## PoC Verification

### 1. Path Traversal on `/assets/aistudio/:filename`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Arbitrary File Read via Encoded Directory Traversal |
| Impact | High |
| Affected File | `server.ts:3436` |
| Test Scenario | `GET /assets/aistudio/..%2F..%2F..%2Fpackage.json` |

#### How It Was Fixed
Added strict validation rejecting empty/oversized filenames, any value where `path.basename(rawFilename) !== rawFilename`, any `..` sequence, or non-allowlisted characters, then resolved against `public/assets/aistudio` and verified `localAssetPath.startsWith(allowedRoot + path.sep)`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Express decodes `..%2F..%2F..%2Fpackage.json` into `req.params.filename = "../../../package.json"` at `/assets/aistudio/:filename`. | Input enters route handler |
| 2 | Guard checks `path.basename(rawFilename) !== rawFilename` (`"package.json" !== "../../../package.json"`) and `rawFilename.includes('..')`. | Validation fails immediately |
| 3 | Route returns `HTTP 400 Invalid filename` without touching the filesystem. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Encoded or raw directory traversal sequences are rejected before any filesystem path resolution occurs.

---

### 2. Internal Network Fetch via `/api/download-pdf`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Server-Side Request to Internal/Metadata Addresses |
| Impact | High |
| Affected File | `server.ts:236` (`validateSafeExternalHttpsUrl`) and `server.ts:3554` (`/api/download-pdf`) |
| Test Scenario | `GET /api/download-pdf?url=http://169.254.169.254/latest/meta-data/` and `GET /api/download-pdf?url=https://127.0.0.1/secret.pdf` |

#### How It Was Fixed
Restricted direct external downloads to `https:` URLs only and validated every target hostname and all DNS-resolved IP addresses against loopback, link-local, cloud metadata, and private IPv4/IPv6 ranges before issuing a non-redirecting fetch with a 20-second timeout and 25 MB size cap.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | `http://169.254.169.254/latest/meta-data/` arrives at `/api/download-pdf`. | Fails `^https:\/\/` check and returns `HTTP 404` without fetching |
| 2 | `https://127.0.0.1/secret.pdf` enters `validateSafeExternalHttpsUrl()`. | `net.isIP("127.0.0.1")` triggers `isPrivateOrReservedIpv4("127.0.0.1")` -> returns `null` |
| 3 | Route immediately responds `HTTP 400 Only public HTTPS PDF URLs are permitted.` without opening an outbound connection. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Neither HTTP schemes nor private/loopback/metadata hosts (by IP literal or DNS resolution) can be fetched by the server.

---

### 3. Self-Assigned Teacher Role Escalation in Firestore

#### Summary
| Field | Value |
|---|---|
| Issue Type | Missing Role Authorization on Account Creation |
| Impact | High |
| Affected File | `firestore.rules:188-193` |
| Test Scenario | Authenticated non-admin user attempts `setDoc(doc(db, 'users', uid), { uid, displayName: 'Attacker', role: 'teacher', updatedAt: '...' })` |

#### How It Was Fixed
Updated `match /users/{userId}` `allow create` so non-admins can only create profiles with `request.resource.data.role == 'student'`, reserving `'teacher'` and `'admin'` role assignment strictly for verified admins.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Non-admin authenticated user sends a `create` request to `/users/{uid}` with `role: "teacher"`. | Request enters `match /users/{userId}` |
| 2 | `isAdmin()` evaluates to `false`; second branch checks `isOwner(userId) && request.resource.data.role == 'student'`, which evaluates to `false`. | Rule rejects write |
| 3 | Firestore denies the operation with `PERMISSION_DENIED`. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Regular users can no longer self-assign teacher privileges or gain write access to public educational documents.

---

### 4. Teacher Contact PII Exposure & Overwrite on `simulationSuggestions`

#### Summary
| Field | Value |
|---|---|
| Issue Type | Public PII Exposure & Missing Field Immutability Check |
| Impact | High |
| Affected File | `firestore.rules:209-231` and `src/firebase.ts:535-583` |
| Test Scenario | Unauthenticated caller reads `/simulationSuggestions` to harvest teacher phone numbers, or sends an `update` changing `contactInfo` alongside `upvotes + 1`. |

#### How It Was Fixed
Removed `contactInfo` from the public `simulationSuggestions` schema and client writes, stored optional contact details in an admin-only `simulationSuggestionContacts` collection, and locked public updates on `simulationSuggestions` with `affectedKeys().hasOnly(['upvotes'])`.

#### Step-by-Step Trace
| Step | What Happens in the Code | Outcome |
|---|---|---|
| 1 | Unauthenticated user queries `/simulationSuggestions`. | Documents contain no `contactInfo` field; `/simulationSuggestionContacts` denies all non-admin reads (`allow get, list: if isAdmin()`) |
| 2 | Unauthenticated user sends an update to `/simulationSuggestions/{id}` modifying `topicTitle` or injecting `contactInfo`. | `isValidSimulationSuggestion()` rejects `contactInfo` via `hasOnly(...)`, and `affectedKeys().hasOnly(['upvotes'])` rejects any field other than `upvotes` |
| 3 | Firestore denies both unauthorized reads of PII and unauthorized field modifications. | **Handled Safely** |

#### Conclusion
**Fix Verified** - Teacher contact details are isolated to admin-only reads, and public suggestion updates can only increment `upvotes` by 1.
