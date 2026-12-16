import { Fragment, lazy, Suspense, type ReactNode } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { AppProvider, Splash } from "./lib/app";
import { Layout } from "./components/Layout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

const Donations = lazy(() => import("./pages/Donations"));
const DonationNew = lazy(() => import("./pages/DonationNew"));
const DonationView = lazy(() => import("./pages/DonationView"));
const Expenses = lazy(() => import("./pages/Expenses"));
const ExpenseNew = lazy(() => import("./pages/ExpenseNew"));
const ExpenseView = lazy(() => import("./pages/ExpenseView"));
const Approvals = lazy(() => import("./pages/Approvals"));
const Reports = lazy(() => import("./pages/Reports"));
const Members = lazy(() => import("./pages/Members"));
const More = lazy(() => import("./pages/More"));
const Activity = lazy(() => import("./pages/Activity"));
const ModuleList = lazy(() => import("./pages/ModuleList"));
const ModuleForm = lazy(() => import("./pages/ModuleForm"));
const ModuleView = lazy(() => import("./pages/ModuleView"));
const Ration = lazy(() => import("./pages/Ration"));
const Money = lazy(() => import("./pages/Money"));

/** Remount when the address changes, so one module never shows another's data. */
function PerPage({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  return <Fragment key={pathname}>{children}</Fragment>;
}

export function App() {
  return (
    <AppProvider>
      {({ loading, session }) =>
        loading ? (
          <Splash />
        ) : !session ? (
          <Login />
        ) : (
          <Layout>
            <Suspense fallback={<div className="p-8 text-center text-muted">Loading…</div>}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/donations" element={<Donations />} />
                <Route path="/donations/new" element={<DonationNew />} />
                <Route path="/donations/:id" element={<DonationView />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/expenses/new" element={<ExpenseNew />} />
                <Route path="/expenses/:id" element={<ExpenseView />} />
                <Route path="/approvals" element={<Approvals />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/members" element={<Members />} />
                <Route path="/activity" element={<Activity />} />
                <Route path="/more" element={<More />} />
                <Route path="/money" element={<Money />} />
                <Route path="/ration" element={<Ration />} />
                <Route path="/m/:module" element={<PerPage><ModuleList /></PerPage>} />
                <Route path="/m/:module/new" element={<PerPage><ModuleForm /></PerPage>} />
                <Route path="/m/:module/:id" element={<PerPage><ModuleView /></PerPage>} />
                <Route path="/m/:module/:id/edit" element={<PerPage><ModuleForm /></PerPage>} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Layout>
        )
      }
    </AppProvider>
  );
}
