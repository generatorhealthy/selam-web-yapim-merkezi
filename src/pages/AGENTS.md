- BlogDetail shows "Önerilen uzman" only for specialist-authored posts (not editor names) — editor posts must not promote a specialist.
- BookAppointment: only the UI is custom; submit, phone proof (phoneRequest send/verify/book) and admin-review flow stay unchanged — notifications are server-side.
- SpecialistRegistration: only the UI is custom (specialist-registration.css); signup, resume, AI content, saveSpecialistProfileOnce and notifications stay unchanged — registration rules live in that logic.
- Divan dashboard (AdminDashboard.tsx): only the layout is custom (admin-dashboard.css); adminCards role flags and the visibleCards filter decide module visibility, and live summary panels load only for admin — redesigns must not change who sees what.
- OrderManagement: only the layout is custom (order-management.css); queries, mutations, notes, invoice, SMS/mail/call and staff visibility stay unchanged — redesigns must not alter order handling.
- SpecialistManagement, ClientReferrals, ClientCalendar and MetaLeads share panel-pages.css and PanelKpi; preserve existing query, notification and role gates when changing their presentation — visual updates must not change business behavior.

- LoginPage: login-page.css owns presentation; preserve email/SMS/reset handlers and session routing, with InputOTP for six-digit entry — redesigns must not change authentication behavior.
- CustomerManagement, LegalProceedings, UzmanApplications and the web specialist panel use scoped panel-refresh.css; keep existing storage, notification and role gates unchanged so visual refreshes cannot alter billing or access.
- Mobile app (src/pages/mobile, MobileLayout): restyle via --m-* tokens in index.css and mobile-theme.css (Outfit, blue gradient --m-grad instead of black); keep queries, auth, booking and panel actions unchanged — visual refreshes must not alter app behavior.
