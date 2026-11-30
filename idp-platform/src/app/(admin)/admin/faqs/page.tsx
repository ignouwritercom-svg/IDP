import { prisma } from "@/lib/prisma";
import { FaqsClient } from "@/components/admin/FaqsClient";
import { getCmsDataSafe } from "@/lib/cmsData";
import { HOME_FAQS_KEY, readHomeFaqs } from "@/lib/homeFaqs";

export default async function AdminFaqsPage() {
  const faqs = await prisma.fAQ.findMany({
    orderBy: { order: "asc" },
  });

  const seoMeta = await prisma.seoMeta.findUnique({
    where: { pageKey: "faqs" },
  });

  const cms = await getCmsDataSafe();
  return (
    <FaqsClient
      faqs={faqs}
      seoMeta={seoMeta}
      homeFaqs={readHomeFaqs(cms[HOME_FAQS_KEY])}
    />
  );
}
