import Link from "next/link";
import { BookOpenText, LibraryBig, ListChecks, PenLine } from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import type { LanguageStudy } from "@/lib/content/schema/language-study";

export function LanguageStudyView({
  study,
  exercisesHref,
  language = "english",
}: {
  study: LanguageStudy;
  exercisesHref?: string;
  language?: "english" | "nepali";
}) {
  const nepali = language === "nepali";
  const kindLabels = {
    literature: nepali ? "साहित्य" : "Literature",
    language: nepali ? "भाषा" : "Language",
    grammar: nepali ? "व्याकरण" : "Grammar",
    writing: nepali ? "लेखन" : "Writing",
  };
  const exerciseCount = Object.values(study.exercises).reduce(
    (total, set) => total + set.questions.length,
    0,
  );
  const setCount = Object.keys(study.exercises).length;

  return (
    <div className="mt-8 space-y-6">
      <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-primary">
            {kindLabels[study.kind]}
          </span>
          {study.forms.map((form) => (
            <span
              key={form}
              className="rounded-full border border-border/60 px-3 py-1 text-xs font-semibold text-muted-foreground"
            >
              {form}
            </span>
          ))}
        </div>
        <h2 className="mt-4 flex items-center gap-2 text-2xl font-extrabold tracking-tight">
          <LibraryBig className="h-6 w-6 text-primary" />
          {nepali
            ? study.kind === "literature"
              ? "साहित्यिक रूप ध्यानपूर्वक पढ्नुहोस्"
              : "अवधारणा क्रमबद्ध रूपमा बुझ्नुहोस्"
            : study.kind === "literature"
              ? "Read the form closely"
              : "Build the concept step by step"}
        </h2>
        <MathMarkdown content={study.overview} className="mt-3 text-sm leading-relaxed" />
      </section>

      {study.dictionary.length > 0 && (
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <BookOpenText className="h-5 w-5 text-primary" />
            {nepali ? "सरल भाषामा शब्द र अर्थ" : "Words and terms in simple language"}
          </h2>
          <dl className="mt-5 grid gap-3 md:grid-cols-2">
            {study.dictionary.map((item) => (
              <div key={item.term} className="rounded-2xl border border-border/60 bg-muted/20 p-4">
                <dt className="font-bold text-foreground">{item.term}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-muted-foreground">
                  <MathMarkdown content={item.meaning} />
                </dd>
                {item.example && (
                  <dd className="mt-3 border-l-2 border-primary/40 pl-3 text-sm italic leading-relaxed">
                    <MathMarkdown content={item.example} />
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      )}

      {study.analysis.length > 0 && (
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <h2 className="text-xl font-extrabold tracking-tight">
            {nepali ? "व्याख्या र विश्लेषण" : "Explanation and analysis"}
          </h2>
          <div className="mt-5 space-y-6">
            {study.analysis.map((item, index) => (
              <article key={`${item.heading}-${index}`}>
                <h3 className="text-base font-bold text-foreground">{item.heading}</h3>
                <MathMarkdown content={item.explanation} className="mt-2 text-sm leading-relaxed" />
                {item.evidence && (
                  <blockquote className="mt-3 rounded-r-xl border-l-4 border-primary/50 bg-primary/5 px-4 py-3 text-sm italic leading-relaxed">
                    <MathMarkdown content={item.evidence} />
                  </blockquote>
                )}
                {item.examples && item.examples.length > 0 && (
                  <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
                    {item.examples.map((example, exampleIndex) => (
                      <li key={`${example}-${exampleIndex}`}>
                        <MathMarkdown content={example} />
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {study.workedExamples.length > 0 && (
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
            <PenLine className="h-5 w-5 text-primary" />
            {nepali ? "हल गरिएका उदाहरण" : "Worked examples"}
          </h2>
          <div className="mt-5 space-y-4">
            {study.workedExamples.map((example, index) => (
              <details
                key={`${example.title}-${index}`}
                className="group rounded-2xl border border-border/60 bg-muted/20 p-4"
              >
                <summary className="cursor-pointer list-none font-bold text-foreground marker:hidden">
                  <span className="mr-2 rounded-full bg-primary/15 px-2 py-1 text-xs text-primary">
                    {index + 1}
                  </span>
                  {example.title}
                </summary>
                <ol className="mt-4 space-y-3 pl-5 text-sm leading-relaxed">
                  {example.steps.map((step, stepIndex) => (
                    <li key={`${step}-${stepIndex}`} className="list-decimal">
                      <MathMarkdown content={step} />
                    </li>
                  ))}
                </ol>
                <div className="mt-4 rounded-xl bg-emerald-500/5 p-3 text-sm leading-relaxed">
                  <strong>{nepali ? "यसबाट के बुझिन्छ: " : "What this shows: "}</strong>
                  <MathMarkdown content={example.takeaway} />
                </div>
              </details>
            ))}
          </div>
        </section>
      )}

      {exerciseCount > 0 && (
        <section className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight">
                <ListChecks className="h-5 w-5 text-primary" />
                {nepali ? "यस पाठको अभ्यास" : "Practise this lesson"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {nepali
                  ? `${setCount} अभ्यास सेटमा कुल ${exerciseCount} प्रश्न — हरेकको उत्तर र व्याख्या सहित`
                  : `${exerciseCount} questions across ${setCount} exercise sets, each with a worked answer.`}
              </p>
            </div>
            {exercisesHref && (
              <Link
                href={exercisesHref}
                className="rounded-full bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition-opacity hover:opacity-90"
              >
                {nepali ? "अभ्यास खोल्नुहोस्" : "Open exercises"}
              </Link>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
