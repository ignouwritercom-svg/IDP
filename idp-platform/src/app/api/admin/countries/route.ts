import { NextRequest, NextResponse } from "next/server";
import { checkRoleApi } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import slugify from "slugify";

export async function GET(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const countries = await prisma.country.findMany({
    orderBy: { name: "asc" },
  });

  return NextResponse.json(countries);
}

export async function POST(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const {
      name,
      flag,
      continent,
      convention,
      requiresPhysical,
      drivingSide,
      maxValidity,
      status,
      citySpeedLimit,
      highwaySpeedLimit,
      heroImageUrl,
      notes,
      seoTitle,
      seoDescription,
      isActive,
    } = body;

    if (!name || !flag || !continent || !convention || !drivingSide) {
      return NextResponse.json({ error: "Required fields are missing" }, { status: 400 });
    }

    const slug = slugify(name, { lower: true, strict: true });
    
    // Check duplication
    const duplicate = await prisma.country.findUnique({ where: { slug } });
    if (duplicate) {
      return NextResponse.json({ error: "Country already exists" }, { status: 400 });
    }

    const country = await prisma.country.create({
      data: {
        slug,
        name,
        flag,
        continent,
        convention,
        requiresPhysical: !!requiresPhysical,
        drivingSide,
        maxValidity: parseInt(maxValidity) || 3,
        status: status || "ACCEPTED",
        citySpeedLimit: citySpeedLimit ? parseInt(citySpeedLimit) : null,
        highwaySpeedLimit: highwaySpeedLimit ? parseInt(highwaySpeedLimit) : null,
        heroImageUrl,
        notes,
        seoTitle: seoTitle || `${name} International Driving Permit`,
        seoDescription: seoDescription || `Apply for your International Driving License translation booklet for ${name}.`,
        isActive: isActive !== undefined ? isActive : true,
      },
    });

    return NextResponse.json(country);
  } catch (error: any) {
    console.error("Country creation failed:", error);
    return NextResponse.json({ error: error.message || "Failed to create country" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const body = await req.json();
    const {
      id,
      name,
      flag,
      continent,
      convention,
      requiresPhysical,
      drivingSide,
      maxValidity,
      status,
      citySpeedLimit,
      highwaySpeedLimit,
      heroImageUrl,
      notes,
      seoTitle,
      seoDescription,
      isActive,
    } = body;

    const existing = await prisma.country.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Country record not found" }, { status: 404 });
    }

    const updated = await prisma.country.update({
      where: { id },
      data: {
        name: name || existing.name,
        flag: flag || existing.flag,
        continent: continent || existing.continent,
        convention: convention || existing.convention,
        requiresPhysical: requiresPhysical !== undefined ? !!requiresPhysical : existing.requiresPhysical,
        drivingSide: drivingSide || existing.drivingSide,
        maxValidity: maxValidity !== undefined ? parseInt(maxValidity) : existing.maxValidity,
        status: status || existing.status,
        citySpeedLimit: citySpeedLimit !== undefined ? (citySpeedLimit ? parseInt(citySpeedLimit) : null) : existing.citySpeedLimit,
        highwaySpeedLimit: highwaySpeedLimit !== undefined ? (highwaySpeedLimit ? parseInt(highwaySpeedLimit) : null) : existing.highwaySpeedLimit,
        heroImageUrl: heroImageUrl !== undefined ? heroImageUrl : existing.heroImageUrl,
        notes: notes !== undefined ? notes : existing.notes,
        seoTitle: seoTitle || existing.seoTitle,
        seoDescription: seoDescription || existing.seoDescription,
        isActive: isActive !== undefined ? isActive : existing.isActive,
      },
    });

    return NextResponse.json(updated);
  } catch (error: any) {
    console.error("Country update failed:", error);
    return NextResponse.json({ error: error.message || "Failed to update country" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const isAdmin = await checkRoleApi("ADMIN");
  if (!isAdmin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { id } = await req.json();
    await prisma.country.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
