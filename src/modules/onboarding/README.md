# modules/onboarding/

Application forms for new students and faculty.

Flow: Landing page ? /apply?role=student|faculty ? UserOnboarding|FacultyOnboarding ? DB

Files:
- components/UserOnboarding.tsx    ? 3-step student application
- components/FacultyOnboarding.tsx ? 2-step faculty application
- actions.ts                       ? submitApplicationAction

