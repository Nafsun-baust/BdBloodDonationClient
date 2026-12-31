import { requireServerAuth } from "@/lib/server-auth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { DonationDetailsClient } from "@/components/donations/DonationDetailsClient";

export default async function DonationRequestDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireServerAuth(`/donation-requests/${id}`);

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-12 sm:px-6 lg:px-8">
        <DonationDetailsClient id={id} />
      </main>
      <Footer />
    </div>
  );
}
