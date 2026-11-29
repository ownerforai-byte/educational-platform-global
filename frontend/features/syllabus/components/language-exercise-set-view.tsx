import { CheckCircle2 } from "lucide-react";
import { MathMarkdown } from "@/components/content/math-markdown";
import type { LanguageExerciseSet } from "@/lib/content/schema/language-study";

export function LanguageExerciseSetView({
  exerciseSet,
  language,
}: {
  exerciseSet: LanguageExerciseSet;
  language: "english" | "nepali";
}) {
  const nepali = language === "nepali";

  return (
    <section className="space-y-5">
      <div className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-7">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-2xl font-extrabold tracking-tight">{exerciseSet.title}</h2>
          {exerciseSet.devanagari && (
            <span className="text-lg font-semibold text-primary">{exerciseSet.devanagari}</span>
          )}
        </div>
        {exerciseSet.description && (
          <MathMarkdown content={exerciseSet.description} className="mt-2 text-sm leading-relaxed text-muted-foreground" />
        )}
        <p className="mt-3 text-xs font-semibold text-muted-foreground">
          {nepali
            ? `${exerciseSet.questions.length} प्रश्न — सबैको उत्तर र व्याख्या सहित`
            : `${exerciseSet.questions.length} questions — answers and explanations included`}
        </p>
      </div>

      <div className="space-y-4">
        {exerciseSet.questions.map((item, index) => (
          <article
            key={`${item.question}-${index}`}
            className="rounded-3xl border border-border/70 bg-card p-5 shadow-sm sm:p-6"
          >
            <div className="flex items-start gap-3">
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-bold leading-relaxed">
                    {item.question}
                  </h3>
                  {item.marks && (
                    <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold text-muted-foreground">
                      {nepali ? `${item.marks} अंक` : `${item.marks} ${item.marks === 1 ? "mark" : "marks"}`}
                    </span>
                  )}
                </div>

                {item.kind === "mcq" && item.options && (
                  <ol className="mt-4 space-y-2">
                    {item.options.map((option, optionIndex) => (
                      <li
                        key={`${option}-${optionIndex}`}
                        className="rounded-xl border border-border/60 bg-muted/20 px-3 py-2 text-sm leading-relaxed"
                      >
                        <strong className="mr-2 text-primary">
                          {String.fromCharCode(65 + optionIndex)}.
                        </strong>
                        <MathMarkdown content={option} />
                      </li>
                    ))}
                  </ol>
                )}

                <details className="group mt-4 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4">
                  <summary className="cursor-pointer list-none text-sm font-bold text-emerald-700 marker:hidden dark:text-emerald-300">
                    {nepali ? "उत्तर र व्याख्या हेर्नुहोस्" : "Show answer and explanation"}
                  </summary>
                  <div className="mt-3 space-y-2">
                    <div className="flex items-start gap-2 text-sm leading-relaxed">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      <div>
                        <strong>{nepali ? "उत्तर: " : "Answer: "}</strong>
                        <MathMarkdown content={item.answer} />
                      </div>
                    </div>
                    {item.explanation && (
                      <MathMarkdown
                        content={item.explanation}
                        className="text-sm leading-relaxed text-muted-foreground"
                      />
                    )}
                  </div>
                </details>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
