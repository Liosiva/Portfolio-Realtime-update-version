"use client";

import ProjectLightbox from "@/components/ProjectLightbox";
import { AdminProvider } from "@/contexts/AdminContext";
import { DataProvider } from "@/contexts/DataContext";

export default function ProjectLightboxStoryboard() {
  const mockProject = {
    id: "1",
    title: "Data Visualization Dashboard",
    description: "Interactive dashboard showcasing sales analytics with real-time data visualization and comprehensive reporting features.",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=80",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80"
    ],
    tools: ["React", "D3.js", "Analytics", "TypeScript"],
    concept: "Creating an intuitive data visualization platform that transforms complex analytics into actionable insights through interactive charts and real-time monitoring.",
    designStory: "The design focuses on clean layouts with strategic use of color to highlight key metrics while maintaining excellent readability and user experience."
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