# TrueMedi

## Technical Architecture Document

------------------------------------------------------------------------

# 1. High-Level Architecture Overview

    [User / Ambulance / Admin]
                │
                ▼
         Frontend (Next.js / React)
                │
                ▼
          API Gateway Layer
                │
                ▼
         Backend (Node.js + Express)
                │
     ┌──────────┼───────────┐
     ▼          ▼           ▼
    Database   Traffic API  Notification Service
    (Postgres) (Google API) (Email/SMS/WebPush)
                │
                ▼
          Analytics Engine
                │
                ▼
          Monitoring & Logs

------------------------------------------------------------------------

# 2. Architecture Layers

## A. Presentation Layer (Frontend)

### Technology

-   Next.js / React
-   Tailwind CSS
-   Google Maps JavaScript SDK

### Responsibilities

-   Display hospital list
-   Display interactive map
-   Rank hospitals by ETA
-   Admin dashboard
-   Emergency user actions
-   API communication

------------------------------------------------------------------------

## B. API Gateway Layer

### Responsibilities

-   Route incoming requests
-   Apply rate limiting
-   Validate requests
-   Attach authentication tokens
-   Log API calls

------------------------------------------------------------------------

## C. Application Layer (Backend)

### Technology

-   Node.js
-   Express.js
-   JWT Authentication
-   Axios (external API calls)

### Responsibilities

-   Business logic
-   Ranking algorithm
-   Bed update validation
-   ETA integration
-   Admin authentication
-   Error handling
-   Data sanitization

------------------------------------------------------------------------

## D. Database Layer

### Recommended: PostgreSQL

### Core Tables

#### hospitals

-   id
-   name
-   latitude
-   longitude
-   icu
-   general
-   ventilator
-   updated_at

#### users

-   id
-   name
-   email
-   password_hash
-   role

#### bed_history

-   id
-   hospital_id
-   icu
-   general
-   ventilator
-   timestamp

#### ambulances (optional)

-   id
-   location_lat
-   location_lng
-   status

------------------------------------------------------------------------

## E. Traffic Intelligence Layer

### External Service

-   Google Distance Matrix API

### Flow

1.  Receive user origin
2.  Fetch hospitals
3.  Call Distance Matrix API
4.  Calculate ETA
5.  Normalize ETA
6.  Feed data into ranking engine

------------------------------------------------------------------------

## F. Ranking & Scoring Engine

### Inputs

-   ETA
-   Bed availability
-   Emergency type
-   Hospital specialization

### Example Formula

Score = (0.5 × ETA_Normalized) + (0.3 × Bed_Availability_Score) + (0.2 ×
Emergency_Match_Score)

Lower score = higher priority.

------------------------------------------------------------------------

## G. Real-Time Layer

### MVP Option

-   Poll backend every 10--15 seconds

### Advanced Option

-   WebSockets for live updates
-   Push bed availability changes instantly

------------------------------------------------------------------------

## H. Analytics Engine

### Responsibilities

-   Occupancy percentage calculation
-   Overload detection
-   Heatmap generation
-   Demand trend analysis

------------------------------------------------------------------------

## I. Notification Service

### Channels

-   Email
-   SMS
-   Push notifications

### Triggers

-   Hospital overload
-   Emergency alerts
-   Critical bed shortages

------------------------------------------------------------------------

## J. Security Architecture

### Authentication

-   JWT-based authentication
-   Role-based access control

### Data Security

-   HTTPS enforced
-   Input validation
-   Rate limiting
-   Secure environment variables

------------------------------------------------------------------------

# 3. Deployment Architecture

## Cloud Setup

-   Frontend → Vercel
-   Backend → Render / Railway
-   Database → Supabase / Neon / Firebase
-   Google Maps API → Google Cloud

------------------------------------------------------------------------

# Production Flow

User Request → CDN → Backend → Database + Google API → Ranking Engine →
JSON Response

------------------------------------------------------------------------

# 4. Scalability Strategy

## Horizontal Scaling

-   Multiple backend instances
-   Load balancer
-   Stateless API design

## Database Scaling

-   Indexing
-   Read replicas
-   Caching layer (Redis optional)

## API Optimization

-   Cache ETA results
-   Reduce repeated API calls

------------------------------------------------------------------------

# 5. Fault Tolerance

-   API retry logic
-   Circuit breaker for external APIs
-   Fallback to distance-based ranking
-   Database failover

------------------------------------------------------------------------

# 6. Observability & Monitoring

-   Request logs
-   Error logs
-   Performance metrics
-   Uptime monitoring
-   API usage tracking

------------------------------------------------------------------------

# 7. Future Enterprise Upgrade

-   Microservices architecture
-   Event streaming (Kafka)
-   Kubernetes deployment
-   ML-based demand forecasting
-   Distributed national database

------------------------------------------------------------------------

End of Technical Architecture Document
