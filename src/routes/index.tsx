import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/studio";
import { pageHead } from "@/lib/portfolio";
export const Route = createFileRoute("/")({
  head: () =>
    pageHead(
      "Folio Studio — مساحة إنشاء البورتفوليو",
      "أنشئ بورتفوليو يعكس هويتك، وأدر مشاريعك وتصميمك ورسائل عملائك من Folio Studio.",
    ),
  component: Studio,
});
