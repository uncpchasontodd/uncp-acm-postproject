import ChapterApp from "../chapter-app";
import { notFound } from "next/navigation";
import { events } from "../../lib/content";

export default async function Page({
  params,
}: {
  params: Promise<{ slug?: string[] }>;
}) {
  const { slug } = await params;
  const path = "/" + (slug || []).join("/");
  if (
    ![
      "/",
      "/about",
      "/events",
      "/resources",
      "/join",
      "/login",
      "/dashboard",
      ...events.map((e) => `/events/${e.id}`),
    ].includes(path)
  )
    notFound();
  return <ChapterApp path={path} />;
}
