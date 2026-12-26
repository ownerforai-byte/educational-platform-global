import { notFound } from "next/navigation";
import {
  getNebTopic,
  getNebPriorityNeighbors,
  listNebClass11TopicParams,
} from "@/lib/core/neb-class-11";
import { NebClass11Doc } from "@/components/content/neb-class-11-doc";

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
  const data = await getNebTopic(subject, unit, topicSlug);
  if (!data) notFound();
  const { previous, next } = await getNebPriorityNeighbors(subject, unit, topicSlug);
  return <NebClass11Doc data={data} previous={previous} next={next} />;
}
