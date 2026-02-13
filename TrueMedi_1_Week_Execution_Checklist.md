# TrueMedi

## 1-Week MVP Execution Checklist

------------------------------------------------------------------------

# Day 1 --- Project Setup & Database

## Setup

-   Create GitHub repository
-   Setup backend (Node.js + Express)
-   Setup frontend (Next.js)
-   Configure environment variables
-   Implement base folder structure

## Database

-   Create `hospitals` table
-   Add fields:
    -   id
    -   name
    -   latitude
    -   longitude
    -   icu
    -   general
    -   ventilator
    -   updated_at
-   Insert 5--10 dummy hospital entries
-   Test database connection

### Output

Backend runs locally with database connected.

------------------------------------------------------------------------

# Day 2 --- Core Backend APIs

## Implement APIs

-   GET `/hospitals`
-   GET `/hospitals/:id`
-   POST `/update-bed/:id`

## Add

-   Input validation
-   Error handling middleware
-   Basic logging

## Testing

-   Test all endpoints in Postman
-   Confirm updates reflect in database
-   Test invalid hospital ID handling

### Output

Backend fully functional and testable.

------------------------------------------------------------------------

# Day 3 --- Frontend Hospital Listing

## Setup

-   Connect frontend to backend API
-   Create HospitalCard component
-   Fetch hospital list dynamically

## UI Features

-   Display ICU, General, Ventilator beds
-   Add color indicators:
    -   Green (available)
    -   Red (0)
-   Add loading state
-   Add error state

### Output

User can see real-time hospital data.

------------------------------------------------------------------------

# Day 4 --- Google Maps + ETA Integration

## Setup

-   Enable Google Maps API
-   Enable Distance Matrix API
-   Add API key to backend environment

## Backend

-   Implement `/eta` endpoint
-   Fetch ETA for each hospital

## Frontend

-   Add Map component
-   Show hospital markers
-   Display route preview
-   Show ETA beside hospital

### Output

Interactive map with real ETA integration.

------------------------------------------------------------------------

# Day 5 --- Smart Ranking System

## Implement Ranking Logic

-   Fetch hospitals
-   Fetch ETA for each
-   Create scoring function:
    -   Lower ETA = better
    -   More beds = better
-   Sort hospitals by score

## UI Enhancements

-   Add ranking badge (#1, #2, #3)
-   Display ETA value
-   Refresh ranking every 15 seconds

### Output

Hospitals ranked intelligently by traffic and availability.

------------------------------------------------------------------------

# Day 6 --- Admin System

## Backend

-   Implement JWT authentication
-   Protect `/update-bed` endpoint
-   Create admin user

## Frontend

-   Admin login page
-   Admin dashboard
-   Bed update form

## Testing

-   Unauthorized updates blocked
-   Authorized updates succeed
-   Updates reflect instantly on frontend

### Output

Secure admin bed update system operational.

------------------------------------------------------------------------

# Day 7 --- Testing, Deployment & Demo Preparation

## Edge Case Testing

-   No beds available scenario
-   Invalid API key
-   Server downtime handling
-   Slow network simulation
-   Invalid hospital ID handling
-   Simultaneous update testing

## Deployment

-   Deploy backend (Render / Railway)
-   Deploy frontend (Vercel)
-   Configure production API URLs
-   Test live system

## Demo Preparation

-   Prepare demo script
-   Prepare architecture explanation
-   Prepare ranking logic explanation
-   Prepare scalability answers

### Output

Live deployed MVP ready for demonstration.

------------------------------------------------------------------------

# End-of-Week Outcome

-   Functional backend
-   Connected database
-   Interactive map with ETA
-   Intelligent ranking system
-   Secure admin dashboard
-   Fully deployed live application

------------------------------------------------------------------------

# Execution Rules

-   Do not move to next day until current day is stable.
-   Prioritize logic over UI polish.
-   Avoid adding advanced features before core stability.
-   Always test edge cases before deployment.

------------------------------------------------------------------------

End of 1-Week Execution Checklist
