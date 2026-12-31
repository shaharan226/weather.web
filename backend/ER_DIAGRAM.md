# Database ER Diagram

```mermaid
erDiagram
    User ||--o{ SavedCity : "has many"

    User {
        int id PK
        string email UK
        string passwordHash
        datetime createdAt
    }

    SavedCity {
        int id PK
        string name
        string country
        float latitude
        float longitude
        datetime createdAt
        int userId FK
    }
```

## Relationship

- One `User` can have many `SavedCity` rows (one-to-many).
- `SavedCity.userId` references `User.id` with `ON DELETE CASCADE`.
- Unique constraint on (`userId`, `latitude`, `longitude`) prevents saving the same city twice for one user.
- SQL migration: `prisma/migrations/*/migration.sql`.