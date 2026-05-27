# TalentPilot Mini ATS MVP

A production-oriented React + Vite + Supabase applicant tracking system MVP with tenant isolation, admin/customer roles, jobs, candidates, resume upload, AI assessment fallback, and a drag-and-drop hiring pipeline.

## Stack

- React + Vite
- TailwindCSS
- React Router
- Zustand auth store
- TanStack Query
- Supabase Auth, Postgres, RLS, and Storage
- dnd-kit Kanban board
- Vercel-ready static deployment


## App Workflows

- Admins can view all customers, jobs, and candidates.
- Admins can create customer organizations and switch between customer workspaces.
- Customers only see jobs, candidates, applications, and resumes attached to their customer membership.
- Customers can create/edit/delete jobs and candidates.
- Candidates can be associated with jobs to create applications.
- Applications appear on the Kanban board and can be dragged across Applied, Screening, Interview, Offer, Hired, and Rejected.
- AI assessment writes score and summary to `applications.ai_score` and `applications.ai_summary`.


## Vercel Deployment

1. Push this repo to GitHub.
2. Import the project into Vercel.
3. Set framework preset to `Vite`.
4. Add environment variables:




