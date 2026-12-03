import { createFileRoute } from "@tanstack/react-router";
import { Studio } from "@/components/studio";
import { pageHead } from "@/lib/portfolio";
export const Route = createFileRoute("/studio")({
  head: () =>
    pageHead(
      "الاستوديو — Folio Studio",
      "حرّر بورتفوليو، وأدر مشاريعك وتصميمك ورسائل عملائك من Folio Studio.",
    ),
  component: Studio,
});
