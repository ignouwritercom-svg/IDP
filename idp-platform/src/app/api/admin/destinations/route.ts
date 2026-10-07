import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';

export async function GET() {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const pages = await prisma.destinationPage.findMany({
      orderBy: [{ country: 'asc' }, { pageType: 'desc' }],
    });

    return NextResponse.json(pages);
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to fetch destinations' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const page = await prisma.destinationPage.create({ data: body });
    
    // Revalidate the new destination page path and sitemap immediately
    revalidatePath(`/idp/${page.slug}`);
    revalidatePath("/sitemap.xml");
    
    return NextResponse.json(page, { status: 201 });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: 'Failed to create destination' }, { status: 500 });
  }
}
