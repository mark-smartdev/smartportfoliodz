import { createFileRoute } from "@tanstack/react-router";
import { Landing } from "@/components/landing";
import { pageHead } from "@/lib/portfolio";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Folio Studio — أنشئ بورتفوليو احترافي في دقائق",
      "أنشئ بورتفوليو يعكس تخصصك، اعرض مشاريعك واستقبل رسائل العملاء مع Folio Studio.",
    ),
  component: Landing,
});
