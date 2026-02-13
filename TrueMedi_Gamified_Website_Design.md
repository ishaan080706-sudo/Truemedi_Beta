# TrueMedi

## Gamified Website Design Blueprint

------------------------------------------------------------------------

# Overview

TrueMedi integrates ethical gamification principles to improve
engagement, data accuracy, hospital participation, and emergency
awareness---without trivializing healthcare emergencies.

Gamification applies to: - Hospitals - Admins - Citizens - Ambulance
operators (future)

Gamification does NOT apply to: - Patient conditions - Life-threatening
emergency scoring

------------------------------------------------------------------------

# 1. Design Philosophy

## Visual Theme

-   Dark futuristic healthcare UI
-   Neon blue and red accents
-   Real-time dashboard aesthetics
-   Subtle animated data streams
-   Command-center experience

## UX Tone

-   Strategic
-   Professional
-   Mission-critical
-   Not cartoonish

------------------------------------------------------------------------

# 2. Hospital Gamification System

## TrueMedi Reliability Score (0--100)

Calculated based on: - Update frequency - Accuracy consistency -
Response time - Data validation compliance

### Badge Levels

  Score     Badge
  --------- ----------
  0--50     Bronze
  50--70    Silver
  70--90    Gold
  90--100   Platinum

Displayed next to hospital name.

------------------------------------------------------------------------

## Update Streak System

-   7-Day Update Streak
-   30-Day Accuracy Streak
-   Streak resets on missed updates

Encourages consistent data reporting.

------------------------------------------------------------------------

# 3. Admin Dashboard Gamification

## Admin Performance Metrics

-   Weekly update completion %
-   Accuracy meter
-   Alert responsiveness score
-   City ranking position

### Leaderboard Example

-   Your Rank: #4 in Chennai
-   Weekly Consistency: 92%
-   Alert Response: 100%

Promotes competitive accountability.

------------------------------------------------------------------------

# 4. Citizen Engagement Layer

## Health Awareness Missions

-   First-aid quiz
-   CPR learning module
-   Emergency guide reading

Rewards: - Digital badges - "Emergency Ready" certificate - Community
helper rank

------------------------------------------------------------------------

## Community Contribution Score

Users earn points for: - Reporting incorrect data - Suggesting
hospitals - Reporting map issues

Rewards: - Contribution points - Verified Contributor badge

Improves data reliability.

------------------------------------------------------------------------

# 5. Ambulance / EMS Gamification (Future)

Internal recognition metrics: - Fastest response time (internal only) -
Optimized routing efficiency - Weekly performance summary

For internal morale and performance tracking.

------------------------------------------------------------------------

# 6. Gamified Map Interface

-   Pulsing markers for high availability
-   Red glow for overload
-   Highlight "Best Option" hospital
-   Subtle route animation

Enhances urgency awareness without trivializing emergencies.

------------------------------------------------------------------------

# 7. System Impact Dashboard

Public metrics: - "123 Critical Patients Successfully Routed This
Week" - "Average Routing Time Reduced by 32%" - "City Overload Reduced
by 18%"

Focus on system-level impact.

------------------------------------------------------------------------

# 8. Achievement System

## Hospitals

-   1000 Emergency Acceptances
-   Zero Reporting Errors
-   Top Trauma Care Unit

## Users

-   Verified Contributor
-   Community Guardian
-   Emergency Aware

Displayed as subtle UI badges.

------------------------------------------------------------------------

# 9. Leaderboards

## Hospital Leaderboard

Rank by: - Reliability score - Update frequency - Accuracy

## Community Contributor Leaderboard

Rank by: - Valid reports - Helpful contributions

No emergency outcome ranking allowed.

------------------------------------------------------------------------

# 10. XP & Leveling System (Optional)

Hospitals earn XP for: - Timely updates - Accurate data - Emergency
responsiveness

### Level System

-   Level 1: Registered
-   Level 2: Reliable
-   Level 3: Trusted
-   Level 4: Critical Partner
-   Level 5: Platinum Network Node

------------------------------------------------------------------------

# Technical Implementation

## New Tables

### hospital_metrics

-   hospital_id
-   reliability_score
-   update_streak
-   accuracy_score
-   level

### contributor_metrics

-   user_id
-   contribution_points
-   verified_reports
-   badge_level

### leaderboard_cache

-   city_id
-   rank
-   score
-   updated_at

------------------------------------------------------------------------

# Ethical Boundaries

Never: - Reward "most emergencies handled" publicly - Display
patient-level data - Gamify life-threatening outcomes

Maintain dignity and integrity at all times.

------------------------------------------------------------------------

End of Gamified Website Design Document
