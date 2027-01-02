import { lazy, Suspense } from 'react'
import { Routes, Route, BrowserRouter, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/common/Navbar'
import RightSidebar from './components/common/RightSidebar'
import Footer from './components/common/Footer'
import ScrollToTop from './components/common/ScrollToTop'
import SeoHead from './components/common/SeoHead'
import LanguageToggle from './components/common/LanguageToggle'
import ThemeToggle from './components/common/ThemeToggle'
import { LanguageProvider } from './i18n/LanguageContext'
import TucLayout from './components/tuc/Layout'
import UbbLayout from './components/ubb/Layout'

// CORE pages
const Home = lazy(() => import('./pages/Home'))
const News = lazy(() => import('./pages/News'))
const NewsArticle = lazy(() => import('./pages/NewsArticle'))
const CoreLabs = lazy(() => import('./pages/CoreLabs'))
const CoreTab = lazy(() => import('./pages/CoreTab'))
const PaperAnimation = lazy(() => import('./pages/PaperAnimation'))
const CoreWspPost = lazy(() => import('./pages/blog/CoreWsp'))
const Dynamo = lazy(() => import('./pages/Dynamo'))
const LeaderFollowing = lazy(() => import('./pages/LeaderFollowing'))
const HumanAwarenessDetection = lazy(() => import('./pages/HumanAwarenessDetection'))
const VialSort = lazy(() => import('./pages/VialSort'))
const ComputeCluster = lazy(() => import('./pages/ComputeCluster'))
const Publications = lazy(() => import('./pages/Publications'))
const IndustryProjects = lazy(() => import('./pages/tuc/IndustryProjects'))
const MediCar = lazy(() => import('./pages/tuc/industry/MediCar'))
const JoinUs = lazy(() => import('./pages/tuc/JoinUs'))
const Iclr2025 = lazy(() => import('./pages/Iclr2025'))
const Impressum = lazy(() => import('./pages/legal/Impressum'))
const Datenschutz = lazy(() => import('./pages/legal/Datenschutz'))
const UbbHome = lazy(() => import('./pages/ubb/Home'))
const MemberCard = lazy(() => import('./pages/MemberCard'))
const BusinessCardModal = lazy(() => import('./components/team/BusinessCardModal'))

// /tuc/* pages
const TucHome = lazy(() => import('./pages/tuc/Home'))
const TucTeaching = lazy(() => import('./pages/tuc/Teaching'))
const TucAiTeamProjects = lazy(() => import('./pages/tuc/AiTeamProjects'))
const TucTempoProject = lazy(() => import('./pages/tuc/projects/TempoProject'))
const TucLectraProject = lazy(() => import('./pages/tuc/projects/LectraProject'))
const TucFastMileProject = lazy(() => import('./pages/tuc/projects/FastMileProject'))
const TucWrongWayDrivingProject = lazy(() => import('./pages/tuc/projects/WrongWayDrivingProject'))
const TucAI4AIProject = lazy(() => import('./pages/tuc/projects/AI4AIProject'))
const TucVergabepilotProject = lazy(() => import('./pages/tuc/projects/VergabepilotProject'))
const TucWerewolfsProject = lazy(() => import('./pages/tuc/projects/WerewolfsProject'))
const TucNeuroCoreProject = lazy(() => import('./pages/tuc/projects/NeuroCoreProject'))
const TucStrategoProject = lazy(() => import('./pages/tuc/projects/StrategoProject'))
const TucTrafficNetworkProject = lazy(() => import('./pages/tuc/projects/TrafficNetworkProject'))
const TucSelfDrivingProject = lazy(() => import('./pages/tuc/projects/SelfDrivingProject'))

const LoadingFallback = () => (
  <div className="flex items-center justify-center min-h-[50vh]">
    <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
  </div>
)

// Pages built from the /tuc blocks expect that shell's in-flow header. Under the
// floating network Navbar they need their own top room.
const UnderNavbar = ({ children }) => (
  <div className="bg-slate-50 pt-[4.5rem] sm:pt-[5.5rem]">{children}</div>
)

// A <Navigate> that keeps the #section of the old link (/core-labs#autonomous).
function ForwardKeepingHash({ to }) {
  const { hash } = useLocation()
  return <Navigate to={{ pathname: to, hash }} replace />
}

function CoreShell() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <RightSidebar />
      <main className="flex-grow">
        <Suspense fallback={<LoadingFallback />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/core-robotics" element={<CoreLabs />} />
            <Route path="/core-tab" element={<CoreTab />} />
            <Route path="/core-tab/blog/corewsp" element={<CoreWspPost />} />
            <Route path="/paper-animations/:id" element={<PaperAnimation />} />
            {/* CORE Labs was renamed CORE Robotics in 2026-12; old links forward. */}
            <Route path="/core-labs" element={<ForwardKeepingHash to="/core-robotics" />} />
            {/* /demos only repeated the demo cards of /core-robotics; retired 2026-12. */}
            <Route path="/demos" element={<Navigate to="/core-robotics#demonstrations" replace />} />
            <Route path="/network" element={<Home />} />
            <Route path="/network/member/:slug" element={<MemberCard />} />
            <Route path="/publications" element={<Publications />} />
            <Route path="/industry-projects" element={<UnderNavbar><IndustryProjects /></UnderNavbar>} />
            <Route path="/industry-projects/medicar" element={<UnderNavbar><MediCar /></UnderNavbar>} />
            <Route path="/join-us" element={<UnderNavbar><JoinUs /></UnderNavbar>} />
            <Route path="/join-us/tuc" element={<UnderNavbar><JoinUs lab="tuc" /></UnderNavbar>} />
            <Route path="/iclr-2025" element={<Iclr2025 />} />
            <Route path="/impressum" element={<Impressum />} />
            <Route path="/datenschutz" element={<Datenschutz />} />
            <Route path="/news" element={<News />} />
            <Route path="/news/:slug" element={<NewsArticle />} />
            <Route path="/dynamo" element={<Dynamo />} />
            <Route path="/leader-following" element={<LeaderFollowing />} />
            <Route path="/vial-sort" element={<VialSort />} />
            <Route path="/ai-team-projects" element={<TucAiTeamProjects />} />
            <Route path="/ai-team-projects/human-awareness-detection" element={<HumanAwarenessDetection />} />
            <Route path="/ai-team-projects/tempo" element={<TucTempoProject />} />
            <Route path="/ai-team-projects/lectra" element={<TucLectraProject />} />
            <Route path="/ai-team-projects/fastmile" element={<TucFastMileProject />} />
            <Route path="/ai-team-projects/wrong-way-driving-detection" element={<TucWrongWayDrivingProject />} />
            <Route path="/ai-team-projects/ai4ai" element={<TucAI4AIProject />} />
            <Route path="/ai-team-projects/ai4bim" element={<TucAI4AIProject />} />
            <Route path="/ai-team-projects/vergabepilot" element={<TucVergabepilotProject />} />
            <Route path="/ai-team-projects/werewolfs" element={<TucWerewolfsProject />} />
            <Route path="/ai-team-projects/neurocore" element={<TucNeuroCoreProject />} />
            <Route path="/ai-team-projects/stratego" element={<TucStrategoProject />} />
            <Route path="/ai-team-projects/traffic-network" element={<TucTrafficNetworkProject />} />
            <Route path="/ai-team-projects/self-driving" element={<TucSelfDrivingProject />} />
            <Route path="/compute-cluster" element={<ComputeCluster />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

function TucShell() {
  return (
    <TucLayout>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<TucHome />} />
          {/* Industry projects and Join Us moved to the network site; old /tuc URLs forward there. */}
          <Route path="/industry-projects" element={<Navigate to="/industry-projects" replace />} />
          <Route path="/industry-projects/medicar" element={<Navigate to="/industry-projects/medicar" replace />} />
          <Route path="/teaching" element={<TucTeaching />} />
          <Route path="/join-us" element={<Navigate to="/join-us/tuc" replace />} />
          {/* Was a standalone static page at this address until 2026-11. */}
          <Route path="/iclr-2025" element={<Navigate to="/iclr-2025" replace />} />
          <Route path="/seminar" element={<TucTeaching initialSection="seminars" />} />
          <Route path="/theses" element={<TucTeaching initialSection="theses" />} />
        </Routes>
      </Suspense>
    </TucLayout>
  )
}

function UbbShell() {
  return (
    <UbbLayout>
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          <Route path="/" element={<UbbHome />} />
        </Routes>
      </Suspense>
    </UbbLayout>
  )
}

// A business card clicked on the site carries the page it was opened from as
// `background` (components/team/MemberLink). The shells then keep rendering that
// page, and the card opens over it as a modal. Opened from outside, the same
// address has no background and shows the card's own page (pages/MemberCard).
function AppRoutes() {
  const location = useLocation()
  const background = location.state?.background
  return (
    <>
      <Routes location={background ?? location}>
        <Route path="/tuc/*" element={<TucShell />} />
        <Route path="/ubb/*" element={<UbbShell />} />
        <Route path="/*" element={<CoreShell />} />
      </Routes>
      {background && (
        <Suspense fallback={null}>
          <Routes>
            <Route path="/network/member/:slug" element={<BusinessCardModal />} />
          </Routes>
        </Suspense>
      )}
    </>
  )
}

function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <SeoHead />
        <ScrollToTop />
        {/* Site-wide controls, bottom left on every shell. */}
        <div className="fixed bottom-4 left-4 z-[70] flex items-center gap-2">
          <LanguageToggle />
          <ThemeToggle />
        </div>
        <AppRoutes />
      </LanguageProvider>
    </BrowserRouter>
  )
}

export default App
