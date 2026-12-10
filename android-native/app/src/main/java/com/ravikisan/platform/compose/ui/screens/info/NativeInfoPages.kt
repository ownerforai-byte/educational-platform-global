package com.ravikisan.platform.compose.ui.screens.info

import com.ravikisan.platform.compose.navigation.Routes

/**
 * Verbatim copy of the static product pages, as typed data.
 *
 * Source of truth: `frontend/app/about/page.tsx`, `how-it-works/page.tsx`,
 * `what-it-has/page.tsx`, `school/page.tsx`, `teachers/page.tsx`,
 * `parents/page.tsx`. When one of those pages changes, change the matching
 * value here — the wording must stay identical to the website.
 *
 * `/features` is NOT here: it is a generated tier matrix (see FeaturesScreen).
 */
object NativeInfoPages {

    val about = InfoPage(
        id = "about",
        eyebrow = "Purpose over noise",
        title = "A clearer path from understanding to exam practice.",
        intro = "Ravikisan's Platform brings NEB Class 11 and 12 study resources into one " +
            "syllabus-first learning environment, so students can spend less time searching " +
            "and more time making sense of the subject.",
        blocks = listOf(
            InfoBlock.Card(
                title = "Why this platform exists",
                eyebrow = "Our purpose",
                paragraphs = listOf(
                    "Studying can become fragmented: notes in one place, past questions in " +
                        "another, and explanations that do not match the chapter you are " +
                        "learning. This platform is organised around the curriculum to make " +
                        "those connections easier to follow.",
                    "The aim is practical: help you identify what to study, understand the " +
                        "reasoning, practise it independently, and revisit the parts that " +
                        "still need attention.",
                ),
            ),
            InfoBlock.Card(
                title = "Built by Ravikisan",
                eyebrow = "The person behind it",
                paragraphs = listOf(
                    "This is Ravikisan's learning platform, created for easier access to " +
                        "study material and guided exploration. Create your account and sign " +
                        "in to open your study home.",
                    "There are no invented team profiles or success statistics here. " +
                        "Questions, corrections, and access requests can be sent through the " +
                        "contact route.",
                ),
                cta = listOf(InfoCta("Get in touch", Routes.CONTACT)),
            ),
            InfoBlock.Heading("What you can learn with"),
            InfoBlock.Card(
                title = "Chapter-led notes",
                paragraphs = listOf(
                    "Class 11 and 12 resources organised by subject and topic, with the " +
                        "syllabus as a starting point.",
                ),
            ),
            InfoBlock.Card(
                title = "Practice that reveals gaps",
                paragraphs = listOf(
                    "Past questions and practice tools to help you test methods instead of " +
                        "just recognising answers.",
                ),
            ),
            InfoBlock.Card(
                title = "Visual understanding",
                paragraphs = listOf(
                    "Mindmaps, formulas, diagrams, and interactive labs to connect abstract " +
                        "ideas with concrete examples.",
                ),
            ),
            InfoBlock.Card(
                title = "Veer learning assistance",
                paragraphs = listOf(
                    "Ask focused questions and explore explanations while checking the " +
                        "reasoning against trusted material.",
                ),
            ),
            InfoBlock.Card(
                title = "A structured study workflow",
                paragraphs = listOf(
                    "Move from a concept to an attempt, then record what needs another review.",
                ),
            ),
            InfoBlock.Card(
                title = "Clear access boundaries",
                paragraphs = listOf(
                    "Each plan includes its own set of sections; feature availability and " +
                        "balances remain visible in the app.",
                ),
            ),
            InfoBlock.Card(
                title = "What we stand for",
                bullets = listOf(
                    "Understand the method, not only the final answer.",
                    "Connect learning resources to the relevant curriculum.",
                    "Report errors and improve the material at its source.",
                    "Use AI as support, not as a substitute for independent thinking.",
                ),
            ),
            InfoBlock.Card(
                title = "Important boundaries",
                paragraphs = listOf(
                    "The platform is a study resource, not an official NEB or CDC notice " +
                        "service. Your school and the relevant examination authority remain " +
                        "the source for examination instructions.",
                    "AI output and educational content can contain mistakes. No page here " +
                        "promises a grade, admission result, or guaranteed examination outcome.",
                ),
                cta = listOf(InfoCta("See the learning workflow", Routes.HOW_IT_WORKS)),
            ),
            InfoBlock.Card(
                title = "Independent of NEB and CDC",
                eyebrow = "Not an official app",
                paragraphs = listOf(
                    "Disclaimer: Verner is an independent educational platform and is NOT " +
                        "affiliated with, endorsed by, authorized by, or connected to the " +
                        "National Examination Board (NEB), the Curriculum Development Centre " +
                        "(CDC), or any government entity of Nepal.",
                    "The curriculum and examination standards originate with Government of " +
                        "Nepal bodies. Their official pages are collected on one page so you " +
                        "can always check the primary document.",
                ),
                cta = listOf(InfoCta("Official sources & references", Routes.OFFICIAL_SOURCES)),
            ),
        ),
    )

