import InstagramFeed from "@/components/InstagramFeed";
import { AdminProvider } from "@/contexts/AdminContext";
import { DataProvider } from "@/contexts/DataContext";

export default function InstagramFeedStoryboard() {
  return (
    <AdminProvider>
      <DataProvider>
        <div className="bg-white min-h-screen">
          <InstagramFeed
            title="Project Highlights"
            subtitle="Selected works from my Instagram"
            instagramUrl="https://www.instagram.com/liosiva_1006?igsh=MTRmNXI1bjU2anB4ZQ=="
          />
        </div>
      </DataProvider>
    </AdminProvider>
  );
}
