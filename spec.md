# Specification

## Summary
**Goal:** Build StreakGuard, a single-user habit streak tracker with relapse reduction features, dark amber-themed UI, and a Motoko backend for persistent streak data.

**Planned changes:**
- Backend Motoko actor storing: current streak (days), streak start date, best-ever streak, total relapse count, and weekly check-in history (persisted across upgrades)
- Backend methods: `getStatus`, `checkIn` (marks today clean, no duplicate effect), and `logRelapse` (resets streak, increments relapse count, records date)
- Dashboard screen with large prominent streak counter, best streak, relapse count, and milestone-based motivational messages (7/30/90 day milestones)
- Hero banner image displayed at the top of the dashboard
- Weekly progress view: 7-day grid showing clean (green), relapsed (red), or pending (neutral) tiles with today highlighted, plus scrollable past-week history
- "Check In Today" button that calls `checkIn`, increments streak visually, and disables itself after use or if a relapse was already logged today
- "Log Relapse" button with a confirmation modal warning of streak reset; on confirm calls `logRelapse`, resets streak to 0, and shows a supportive message
- Dark theme: deep charcoal backgrounds, amber/gold accents for streak numbers and milestones, bold typography, flame/shield/star motifs applied consistently across all screens and modals

**User-visible outcome:** Users can track a daily habit streak, check in each day to keep their streak alive, log relapses with a forgiving confirmation flow, and view weekly history — all within a motivational dark-themed dashboard.
