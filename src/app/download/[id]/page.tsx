import { DownloadPage } from "@/components/DownloadPage";

export default async function DownloadRoutePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <DownloadPage documentId={id} />;
}
