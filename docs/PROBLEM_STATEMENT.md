# Problem Statement & Research

## Title
**NammaFix — A Transparent Civic Issue Reporting & Resolution Platform for Bengaluru**

## The problem (real, Bangalore-specific)

Bengaluru generates thousands of civic complaints every week — potholes on 80 Feet Road, garbage blackspots in Whitefield, leaking Cauvery lines in Jayanagar, dark service roads under the Hebbal flyover, frothing at Bellandur lake. Today these complaints are scattered across:

- Twitter/X posts tagging @BBMP_MAYOR or @BWSSB (unstructured, easily lost)
- WhatsApp resident-group messages (never reach officials)
- Phone calls to ward offices (no tracking, no accountability)
- Multiple disconnected portals (BBMP Sahaya, BWSSB complaints, police apps)

**Pain points:**

1. **Citizens** don't know which department owns their problem, can't track what happened after reporting, and have no way to show that a problem affects many people.
2. **Officials** receive unstructured, duplicate complaints with no photos/location, no prioritisation signal, and no single work queue.
3. **Administrators** have no live, ward-wise picture of where problems cluster and how fast they are resolved.

The result: repeat complaints, low trust, and slow resolution — a genuine governance gap highlighted repeatedly in Smart India Hackathon problem statements around Bengaluru civic bodies.

## The solution

One platform, three roles, one accountable loop:

```
Citizen reports (photo + ward + GPS + category)
        ↓ auto-routed by category → department
Official acknowledges → posts progress → resolves
        ↓ every step logged publicly
Citizen verifies · neighbours upvote · admin analyses
```

- **Category → department mapping** removes the "who do I complain to?" problem (Roads → BBMP Roads, Water → BWSSB, Waste → BBMP SWM, …).
- **Public status timeline** creates accountability without phone calls.
- **Upvotes** give officials a community-driven priority signal.
- **Admin analytics** (hotspot wards, category load, resolution rate) support data-driven crew allocation.

## Market research / existing solutions

| Solution | Gap NammaFix fills |
|---|---|
| BBMP Sahaya / helpline 1533 | Limited public tracking; no community prioritisation; no unified multi-department view |
| Twitter tagging of commissioners | Unstructured, no lifecycle, duplicates, no analytics |
| IChangeMyCity (Janaagraha) | Civic reporting exists but our scope adds role-based department queues + admin assignment + live analytics in one deployable MERN app |
| Swachhata app (MoHUA) | Sanitation-only; NammaFix covers roads, water, lights, lakes, traffic, safety |

## Target users

1. **Citizens** — residents, RWAs, commuters (primary reporters)
2. **Department officials** — BBMP ward engineers, SWM supervisors, BWSSB section engineers
3. **City admin** — zonal commissioner / control room monitoring the whole city

## Scope for CIA3 (MVP)

- Secure JWT auth; roles: citizen, official, admin
- Issue CRUD with photo, GPS, ward, landmark, category
- Status lifecycle with public timeline; upvoting
- Department work queue; admin assignment & user management
- Analytics dashboard; seeded Bengaluru demo data
- Glassmorphism UI with animations; deployed publicly

## Future scope

SMS/WhatsApp notifications, Kannada localisation, ML-based duplicate detection & image classification, SLA escalation timers, public ward scorecards, integration with BBMP/BWSSB APIs.