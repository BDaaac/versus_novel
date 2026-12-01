import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { SessionProvider, useSession } from './lib/session'
const Dashboard = lazy(() => import('./pages/Dashboard'))
const IncidentCard = lazy(() => import('./pages/IncidentCard'))
const Incidents = lazy(() => import('./pages/Incidents'))
const Login = lazy(() => import('./pages/Login'))
const Monitor = lazy(() => import('./pages/Monitor'))
const Graph = lazy(() => import('./pages/Graph'))
const reg = () => import('./pages/Registries')
const ObjectCard = lazy(() => reg().then((m) => ({ default: m.ObjectCard })))
const ObjectsList = lazy(() => reg().then((m) => ({ default: m.ObjectsList })))
const RealitiesList = lazy(() => reg().then((m) => ({ default: m.RealitiesList })))
const RealityCard = lazy(() => reg().then((m) => ({ default: m.RealityCard })))
const StaffCard = lazy(() => reg().then((m) => ({ default: m.StaffCard })))
const StaffList = lazy(() => reg().then((m) => ({ default: m.StaffList })))
const SubjectCard = lazy(() => reg().then((m) => ({ default: m.SubjectCard })))
const SubjectsList = lazy(() => reg().then((m) => ({ default: m.SubjectsList })))
const Tasks = lazy(() => import('./pages/Tasks'))
const svc = () => import('./pages/Service')
const MailPage = lazy(() => svc().then((m) => ({ default: m.MailPage })))
const Masking = lazy(() => svc().then((m) => ({ default: m.Masking })))
const Operations = lazy(() => svc().then((m) => ({ default: m.Operations })))
const Regulations = lazy(() => svc().then((m) => ({ default: m.Regulations })))
const Tech = lazy(() => svc().then((m) => ({ default: m.Tech })))
const Signals = lazy(() => import('./pages/Signals'))

function Loading() {
  return <div className="py-24 text-center font-mono text-xs tracking-widest text-dim">ЗАГРУЗКА…</div>
}

function Gate() {
  const { operator } = useSession()
  if (!operator) return <Suspense fallback={<Loading />}><Login /></Suspense>
  return (
    <Suspense fallback={<Loading />}>
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="monitor" element={<Monitor />} />
        <Route path="signals" element={<Signals />} />
        <Route path="incidents" element={<Incidents />} />
        <Route path="incidents/:id" element={<IncidentCard />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="graph" element={<Graph />} />
        <Route path="staff" element={<StaffList />} />
        <Route path="staff/:id" element={<StaffCard />} />
        <Route path="operations" element={<Operations />} />
        <Route path="masking" element={<Masking />} />
        <Route path="subjects" element={<SubjectsList />} />
        <Route path="subjects/:id" element={<SubjectCard />} />
        <Route path="objects" element={<ObjectsList />} />
        <Route path="objects/:id" element={<ObjectCard />} />
        <Route path="realities" element={<RealitiesList />} />
        <Route path="realities/:code" element={<RealityCard />} />
        <Route path="tech" element={<Tech />} />
        <Route path="mail" element={<MailPage />} />
        <Route path="regulations" element={<Regulations />} />
        <Route path="*" element={<div className="py-16 text-center text-dim">Раздел не найден.</div>} />
      </Route>
    </Routes>
    </Suspense>
  )
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter basename={import.meta.env.BASE_URL.replace(/\/$/, '')}>
        <Gate />
      </BrowserRouter>
    </SessionProvider>
  )
}
