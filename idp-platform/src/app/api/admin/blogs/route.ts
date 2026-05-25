import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";
import { auth } from "@clerk/nextjs/server";

export async function GET(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const blogs = await prisma.blog.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(blogs);
}

export async function POST(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { title, excerpt, content, featuredImageUrl, category, tags, seoTitle, seoDescription, status } = body;

    if (!title || !content) {
      return NextResponse.json({ error: "Title and content are required" }, { status: 400 });
    }

    const baseSlug = slugify(title, { lower: true, strict: true });
    let slug = baseSlug;
    let count = 1;

    // Check slug uniqueness
    while (await prisma.blog.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${count}`;
      count++;
    }

    const blog = await prisma.blog.create({
      data: {
        title,
        slug,
        content,
        excerpt: excerpt || null,
        featuredImageUrl: featuredImageUrl || null,
        category: category || "General",
        tags: tags || "",
        seoTitle: seoTitle || title.slice(0, 60),
        seoDescription: seoDescription || (excerpt ? excerpt.slice(0, 160) : ""),
        status: status || "DRAFT",
        authorId: userId,
        publishedAt: status === "PUBLISHED" ? new Date() : null,
      },
    });

    return NextResponse.json(blog);
  } catch (error: any) {
    console.error("Blog creation failed:", error);
    return NextResponse.json({ error: error.message || "Failed to create blog post" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const { id, title, excerpt, content, featuredImageUrl, category, tags, seoTitle, seoDescription, status } = body;

    const existing = await prisma.blog.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Blog post not found" }, { status: 404 });
    }

    let slug = existing.slug;
    if (title && title !== existing.title) {
      const baseSlug = slugify(title, { lower: true, strict: true });
      slug = baseSlug;
      let count = 1;
      while (await prisma.blog.findUnique({ where: { slug, NOT: { id } } })) {
        slug = `${baseSlug}-${count}`;
        count++;
      }
    }

    const updated = await prisma.blog.update({
      where: { id },
      data: {
        title: title || existing.title,
        slug,
        content: content || existing.content,
        excerpt: excerpt !== undefined ? excerpt : existing.excerpt,
        featuredImageUrl: featuredImageUrl !== undefined ? featuredImageUrl : existing.featuredImageUrl,
        category: category || existing.category,
        tags: tags !== undefined ? tags : existing.tags,
        seoTitle: seoTitle || existing.seoTitle,
        seoDescription: seoDescription || existing.seoDescription,
        status: status || existing.status,
        publishedAt: status === "PUBLISHED" && existing.status !== "PUBLISHED" ? new Date() : existing.publishedAt,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Blog update failed:", error);
    return NextResponse.json({ error: error.message || "Failed to update blog post" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await req.json();
    await prisma.blog.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