    val howItWorks = InfoPage(
        id = "how-it-works",
        eyebrow = "Your first study session",
        title = "Start with a goal. Finish with understanding.",
        intro = "You do not need to use every tool at once. Get your account ready, choose " +
            "one topic, and build a repeatable study cycle.",
        blocks = listOf(
            InfoBlock.Step(
                1,
                "Create your account",
                "Create your account and sign in to open your study home.",
            ),
            InfoBlock.Step(
                2,
                "Check your access",
                "Check your current plan and visible sections. A disabled section may not be " +
                    "included in your plan. Plans and sparks are separate.",
            ),
            InfoBlock.Step(
                3,
                "Choose one learning outcome",
                "Pick your class, subject, and chapter. Set a specific target such as " +
                    "explaining one concept or solving a particular question type.",
            ),
            InfoBlock.Step(
                4,
                "Learn the concept",
                "Read the relevant explanation and work through an example. Use formulas, " +
                    "diagrams, mindmaps, or labs where available to understand why the " +
                    "method works.",
            ),
            InfoBlock.Step(
                5,
                "Attempt before asking",
                "Try a question without the answer open. If you need Veer, include your " +
                    "attempt and ask about the exact step that is unclear. Check the response " +
                    "against your material.",
            ),
            InfoBlock.Step(
                6,
                "Review and return",
                "Record the mistake or missing idea in your own notes. Retry later without " +
                    "assistance, then attempt a different question on the same concept.",
            ),
            InfoBlock.Card(
                title = "Plans and sparks are different",
                paragraphs = listOf(
                    "Your plan determines which sections you can enter. AI sparks cover " +
                        "supported Veer activity. Content sparks apply to supported note and " +
                        "past-question unlocks. One balance does not replace the other.",
                    "Read the current unlock prompt before proceeding, and check your account " +
                        "for current allowances. Plans are explained in the app.",
                ),
            ),
            InfoBlock.Card(
                title = "A 40-minute example",
                bullets = listOf(
                    "5 minutes: recall what you already know.",
                    "15 minutes: learn one idea and inspect an example.",
                    "15 minutes: attempt questions independently.",
                    "5 minutes: write one correction and choose what to retry.",
                ),
                paragraphs = listOf(
                    "This is a suggested routine, not an access duration or an examination rule.",
                ),
            ),
            InfoBlock.Card(
                title = "Ready to begin?",
                paragraphs = listOf(
                    "If you are new, create an account and sign in to open your study home. " +
                        "The Help Center explains the most common access questions.",
                ),
                cta = listOf(
                    InfoCta("Create an account", Routes.AUTH_SIGNUP),
                    InfoCta("Visit Help Center", Routes.HELP),
                ),
            ),
        ),
    )

