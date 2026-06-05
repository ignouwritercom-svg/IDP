import { prisma } from "@/lib/prisma";
import { ApplicationsClient } from "@/components/admin/ApplicationsClient";
import { getPresignedDownloadUrl } from "@/lib/s3";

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

  const [applicationsRaw, totalCount] = await Promise.all([
    prisma.application.findMany({
      where,
      orderBy: { [sortBy]: sortDir },
      skip,
      take: pageSize,
      include: { payment: true },
    }),
    prisma.application.count({ where }),
  ]);

  // Convert raw private S3 keys into secure, temporary presigned download URLs for the admin view
  const applications = await Promise.all(
    applicationsRaw.map(async (app) => {
      let passportPresigned = app.passportUrl;
      let licensePresigned = app.licenseUrl;
      let profilePhotoPresigned = app.profilePhotoUrl;
      let pdfBookletPresigned = app.pdfBookletUrl;
      let pdfIdCardPresigned = app.pdfIdCardUrl;

      if (app.passportUrl && !app.passportUrl.startsWith("http")) {
        try {
          passportPresigned = await getPresignedDownloadUrl(app.passportUrl, 3600); // 1 hour
        } catch (e) {
          console.error("Failed to generate passport presigned URL:", e);
        }
      }
      if (app.licenseUrl && !app.licenseUrl.startsWith("http")) {
        try {
          licensePresigned = await getPresignedDownloadUrl(app.licenseUrl, 3600);
        } catch (e) {
          console.error("Failed to generate license presigned URL:", e);
        }
      }
      if (app.profilePhotoUrl && !app.profilePhotoUrl.startsWith("http")) {
        try {
          profilePhotoPresigned = await getPresignedDownloadUrl(app.profilePhotoUrl, 3600);
        } catch (e) {
          console.error("Failed to generate profile photo presigned URL:", e);
        }
      }
      if (app.pdfBookletUrl && !app.pdfBookletUrl.startsWith("http")) {
        try {
          pdfBookletPresigned = await getPresignedDownloadUrl(app.pdfBookletUrl, 3600);
        } catch (e) {
          console.error("Failed to generate pdfBooklet presigned URL:", e);
        }
      }
      if (app.pdfIdCardUrl && !app.pdfIdCardUrl.startsWith("http")) {
        try {
          pdfIdCardPresigned = await getPresignedDownloadUrl(app.pdfIdCardUrl, 3600);
        } catch (e) {
          console.error("Failed to generate pdfIdCard presigned URL:", e);
        }
      }

      return {
        ...app,
        passportUrl: passportPresigned,
        licenseUrl: licensePresigned,
        profilePhotoUrl: profilePhotoPresigned,
        pdfBookletUrl: pdfBookletPresigned,
        pdfIdCardUrl: pdfIdCardPresigned,
      };
    })
  );

  return (
    <ApplicationsClient
      applications={applications}
      totalCount={totalCount}
      pageSize={pageSize}
      pageIndex={page - 1}
    />
  );
}
