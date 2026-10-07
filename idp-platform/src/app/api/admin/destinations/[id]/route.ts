import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

interface Props {
  params: Promise<{ id: string }>;
}

export async function PATCH(req: Request, { params }: Props) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    const body = await req.json();

    const allowed = ['isActive', 'metaTitle', 'metaDescription', 'h1', 'bodyContent', 'insiderTip', 'structuredData', 'canonicalUrl'];
    const data = Object.fromEntries(
      Object.entries(body).filter(([key]) => allowed.includes(key))
    );

    const updated = await prisma.destinationPage.update({ where: { id }, data });

    // Revalidate live destination page and sitemap immediately
    revalidatePath(`/idp/${updated.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json(updated);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to update destination' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: Props) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { id } = await params;
    // Fetch slug before deleting so we can revalidate the old path
    const existing = await prisma.destinationPage.findUnique({ where: { id }, select: { slug: true } });
    await prisma.destinationPage.delete({ where: { id } });
    if (existing?.slug) {
      revalidatePath(`/idp/${existing.slug}`);
    }
    revalidatePath("/sitemap.xml");
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to delete destination' }, { status: 500 });
  }
}