    val whatItHas = InfoPage(
        id = "what-it-has",
        eyebrow = "Not everything, but ;",
        title = "What it has",
        intro = "A short, honest list of what lives on this platform today, what is still on " +
            "its way, and what has not been imagined yet. This is the shape of the thing, " +
            "not a complete catalogue.",
        blocks = listOf(
            InfoBlock.Card(
                title = "not everything but ;",
                eyebrow = "The short version",
                paragraphs = listOf(
                    "This page does not try to list every button and every page. It names the " +
                        "handful of things the platform is actually built around — study " +
                        "material, a place to think, a fast way in, knowledge beyond the " +
                        "syllabus, everyday life, and whatever comes next.",
                    "For the exhaustive, tier-by-tier capability list, read the Features page.",
                ),
            ),
            InfoBlock.Card(
                title = "Educational related contents",
                eyebrow = "01 · Here today",
                paragraphs = listOf(
                    "Class 11 and 12 notes, the official NEB / CDC syllabus, past questions, " +
                        "mindmaps, labs and practice. Everything is filed against its own " +
                        "subject and unit in curriculum order, so a chapter opens exactly " +
                        "where it belongs.",
                ),
            ),
            InfoBlock.Card(
                title = "journal",
                eyebrow = "02 · Here today",
                paragraphs = listOf(
                    "A private study journal: one entry per day that you can tag to the topic " +
                        "you are studying, so the thought stays attached to the page that " +
                        "sparked it.",
                ),
            ),
            InfoBlock.Card(
                title = "Quick Access (depending on you)",
                eyebrow = "03 · Here today · tier-aware",
                paragraphs = listOf(
                    "The short fast-path strip and shortcuts that change with your access " +
                        "level. What you can reach depends on you, so the same platform does " +
                        "not look the same for every viewer.",
                ),
            ),
            InfoBlock.Card(
                title = "World knowledge",
                eyebrow = "04 · Here today",
                paragraphs = listOf(
                    "Reference and knowledge hubs that reach beyond the exam syllabus — " +
                        "general knowledge, wider reading and the world outside the classroom.",
                ),
            ),
            InfoBlock.Card(
                title = "Some Daily Life activities (coming)",
                eyebrow = "05 · Coming",
                paragraphs = listOf(
                    "Habits, daily activities, plans and streaks for everyday life, not just " +
                        "study. This layer is still being built, so it is marked coming rather " +
                        "than presented as something already shipped.",
                ),
            ),
            InfoBlock.Card(
                title = "++all incoming curious features(which you have never thought)",
                eyebrow = "06 · Always growing",
                paragraphs = listOf(
                    "The list is deliberately open-ended. New, curious features arrive as they " +
                        "are imagined, and this page grows along with them.",
                ),
            ),
            InfoBlock.Card(
                title = "Where to go next",
                eyebrow = "Keep looking",
                paragraphs = listOf(
                    "If you want the full capability list, start with Features. If you want to " +
                        "know how the study loop fits together, read How It Works. The Help " +
                        "Center answers everyday questions about accounts and access.",
                ),
                cta = listOf(
                    InfoCta("See all features", Routes.FEATURES),
                    InfoCta("Visit Help Center", Routes.HELP),
                ),
            ),
        ),
    )

