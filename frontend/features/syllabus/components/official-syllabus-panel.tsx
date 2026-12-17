import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FlaskConical } from "lucide-react";
import type { UnitVM } from "../types";
import { hasLanguageProTrack } from "../language-pro";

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
  const subjectSlug = parts[parts.length - 1] || "";
  const isScience = ["physics", "chemistry", "biology"].includes(subjectSlug);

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
      <CardContent className="space-y-5">
        {units.map((unit, unitIndex) => {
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
                      Unit {unitIndex + 1}: {unit.title}
                    </Link>
                  ) : (
                    <h3 className="text-base font-bold text-primary">
                      Unit {unitIndex + 1}: {unit.title}
                    </h3>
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
      </CardContent>
    </Card>
  );
}
