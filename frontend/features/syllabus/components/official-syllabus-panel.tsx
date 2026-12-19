import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical, Layers, Sparkles } from "lucide-react";
import type { UnitVM } from "../types";
import { hasLanguageProTrack } from "../language-pro";
import { groupUnitsByBookOrder } from "../book-classification";

type OfficialSyllabusPanelProps = {
  heading?: string;
  description?: string;
  units: UnitVM[];
  basePath?: string;
  highlightUnitId?: string;
  highlightTopicSlug?: string;
  compact?: boolean;
};

export function OfficialSyllabusPanel({
  heading = "Syllabus",
  description,
  units,
  basePath,
  highlightUnitId,
  highlightTopicSlug,
  compact = false,
}: OfficialSyllabusPanelProps) {
  const parts = (basePath || "").split("/").filter(Boolean);
  const classSlug = parts[0] || "";
  const subjectSlug = parts[parts.length - 1] || "";
  const isScience = ["physics", "chemistry", "biology"].includes(subjectSlug);
  const groups = groupUnitsByBookOrder(classSlug, subjectSlug, units);

  if (units.length === 0) {
    return (
      <Card id="syllabus">
        <CardHeader>
          <CardTitle className="text-lg">{heading}</CardTitle>
        </CardHeader>
        <CardContent className="text-sm text-muted-foreground">
          Official syllabus has not been added for this section yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card id="syllabus" className="border-primary/30 bg-primary/5">
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-lg">{heading}</CardTitle>
          {isScience && (
            <Link
              href={`/practical/${subjectSlug}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-500 hover:text-white transition-colors"
            >
              <FlaskConical className="h-3.5 w-3.5" />
              <span>{subjectSlug.charAt(0).toUpperCase() + subjectSlug.slice(1)} Practicals</span>
            </Link>
          )}
        </div>
        {description ? (
          <p className="text-sm font-normal text-muted-foreground">{description}</p>
        ) : null}
      </CardHeader>
      <CardContent className="space-y-6">
        {groups.map((group) => (
          <div key={`${group.code}-${group.title}`} className="space-y-3 rounded-2xl border border-primary/20 bg-background/70 p-4">
            <div className="space-y-2 border-b border-border/60 pb-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-primary">
                    <Layers className="h-3 w-3" />
                    {group.code}
                  </span>
                  <h3 className="text-base font-extrabold tracking-tight text-foreground">
                    {group.title}
                  </h3>
                </div>
                <span className="rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-[11px] font-semibold text-muted-foreground">
                  {group.units.length} {group.units.length === 1 ? "Unit" : "Units"}
                  {group.totalHours > 0 ? ` · ${group.totalHours} hrs` : ""}
                </span>
              </div>
              <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200">
                <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                <span>{group.levelHighlight}</span>
              </div>
            </div>

            <div className="space-y-4">
              {group.units.map(({ unit, bookOrder }) => {
                const unitHref = basePath ? `${basePath}/chapters/${unit.id}` : undefined;
                const isHighlightedUnit = highlightUnitId === unit.id;

                return (
                  <div
                    key={unit.id}
                    className={isHighlightedUnit ? "rounded-lg border border-primary/40 bg-background/80 p-3" : "space-y-2"}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* The addition date sits in front of the unit it marks — one
                          date, one unit — instead of floating over the topic block. */}
                      <div className="flex flex-wrap items-center gap-2">
                        {typeof unit.introducedIn === "number" ? (
                          <span
                            className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-700 dark:text-sky-300"
                            title="Bikram Sambat year this unit first appeared in the official NEB curriculum"
                          >
                            Added in {unit.introducedIn} BS
                          </span>
                        ) : null}
                        {unitHref ? (
                          <Link href={unitHref} className="text-base font-bold text-primary hover:underline">
                            Unit {bookOrder}: {unit.title}
                          </Link>
                        ) : (
                          <h4 className="text-base font-bold text-primary">
                            Unit {bookOrder}: {unit.title}
                          </h4>
                        )}
                      </div>
                      {typeof unit.hours === "number" ? (
                        <span className="rounded-full border border-border bg-background px-2 py-0.5 text-xs text-muted-foreground">
                          {unit.hours} hrs
                        </span>
                      ) : null}
                    </div>
                    {compact ? (
                      <p className="text-xs text-muted-foreground">{unit.topics.length} official topics</p>
                    ) : (
                      <ol className="ml-5 list-decimal space-y-1 text-sm text-muted-foreground">
                        {(unit.topicEntries ?? []).map((topic) => {
                          const highlighted = highlightTopicSlug === topic.slug && isHighlightedUnit;
                          const languagePro = hasLanguageProTrack(basePath?.split("/").pop() ?? "");
                          const topicHref = basePath
                            ? `${basePath}/chapters/${unit.id}/topics/${topic.slug}${languagePro ? "/pro" : ""}`
                            : undefined;
                          return (
                            <li
                              key={topic.slug}
                              className={highlighted ? "font-medium text-foreground" : undefined}
                            >
                              {topicHref ? (
                                <Link href={topicHref} className="hover:text-primary hover:underline">
                                  {topic.title}
                                </Link>
                              ) : (
                                topic.title
                              )}
                            </li>
                          );
                        })}
                      </ol>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