    val school = InfoPage(
        id = "school",
        title = "Schools & Institutions",
        intro = "Institutional plans for schools and colleges — managed accounts, class " +
            "dashboards and bulk access for NEB Class 11 and 12 students.",
        blocks = listOf(
            InfoBlock.Card(
                title = "Managed student accounts",
                paragraphs = listOf(
                    "Bulk-provision accounts for every student in a class or batch — no " +
                        "individual sign-up required.",
                ),
            ),
            InfoBlock.Card(
                title = "Class dashboards",
                paragraphs = listOf(
                    "See class-wide progress, quiz scores, and completion rates across all " +
                        "enrolled students.",
                ),
            ),
            InfoBlock.Card(
                title = "Content assignments",
                paragraphs = listOf(
                    "Assign specific topics, units, or PYQ sets to a class and track completion.",
                ),
            ),
            InfoBlock.Card(
                title = "Tier-based access",
                paragraphs = listOf(
                    "Choose Plus or Pro tier for your institution — every student gets the " +
                        "same access level.",
                ),
            ),
            InfoBlock.Card(
                title = "Enquire about institutional access",
                paragraphs = listOf(
                    "Tell us your school name, the number of students, and the class levels " +
                        "(Class 11, 12, or both). We'll get back to you with a plan and pricing.",
                ),
                cta = listOf(InfoCta("Leave a message to this email", Routes.CONTACT)),
            ),
            InfoBlock.Body(
                "Already have a school code? Open your school dashboard from your account.",
            ),
        ),
    )

    val teachers = InfoPage(
        id = "teachers",
        title = "Teacher Portal",
        intro = "Assign topics to classes, track student progress, flag weak units and " +
            "manage your classroom.",
        blocks = listOf(
            InfoBlock.Card(
                title = "Assign topics",
                paragraphs = listOf(
                    "Assign specific units, topics, or PYQ sets to your class. Students see " +
                        "assignments in their dashboard.",
                ),
            ),
            InfoBlock.Card(
                title = "Track student progress",
                paragraphs = listOf(
                    "See which students have completed assigned topics, their quiz scores, " +
                        "and where they are struggling.",
                ),
            ),
            InfoBlock.Card(
                title = "Flag weak units",
                paragraphs = listOf(
                    "Identify units where the class average is low and assign targeted " +
                        "revision or extra practice.",
                ),
            ),
            InfoBlock.Card(
                title = "Class management",
                paragraphs = listOf(
                    "Manage your student roster, add or remove students, and organize them by " +
                        "class or batch.",
                ),
            ),
            InfoBlock.Card(
                title = "Join the waitlist for early access",
                paragraphs = listOf(
                    "The teacher portal is being rolled out to select schools. Join the " +
                        "waitlist to get early access for your institution.",
                ),
                cta = listOf(InfoCta("Join the waitlist", Routes.CONTACT)),
            ),
            InfoBlock.Card(
                title = "Subjects you can assign",
                paragraphs = listOf(
                    "Browse the subject list to see the classes and topics that can be assigned.",
                ),
                cta = listOf(InfoCta("Browse subjects", Routes.SUBJECTS)),
            ),
        ),
    )

    val parents = InfoPage(
        id = "parents",
        eyebrow = "For parents",
        title = "A clear view of how the study platform is meant to be used.",
        intro = "This page explains the study loop, the access boundaries and the honest " +
            "current scope of parent-facing features. No invented dashboards or progress claims.",
        blocks = listOf(
            InfoBlock.Card(
                title = "What a student can do today",
                eyebrow = "Available now",
                paragraphs = listOf(
                    "Students follow the official Class 11 and 12 syllabus into chapter notes, " +
                        "theory pages, past questions, formula sheets and practice tools. The " +
                        "planner, analytics and report card turn that work into a repeatable " +
                        "review loop.",
                    "Access depends on the plan, so a student may not see every section " +
                        "immediately. That is expected, not a broken page.",
                ),
            ),
            InfoBlock.Card(
                title = "What is not available yet",
                eyebrow = "Honest scope",
                paragraphs = listOf(
                    "A dedicated parent dashboard, weekly email reports and enforced daily " +
                        "time limits are not built. This page does not pretend those features " +
                        "exist or silently collect a guardian's contact details.",
                    "Until a parent-specific view ships, the clearest approach is to review " +
                        "the study plan, report card and completed units together with the " +
                        "student in their own account.",
                ),
            ),
            InfoBlock.Card(
                title = "A simple way to support the loop",
                eyebrow = "Practical guidance",
                ordered = true,
                bullets = listOf(
                    "Ask which syllabus unit is being studied this week, not just how many " +
                        "hours were spent.",
                    "Ask the student to explain one worked question without looking at the " +
                        "solution.",
                    "Let the report card and analytics identify weak topics, then agree on one " +
                        "revision goal.",
                    "Use the contact route for access questions or a factual error in the " +
                        "material.",
                ),
            ),
            InfoBlock.Actions(
                listOf(
                    InfoCta("See access plans", Routes.PLANS),
                    InfoCta("Read the learning workflow", Routes.HOW_IT_WORKS),
                    InfoCta("Ask a question", Routes.CONTACT),
                ),
            ),
        ),
    )

