import { prisma } from "@/lib/prisma";
import { BlogForm } from "@/components/admin/BlogForm";
import { notFound } from "next/navigation";

interface PageProps {
  params: { id: string };
}

export default async function EditBlogPostPage({ params }: PageProps) {
  const { id } = params;
  const blog = await prisma.blog.findUnique({
    where: { id },
  });

  if (!blog) return notFound();

  return <BlogForm initialData={blog} />;
}
