# User Flow

## Main User Flow

1. User visits landing page
2. User clicks “Create My CV”
3. User selects language
4. User selects CV goal:
   - First CV
   - Improve my CV
   - Job-specific CV
5. User fills personal information
6. User adds education
7. User adds work experience, if any
8. User adds skills
9. User adds languages
10. User adds certificates/courses, if any
11. User enters target job title
12. User selects CV template
13. AI generates CV text
14. User reviews and edits generated text
15. User previews CV
16. User chooses payment option
17. User submits payment proof
18. Admin approves payment
19. User downloads PDF

---

## Guest Mode Flow

For MVP, guest mode is recommended.

1. User enters phone number or email near the end
2. CV is saved with a unique link
3. User can return using the link
4. No full login required at first

This reduces friction.

---

## Payment Flow

1. User sees final preview with watermark
2. User clicks “Download PDF”
3. App shows payment methods
4. User pays manually
5. User uploads screenshot or enters transaction ID
6. Payment status becomes “pending”
7. Admin reviews payment
8. If approved, watermark is removed
9. User receives download access

---

## Admin Flow

1. Admin opens pending payments
2. Admin checks user payment proof
3. Admin approves or rejects
4. If approved, CV becomes downloadable
5. If rejected, user sees message to correct payment info

---

## Failed / Edge Cases

### User Has No Experience
Show optional sections:
- Projects
- Training
- Volunteering
- Courses
- Skills

### User Has Weak English
Generate simple professional English, not complex language.

### User Enters Missing Data
AI should ask for missing information instead of inventing it.

### User Wants Fake Experience
System should refuse to invent false information and offer honest wording.
