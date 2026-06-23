import { prisma } from "@/lib/prisma";
import { BlogForm } from "@/components/admin/BlogForm";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditBlogPostPage({ params }: PageProps) {
  const { id } = await params;
  const blog = await prisma.blog.findUnique({
    where: { id },
  });

  if (!blog) return notFound();

  const blogs = await prisma.blog.findMany({
    select: { category: true },
    distinct: ["category"],
  });
  const categories = blogs
    .map((b) => b.category)
    .filter((c): c is string => typeof c === "string" && c.trim() !== "");

  return <BlogForm initialData={blog} existingCategories={categories} />;
}
