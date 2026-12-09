import type { Metadata } from "next";
import { DemoNotice } from "@/components/demo-notice";
import { SavedStories } from "@/components/saved-stories";

export const metadata: Metadata = {
  title: "Saved stories",
  robots: { index: false, follow: false },
};

export default function SavedPage() {
  return (
    <main id="main-content" className="content-main">
      <div className="page-width">
        <DemoNotice />
        <header className="page-heading">
          <div className="breadcrumb">Your reading list</div>
          <h1>Saved stories</h1>
          <p>Bookmarks are stored in this browser and are not sent to a server.</p>
        </header>
        <SavedStories />
      </div>
    </main>
  );
}
