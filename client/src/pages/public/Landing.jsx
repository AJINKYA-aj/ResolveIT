import { Link } from 'react-router-dom';
import { BarChart3, Bell, FilePlus2, ShieldCheck, Users, Workflow, CheckCircle2, Clock, MessageSquare } from 'lucide-react';

const features = [
  [FilePlus2, 'Easy submission', 'Report an issue in minutes with category, priority, location and file attachments.'],
  [Workflow, 'Clear workflow', 'Every complaint moves through Submitted, Under Review, Assigned, In Progress, Resolved and Closed.'],
  [MessageSquare, 'Two-way communication', 'Comment directly on a complaint and keep the whole conversation in one place.'],
  [Bell, 'Instant updates', 'In-app notifications tell you whenever status, assignment or comments change.'],
  [BarChart3, 'Analytics for admins', 'Live dashboards, resolution times, trends and CSV exports from real data.'],
  [ShieldCheck, 'Secure by design', 'Role-based access, hardened APIs and private complaint data.'],
];
const steps = [['Submit', 'Describe the problem and attach evidence.'], ['Track', 'Watch status changes on a clear timeline.'], ['Resolve', 'Administrators assign, act and close the loop.']];
const benefits = [[Clock, 'Faster resolution', 'Prioritisation and assignment keep urgent issues moving.'], [Users, 'Accountability', 'Every action is recorded in the complaint history.'], [CheckCircle2, 'Transparency', 'Users always know where their complaint stands.']];

export default function Landing() {
  return (
    <>
      <section className="bg-gradient-to-b from-brand-50 to-gray-50">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">Complaints, <span className="text-brand-600">resolved</span> — not lost.</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg text-gray-600">ResolveIT is a central place to submit issues, follow their progress and talk to the people fixing them. Built for campuses, offices, residential societies and service teams.</p>
          <div className="mt-8 flex justify-center gap-3"><Link to="/register" className="btn-primary px-6 py-3 text-base">Get Started</Link><Link to="/login" className="btn-secondary px-6 py-3 text-base">Log in</Link></div>
        </div>
      </section>
      <section id="features" className="mx-auto max-w-6xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold">Everything you need to manage issues</h2>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([I, t, d]) => <div key={t} className="card p-6"><div className="mb-3 inline-flex rounded-lg bg-brand-50 p-2.5 text-brand-600"><I size={22} /></div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></div>)}
        </div>
      </section>
      <section id="how" className="bg-white py-16"><div className="mx-auto max-w-5xl px-4">
        <h2 className="text-center text-2xl font-bold">How it works</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">{steps.map(([t, d], i) => <div key={t} className="text-center"><div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-brand-600 font-semibold text-white">{i + 1}</div><h3 className="font-semibold">{t}</h3><p className="mt-1 text-sm text-gray-600">{d}</p></div>)}</div>
      </div></section>
      <section className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="text-center text-2xl font-bold">Why teams choose ResolveIT</h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">{benefits.map(([I, t, d]) => <div key={t} className="flex gap-3"><I className="mt-1 shrink-0 text-brand-600" size={22} /><div><h3 className="font-semibold">{t}</h3><p className="text-sm text-gray-600">{d}</p></div></div>)}</div>
        <div className="mt-12 text-center"><Link to="/register" className="btn-primary px-6 py-3 text-base">Create your free account</Link></div>
      </section>
    </>
  );
}
