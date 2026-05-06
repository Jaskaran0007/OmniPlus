import NearbyWorkers from "@/components/NearbyWorkers";

export default async function ServicePage({ params }) {
  const { slug } = await params;
  
  return (
    <div className="min-h-screen bg-[#0B0F19] flex flex-col items-center w-full">
      <NearbyWorkers profession={slug} />
    </div>
  );
}
