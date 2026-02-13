# TrueMedi

## Full Production-Ready File Structure

------------------------------------------------------------------------

    truemedi/
    │
    ├── frontend/
    │   ├── public/
    │   │   ├── logo.png
    │   │   ├── icons/
    │   │   └── assets/
    │   │
    │   ├── src/
    │   │   ├── app/
    │   │   │   ├── layout.js
    │   │   │   ├── page.js
    │   │   │   ├── hospitals/
    │   │   │   │   ├── page.js
    │   │   │   │   └── [id]/page.js
    │   │   │   ├── admin/
    │   │   │   │   ├── page.js
    │   │   │   │   └── analytics/page.js
    │   │   │   └── api/
    │   │   │
    │   │   ├── components/
    │   │   │   ├── Navbar.js
    │   │   │   ├── Footer.js
    │   │   │   ├── HospitalCard.js
    │   │   │   ├── MapView.js
    │   │   │   ├── BedStatusBadge.js
    │   │   │   ├── SearchBar.js
    │   │   │   ├── FiltersPanel.js
    │   │   │   └── EmergencyButton.js
    │   │   │
    │   │   ├── hooks/
    │   │   │   ├── useHospitals.js
    │   │   │   ├── useLocation.js
    │   │   │   └── useETA.js
    │   │   │
    │   │   ├── services/
    │   │   │   ├── api.js
    │   │   │   ├── hospitalService.js
    │   │   │   ├── etaService.js
    │   │   │   └── authService.js
    │   │   │
    │   │   ├── utils/
    │   │   │   ├── constants.js
    │   │   │   ├── helpers.js
    │   │   │   ├── scoringAlgorithm.js
    │   │   │   └── validation.js
    │   │   │
    │   │   ├── styles/
    │   │   │   ├── globals.css
    │   │   │   └── theme.js
    │   │   │
    │   │   └── context/
    │   │       ├── AuthContext.js
    │   │       └── HospitalContext.js
    │   │
    │   ├── .env.local
    │   ├── package.json
    │   └── next.config.js
    │
    ├── backend/
    │   ├── src/
    │   │   ├── server.js
    │   │   │
    │   │   ├── config/
    │   │   │   ├── db.js
    │   │   │   ├── firebase.js
    │   │   │   └── environment.js
    │   │   │
    │   │   ├── routes/
    │   │   │   ├── hospital.routes.js
    │   │   │   ├── admin.routes.js
    │   │   │   ├── eta.routes.js
    │   │   │   ├── ambulance.routes.js
    │   │   │   └── auth.routes.js
    │   │   │
    │   │   ├── controllers/
    │   │   │   ├── hospital.controller.js
    │   │   │   ├── admin.controller.js
    │   │   │   ├── eta.controller.js
    │   │   │   ├── ambulance.controller.js
    │   │   │   └── auth.controller.js
    │   │   │
    │   │   ├── services/
    │   │   │   ├── hospital.service.js
    │   │   │   ├── eta.service.js
    │   │   │   ├── scoring.service.js
    │   │   │   ├── analytics.service.js
    │   │   │   └── notification.service.js
    │   │   │
    │   │   ├── models/
    │   │   │   ├── hospital.model.js
    │   │   │   ├── ambulance.model.js
    │   │   │   ├── user.model.js
    │   │   │   ├── bedHistory.model.js
    │   │   │   └── alert.model.js
    │   │   │
    │   │   ├── middleware/
    │   │   │   ├── auth.middleware.js
    │   │   │   ├── error.middleware.js
    │   │   │   ├── rateLimit.middleware.js
    │   │   │   └── validation.middleware.js
    │   │   │
    │   │   ├── utils/
    │   │   │   ├── logger.js
    │   │   │   ├── helpers.js
    │   │   │   └── constants.js
    │   │   │
    │   │   └── sockets/
    │   │       └── bedUpdates.socket.js
    │   │
    │   ├── tests/
    │   │   ├── hospital.test.js
    │   │   ├── eta.test.js
    │   │   └── auth.test.js
    │   │
    │   ├── .env
    │   ├── package.json
    │   └── README.md
    │
    ├── database/
    │   ├── migrations/
    │   │   ├── create_hospitals.sql
    │   │   ├── create_users.sql
    │   │   ├── create_ambulances.sql
    │   │   └── create_bed_history.sql
    │   │
    │   ├── seed/
    │   │   └── seed_data.sql
    │   │
    │   └── schema.sql
    │
    ├── docs/
    │   ├── API_Documentation.md
    │   ├── System_Architecture.md
    │   ├── Deployment_Guide.md
    │   └── Security_Model.md
    │
    ├── docker/
    │   ├── Dockerfile.backend
    │   ├── Dockerfile.frontend
    │   └── docker-compose.yml
    │
    ├── .gitignore
    ├── README.md
    └── package.json (if monorepo)
