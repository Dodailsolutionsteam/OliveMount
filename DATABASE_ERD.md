# DATABASE ERD — OLIVEMOUNT GLOBAL SCHOOL

```mermaid
erDiagram
    campuses ||--o{ classes : has
    campuses ||--o{ leads : receives
    campuses ||--o{ students : enrolls
    campuses ||--o{ staff : employs

    profiles ||--o{ user_roles : assigned
    roles ||--o{ user_roles : grants
    roles ||--o{ role_permissions : has
    permissions ||--o{ role_permissions : defines
    profiles ||--o{ user_campus_access : scoped_to
    campuses ||--o{ user_campus_access : allows

    lead_sources ||--o{ leads : attributes
    campaigns ||--o{ leads : tracks
    pipeline_stages ||--o{ leads : categorizes
    profiles ||--o{ leads : owns
    leads ||--o{ lead_activities : logs
    leads ||--o{ lead_notes : has
    leads ||--o{ followups : schedules
    leads ||--o{ appointments : books
    leads ||--o| admission_applications : converts_to
    admission_applications ||--o{ admission_documents : requires

    parents ||--o{ parent_students : links
    students ||--o{ parent_students : linked_to
    classes ||--o{ sections : contains
    sections ||--o{ students : places
    sections ||--o{ attendance : tracks
    sections ||--o{ homework : assigns
    examinations ||--o{ marks : records
    students ||--o{ marks : earns

    fee_structures ||--o{ student_fee_assignments : applies
    students ||--o{ invoices : billed
    invoices ||--o{ payments : settles
    payments ||--o| receipts : issues
    payments ||--o{ refunds : reverses

    pages ||--o{ page_sections : composes
    pages ||--o| seo_metadata : optimizes
    migration_jobs ||--o{ migration_logs : records
```
