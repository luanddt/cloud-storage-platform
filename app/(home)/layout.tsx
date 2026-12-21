import Header from "@/components/shared/header";
import MobileHeader from "@/components/shared/mobile-header";
import Sidebar from "@/components/shared/sidebar";

const HomeLayout = ({ children }: LayoutProps<"/">) => {
  return (
    <div className="flex h-screen">
      <Sidebar />

      <div className="flex flex-1 flex-col">
        <Header />

        <MobileHeader />

        <main className="flex-1 sm:rounded-16 bg-background-secondary p-4 sm:mr-4 sm:mb-4 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
};

export default HomeLayout;
