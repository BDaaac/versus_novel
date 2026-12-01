import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout'
import { SessionProvider, useSession } from './lib/session'
import Dashboard from './pages/Dashboard'
import IncidentCard from './pages/IncidentCard'
import Incidents from './pages/Incidents'
import Login from './pages/Login'
import Monitor from './pages/Monitor'
import Graph from './pages/Graph'
import { ObjectCard, ObjectsList, RealitiesList, RealityCard, StaffCard, StaffList, SubjectCard, SubjectsList } from './pages/Registries'
import Tasks from './pages/Tasks'
import { MailPage, Masking, Operations, Regulations, Tech } from './pages/Service'
import Signals from './pages/Signals'

function Gate() {
  const { operator } = useSession()
  if (!operator) return <Login />
  return (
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
