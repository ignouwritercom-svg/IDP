import { prisma } from "@/lib/prisma";
import { PageForm } from "@/components/admin/PageForm";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditCMSPage({ params }: PageProps) {
  const { id } = await params;
  const page = await prisma.page.findUnique({
    where: { id },
  });

  if (!page) return notFound();

  return <PageForm initialData={page} />;
}
