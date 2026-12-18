import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import StatusBadge from '../components/common/StatusBadge';
import PriorityBadge from '../components/common/PriorityBadge';
import ComplaintTimeline from '../components/complaints/ComplaintTimeline';
import ComplaintTable from '../components/complaints/ComplaintTable';
import { TRANSITIONS } from '../utils/constants';

describe('badges', () => {
  it('render status and priority text', () => {
    render(<><StatusBadge status="In Progress" /><PriorityBadge priority="Critical" /></>);
    expect(screen.getByText('In Progress')).toBeInTheDocument();
    expect(screen.getByText('Critical')).toBeInTheDocument();
  });
});
describe('ComplaintTimeline', () => {
  it('shows an empty message', () => { render(<ComplaintTimeline history={[]} />); expect(screen.getByText(/No activity yet/)).toBeInTheDocument(); });
  it('renders status changes, remarks and actor', () => {
    render(<ComplaintTimeline history={[{ _id: '1', action: 'status_changed', previousValue: 'Submitted', newValue: 'Under Review', remarks: 'Looking now', performedBy: { name: 'Admin A' }, createdAt: '2026-12-01T10:00:00Z' }]} />);
    expect(screen.getByText('Status changed: Submitted → Under Review')).toBeInTheDocument();
    expect(screen.getByText(/Looking now/)).toBeInTheDocument();
    expect(screen.getByText(/Admin A/)).toBeInTheDocument();
  });
});
describe('ComplaintTable', () => {
  const item = { _id: 'a1', complaintId: 'RIT-1', title: 'Leaking tap', category: { name: 'Water Supply' }, priority: 'High', status: 'Submitted', submittedBy: { name: 'Ravi' }, createdAt: '2026-12-01', updatedAt: '2026-12-02' };
  it('hides admin actions for users and shows them for admins', () => {
    const { rerender } = render(<MemoryRouter><ComplaintTable items={[item]} basePath="/app/complaints" /></MemoryRouter>);
    expect(screen.queryByLabelText(/Change status/)).toBeNull();
    rerender(<MemoryRouter><ComplaintTable items={[item]} admin basePath="/admin/complaints" onAction={() => {}} /></MemoryRouter>);
    expect(screen.getByLabelText(/Change status/)).toBeInTheDocument();
    expect(screen.getByText('Ravi')).toBeInTheDocument();
  });
});
describe('workflow constants', () => { it('closed is terminal and resolved can only close', () => { expect(TRANSITIONS.Closed).toEqual([]); expect(TRANSITIONS.Resolved).toEqual(['Closed']); }); });
