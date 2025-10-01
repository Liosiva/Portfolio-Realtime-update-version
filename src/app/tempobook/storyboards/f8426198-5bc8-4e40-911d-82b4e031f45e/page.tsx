"use client";

import ProjectLightbox from "@/components/ProjectLightbox";
import { AdminProvider } from "@/contexts/AdminContext";
import { DataProvider } from "@/contexts/DataContext";

export default function ProjectLightboxFixed() {
  const mockProject = {
    id: "1",
    title: "Data Visualization Dashboard",
    thumbnail:
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    description:
      "Interactive dashboard showcasing sales analytics with real-time data visualization and comprehensive reporting features.",
    tools: ["React", "D3.js", "Analytics"],
    concept:
      "The concept was to create a comprehensive analytics dashboard that provides real-time insights into business performance with intuitive visualizations.",
    designStory:
      "This project began with understanding user needs for data visualization. We focused on creating clean, readable charts and graphs that tell a story.",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80",
    ],
  };

  return (
    <AdminProvider>
      <DataProvider>
        <div className="bg-white min-h-screen">
          <ProjectLightbox
            project={mockProject}
            isOpen={true}
            onClose={() => {}}
          />
        </div>
      </DataProvider>
    </AdminProvider>
  );
}