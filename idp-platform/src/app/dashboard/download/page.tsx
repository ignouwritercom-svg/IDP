import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";
import { getPresignedDownloadUrl } from "@/lib/s3";
import { Download, ExternalLink } from "lucide-react";
import Link from "next/link";

export default async function DownloadPage() {
  const { userId } = await auth();
  const user = await prisma.user.findUnique({
    where: { clerkId: userId! },
    include: {
      applications: {
        where: { status: { in: ["APPROVED", "COMPLETED"] } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  const apps = user?.applications ?? [];

  // Generate fresh presigned URLs for each approved app
  const appsWithUrls = await Promise.all(
    apps.map(async (app) => {
      const bookletUrl = app.pdfBookletUrl ? await getPresignedDownloadUrl(app.pdfBookletUrl) : null;
      const idCardUrl = app.pdfIdCardUrl ? await getPresignedDownloadUrl(app.pdfIdCardUrl) : null;
      return { ...app, bookletUrl, idCardUrl };
    })
  );

  return (
    <div className="max-w-3xl space-y-6">
      <h1 className="font-sora font-black text-navy text-2xl">Download Your IDP</h1>

      {appsWithUrls.length === 0 ? (
        <div className="bg-white border border-border-custom rounded-2xl p-10 text-center">
          <p className="text-muted text-sm">No approved applications yet. Check back after admin review.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {appsWithUrls.map((app) => (
            <div key={app.id} className="bg-white border border-border-custom rounded-2xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <p className="font-sora font-black text-navy text-lg">{app.idpNumber}</p>
                  <p className="text-sm text-muted">{app.productType === "NFC_KIT" ? "NFC Smart Kit" : "Digital IDP"} · {app.validity}yr</p>
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 rounded-full bg-green-100 text-green-700">Approved</span>
              </div>

              <div className="grid sm:grid-cols-2 gap-3 mb-4">
                {app.bookletUrl ? (
                  <a href={app.bookletUrl} download target="_blank" rel="noreferrer"
                    className="flex items-center justify-center gap-2 border-2 border-navy text-navy rounded-xl py-3 font-bold text-sm hover:bg-navy hover:text-white transition-all">
                    <Download className="w-4 h-4" /> IDP Booklet (PDF)
                  </a>
                ) : (
                  <div className="flex items-center justify-center gap-2 border-2 border-border-custom text-muted rounded-xl py-3 font-bold text-sm opacity-60">
                    <Download className="w-4 h-4" /> Booklet Generating...
                  </div>
                )}
                {app.idCardUrl ? (
                  <a href={app.idCardUrl} download target="_blank" rel="noreferrer"
                    className="flex items-center justify-center gap-2 border-2 border-blue text-blue rounded-xl py-3 font-bold text-sm hover:bg-blue hover:text-white transition-all">
                    <Download className="w-4 h-4" /> ID Card (PDF)
                  </a>
                ) : (
                  <div className="flex items-center justify-center gap-2 border-2 border-border-custom text-muted rounded-xl py-3 font-bold text-sm opacity-60">
                    <Download className="w-4 h-4" /> Card Generating...
                  </div>
                )}
              </div>

              <Link href={`/verify/${app.id}`} className="flex items-center gap-1.5 text-xs text-muted hover:text-blue font-bold">
                <ExternalLink className="w-3.5 h-3.5" /> QR Verification Link
              </Link>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
