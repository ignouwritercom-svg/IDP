import { prisma } from "@/lib/prisma";
import { ApplicationsClient } from "@/components/admin/ApplicationsClient";

interface PageProps {
  searchParams: Promise<{
    page?: string;
    status?: string;
    productType?: string;
    search?: string;
    sortBy?: string;
    sortDir?: string;
  }>;
}

export default async function AdminApplicationsPage({ searchParams }: PageProps) {
  const params = await searchParams;
  const page = parseInt(params.page || "1", 10);
  const pageSize = 15;
  const skip = (page - 1) * pageSize;

  const status = params.status || undefined;
  const productType = params.productType || undefined;
  const search = params.search || "";
  const sortBy = params.sortBy || "createdAt";
  const sortDir = (params.sortDir || "desc") as "asc" | "desc";

  // Build the where clause dynamically
  const where: any = {};
  if (status) {
    where.status = status;
  }
  if (productType) {
    where.productType = productType;
  }
  if (search) {
    where.OR = [
      { fullName: { contains: search } },
      { email: { contains: search } },
      { idpNumber: { contains: search } },
    ];
  }

  const [applications, totalCount] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { [sortBy]: sortDir },
      skip,
      take: pageSize,
      include: { payment: true },
    }),
    prisma.application.count({ where }),
  ]);

  return (
    <ApplicationsClient
      applications={applications}
      totalCount={totalCount}
      pageSize={pageSize}
      pageIndex={page - 1}
    />
  );
}
