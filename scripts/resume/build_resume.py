"""ATS-friendly resume: one column, standard headings, real selectable text, no tables or images."""
from reportlab.lib.pagesizes import LETTER
from reportlab.lib.units import inch
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, KeepTogether
from reportlab.platypus.flowables import HRFlowable
import sys

OUT = sys.argv[1] if len(sys.argv) > 1 else "Christopher-Castelo-Resume.pdf"
INK = HexColor("#111111")
SUB = HexColor("#444444")

base = dict(fontName="Helvetica", textColor=INK, fontSize=9.4, leading=11.6)
S = {
    "name": ParagraphStyle("name", **{**base, "fontName": "Helvetica-Bold", "fontSize": 20, "leading": 24, "alignment": TA_CENTER}),
    "title": ParagraphStyle("title", **{**base, "fontSize": 11, "leading": 14, "alignment": TA_CENTER, "textColor": SUB}),
    "contact": ParagraphStyle("contact", **{**base, "fontSize": 9.5, "leading": 12, "alignment": TA_CENTER}),
    "h": ParagraphStyle("h", **{**base, "fontName": "Helvetica-Bold", "fontSize": 11, "leading": 14, "spaceBefore": 4}),
    "role": ParagraphStyle("role", **{**base, "fontName": "Helvetica-Bold", "spaceBefore": 3.5}),
    "meta": ParagraphStyle("meta", **{**base, "textColor": SUB, "fontSize": 9, "leading": 11}),
    "body": ParagraphStyle("body", **base),
    "bullet": ParagraphStyle("bullet", **{**base, "leftIndent": 11, "bulletIndent": 2, "spaceBefore": 0.5}),
}

def heading(text):
    return [Paragraph(text.upper(), S["h"]), HRFlowable(width="100%", thickness=0.6, color=INK, spaceBefore=1, spaceAfter=3)]

def bullets(items):
    return [Paragraph(t, S["bullet"], bulletText="•") for t in items]

def entry(title, meta, items):
    return KeepTogether([Paragraph(title, S["role"]), Paragraph(meta, S["meta"]), *bullets(items)])

story = [
    Paragraph("Christopher Castelo", S["name"]),
    Paragraph("Full-Stack Developer | React, TypeScript, Node.js", S["title"]),
    Spacer(1, 3),
    Paragraph(
        "La Union, Philippines | castelochristopher00@gmail.com | github.com/snackOverflow0 | "
        "christopher-portfolio-nine.vercel.app",
        S["contact"],
    ),
    Spacer(1, 4),
]

story += heading("Summary")
story.append(Paragraph(
    "Full-stack developer and BS Information Technology student who ships production web applications for two US "
    "travel agencies, including one agency's daily-use management system. Builds REST APIs with NestJS, Node.js, PostgreSQL "
    "and Prisma, frontends with React, Next.js, TypeScript and Tailwind CSS, and AI assistants with the Claude API.",
    S["body"],
))

story += heading("Technical Skills")
for label, value in [
    ("Languages", "TypeScript, JavaScript, Python, PHP, SQL, HTML5, CSS3"),
    ("Frontend", "React, Next.js, Vite, Tailwind CSS, responsive design"),
    ("Backend", "Node.js, NestJS, Express, Laravel, REST APIs, JWT and refresh-token authentication"),
    ("Databases", "PostgreSQL, MySQL/MariaDB, Supabase (row-level security, auth, storage), Prisma ORM, Redis"),
    ("AI Integration", "Claude API (Anthropic), Gemini API, streaming responses, grounded prompts with fallbacks"),
    ("Tools and Platforms", "Git, Docker, Vercel, Render, Apache, Brevo, cron, Playwright, Google Search Console (SEO)"),
]:
    story.append(Paragraph(f"<b>{label}:</b> {value}", S["bullet"], bulletText="•"))