    val nebUpdates = InfoPage(
        id = "neb-updates",
        eyebrow = "Verify before you act",
        title = "Exam information deserves a clear source.",
        intro = "A practical guide to checking NEB examination notices and CDC curriculum " +
            "changes. This page is not a live feed and does not claim to publish official " +
            "announcements.",
        blocks = listOf(
            InfoBlock.Card(
                title = "No verified live notices are connected here",
                paragraphs = listOf(
                    "No exam dates, result dates, application deadlines, or syllabus changes " +
                        "have been invented for this page. This does not mean that no official " +
                        "notices exist. Check the original issuing authority and your school " +
                        "before making a decision.",
                ),
            ),
            InfoBlock.Card(
                title = "Examination notices",
                eyebrow = "NEB",
                paragraphs = listOf(
                    "For schedules, registration instructions, results-related notices, and " +
                        "examination corrections, locate the original notice from the National " +
                        "Examinations Board or obtain the official copy through your school.",
                ),
                bullets = listOf(
                    "Match the class, subject, and examination type.",
                    "Check the academic year and publication date.",
                    "Look for a later amendment or corrected schedule.",
                    "Confirm the date calendar and time zone rather than guessing a conversion.",
                ),
            ),
            InfoBlock.Card(
                title = "Curriculum and syllabus",
                eyebrow = "CDC",
                paragraphs = listOf(
                    "For subject coverage, learning outcomes, teaching hours, and curriculum " +
                        "documents, use the relevant Curriculum Development Centre publication " +
                        "and your school's guidance.",
                ),
                bullets = listOf(
                    "Match the subject, class, and document edition.",
                    "Check whether a change applies to your cohort.",
                    "Separate a sample question from a binding instruction.",
                    "Ask your subject teacher about conflicting copies.",
                ),
            ),
            InfoBlock.Card(
                title = "A five-point notice check",
                ordered = true,
                bullets = listOf(
                    "Source: Can you identify the issuing authority and the original document?",
                    "Scope: Does it apply to your class, year, school, and exam category?",
                    "Date: Is it current, and has a correction superseded it?",
                    "Action: What must you submit, where, and by which stated deadline?",
                    "Confirmation: Has your school confirmed any local process you must follow?",
                ),
            ),
            InfoBlock.Card(
                title = "Found a notice that students should know about?",
                paragraphs = listOf(
                    "Send the original document link or official copy, the issuing authority, " +
                        "publication date, and affected class through the contact route. A " +
                        "cropped screenshot or forwarded message without its source should not " +
                        "be presented as a verified update.",
                ),
                cta = listOf(InfoCta("Share a source for review", Routes.CONTACT)),
            ),
            InfoBlock.Card(
                title = "Study journal",
                paragraphs = listOf(
                    "Open study guides and subject explainers live in the journal.",
                ),
                cta = listOf(InfoCta("Read the journal", Routes.BLOG)),
            ),
        ),
    )

    private val byId: Map<String, InfoPage> = listOf(
        about,
        howItWorks,
        whatItHas,
        school,
        teachers,
        parents,
        nebUpdates,
    ).associateBy { it.id }

    fun page(id: String): InfoPage? = byId[id]
}
