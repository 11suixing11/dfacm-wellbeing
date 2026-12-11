import { notFound, redirect } from "next/navigation";
import { getQuizEntry } from "@/core/quiz/catalog";

export default async function QuizPage({ params }: { params: Promise<{ type: string }> }) {
  const { type } = await params;
  if (!getQuizEntry(type)) notFound();
  redirect(`/wellbeing/?questionnaire=${encodeURIComponent(type)}#questionnaires`);
}