story += heading("Experience")
story.append(entry(
    "Full-Stack Developer",
    "Luxury Travel Institute (US travel agency) | Management system and public website | Freelance, Remote",
    [
        "Build and maintain the agency's back-office web application covering CRM, client profiles, itineraries, "
        "bookings, commissions, advisor payouts and financial statements.",
        "Automated cruise line statement processing: uploaded statements create contacts and bookings, match "
        "itineraries and schedule client emails based on trip length.",
        "Integrated Brevo email with a cron scheduler; ship releases tested by automated checks on a test copy.",
        "Redesigned the public website (lti-website.onrender.com) with voyage search, inquiries that arrive in the "
        "CRM, and reviews only verified clients can write through signed one-time links.",
        "Built an AI chat assistant with the Claude API, grounded in the site's content, with built-in fallback answers.",
    ],
))
story.append(entry(
    "Web Developer",
    "Planning Our Cruise (US travel agency) | planningourcruise.com | Freelance, Remote",
    [
        "Built a responsive cruise planning website with itinerary videos and a cruise finder, and connected the "
        "inquiry form to the agency's CRM so advisors receive leads as contacts.",
    ],
))
story.append(entry(
    "Frontend Developer",
    "Luxury Travel Institute | LTI Review Platform (lti-review-platform.onrender.com) | Freelance, Remote",
    [
        "Rebuilt a verified-review platform in React, TypeScript and Supabase with invite-based client verification, "
        "advisor ratings, an admin moderation console and row-level security.",
    ],
))

story += heading("Projects")
story.append(entry(
    "Padaan: The Road There",
    "TypeScript, React, Leaflet, Tailwind CSS, Vercel | padaan.vercel.app",
    [
        "Mobile-first commute guide for Region I with each jeepney, tricycle, bus and boat leg, fares and travel "
        "time on real road maps, plus a day-by-day trip planner with PDF export.",
    ],
))
story.append(entry(
    "Clip Studio",
    "Next.js, TypeScript, Supabase, PostgreSQL, Docker | clip-studio-nu.vercel.app",
    [
        "Team short-video app with MediaPipe AR effects, moderation audit trail and creator analytics.",
    ],
))
story.append(entry(
    "Backend APIs and StreamFlix",
    "NestJS, Express, Prisma, PostgreSQL, Redis, Docker | github.com/snackOverflow0",
    [
        "Built 18 REST API projects, including multi-tenant logistics and clinical workflow backends with "
        "role-based access control, JWT refresh tokens, Redis caching and rate limiting.",
        "StreamFlix: streaming platform with subscriptions and a role-protected admin console.",
    ],
))

story += heading("Education")
story.append(KeepTogether([
    Paragraph("Bachelor of Science in Information Technology", S["role"]),
    Paragraph("Don Mariano Marcos Memorial State University, Mid La Union Campus | 2022 - 2027 (expected)", S["meta"]),
]))

story += heading("Activities")
story.append(Paragraph(
    "<b>Participant, Team GEIST</b> - Philippine Startup Challenge XI, DICT Region 1 regional pitch of Padaan (Oct 2026)",
    S["body"],
))
story.append(Paragraph(
    "<b>Participant</b> - 6th City of San Fernando ICT Summit: Accelerating Digital Transformation (Apr 2024)",
    S["body"],
))
story.append(Paragraph(
    "<b>Participant</b> - Web Design Contest, Lorma College (2021 and 2022, senior high school)",
    S["body"],
))

doc = SimpleDocTemplate(
    OUT, pagesize=LETTER,
    leftMargin=0.55 * inch, rightMargin=0.55 * inch, topMargin=0.4 * inch, bottomMargin=0.4 * inch,
    title="Christopher Castelo - Resume", author="Christopher Castelo",
    subject="Full-Stack Developer resume",
    keywords="Full-Stack Developer, React, TypeScript, Node.js, NestJS, Next.js, PostgreSQL, Supabase",
)
doc.build(story)
print("wrote", OUT)
