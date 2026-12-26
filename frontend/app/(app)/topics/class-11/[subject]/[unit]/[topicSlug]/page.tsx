import Link from "next/link";
import { ChevronRight } from "lucide-react";
import {
  getNebPriorityNeighbors,
  listNebClass11TopicParams,
} from "@/lib/core/neb-class-11";
import { NebClass11DocLoader } from "@/components/content/neb-class-11-doc-loader";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return listNebClass11TopicParams();
}

export default async function NebClass11TopicPage({
  params,
}: {
  params: Promise<{ subject: string; unit: string; topicSlug: string }>;
}) {
  const { subject, unit, topicSlug } = await params;
  const { previous, next } = await getNebPriorityNeighbors(subject, unit, topicSlug);
  const subjectLabel = subject.charAt(0).toUpperCase() + subject.slice(1);

  return (
    <div className="mx-auto max-w-5xl space-y-4 px-2 py-6 sm:py-8">
      <nav className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
        <Link href="/topics/class-11" className="hover:text-foreground hover:underline">
          Class 11 Topics
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="font-medium text-foreground">{subjectLabel}</span>
        <ChevronRight className="h-3 w-3" />
        <span className="truncate">{unit}</span>
      </nav>
      <NebClass11DocLoader
        subject={subject}
        unitId={unit}
        topicSlug={topicSlug}
        previous={previous}
        next={next}
      />
    </div>
  );
}
