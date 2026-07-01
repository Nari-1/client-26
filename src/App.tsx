import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { SiteLayout } from "@/components/layout/SiteLayout";
import { AuthProvider } from "@/context/AuthContext";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Talent from "./pages/Talent.tsx";
import Portfolio from "./pages/Portfolio.tsx";
import CaseStudy from "./pages/CaseStudy.tsx";
import Services from "./pages/Services.tsx";
import Payment from "./pages/Payment.tsx";
import Contact from "./pages/Contact.tsx";
import Founder from "./pages/Founder.tsx";
import Achievements from "./pages/Achievements.tsx";
import TalentProfile from "./pages/TalentProfile.tsx";
import AdminLogin from "./pages/admin/AdminLogin.tsx";
import AdminPanel from "./pages/admin/AdminPanel.tsx";
import AdminLogs from "./pages/admin/AdminLogs.tsx";
import InfluencerDashboard from "./pages/influencer/Dashboard.tsx";
import InfluencerBookings from "./pages/influencer/Bookings.tsx";
import ClientDashboard from "./pages/client/Dashboard.tsx";
import InfluencerLogin from "./pages/login/InfluencerLogin.tsx";
import ClientLogin from "./pages/login/ClientLogin.tsx";
import LoginLanding from "./pages/login/LoginLanding.tsx";
import ResetPassword from "./pages/login/ResetPassword.tsx";

import SubscriptionPage from "./pages/Subscription.tsx";
import ClientDetails from "./pages/client/ClientDetails.tsx";
import HiredTeam from "./pages/client/HiredTeam.tsx";


const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            {/* Standalone pages — no site layout */}
            <Route path="/admin" element={<AdminLogin />} />
            <Route path="/admin/panel" element={<AdminPanel />} />
            <Route path="/admin/logs" element={<AdminLogs />} />
            <Route path="/login" element={<LoginLanding />} />
            <Route path="/login/influencer" element={<InfluencerLogin />} />
            <Route path="/login/client" element={<ClientLogin />} />
            <Route path="/reset-password" element={<ResetPassword />} />

            {/* Main site */}
            <Route element={<SiteLayout />}>
              <Route path="/" element={<Index />} />
              <Route path="/talent" element={<Talent />} />
              <Route path="/talent/:id" element={<TalentProfile />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/case-study/:id" element={<CaseStudy />} />
              <Route path="/services" element={<Services />} />
              <Route path="/payment/:talentId" element={<Payment />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/founder" element={<Founder />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/subscription" element={<SubscriptionPage />} />
              <Route path="/influencer/dashboard" element={<InfluencerDashboard />} />
              <Route path="/influencer/bookings" element={<InfluencerBookings />} />
              <Route path="/client/details" element={<ClientDetails />} />
              <Route path="/client/dashboard" element={<ClientDashboard />} />
              <Route path="/client/hired" element={<HiredTeam />} />
              <Route path="*" element={<NotFound />} />

            </Route>
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
