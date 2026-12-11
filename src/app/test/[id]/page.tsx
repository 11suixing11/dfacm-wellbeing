import { notFound, redirect } from "next/navigation";
import { getQuizEntry } from "@/core/quiz/catalog";

export default async function TestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!getQuizEntry(id)) notFound();
  redirect(`/wellbeing/?questionnaire=${encodeURIComponent(id)}#questionnaires`);
}
