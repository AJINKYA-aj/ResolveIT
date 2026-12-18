const STATUSES = ['Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved', 'Closed'];
const PRIORITIES = ['Low', 'Medium', 'High', 'Critical'];
const PRIORITY_RANK = { Low: 1, Medium: 2, High: 3, Critical: 4 };
const TRANSITIONS = {
  Submitted: ['Under Review'],
  'Under Review': ['Assigned'],
  Assigned: ['In Progress'],
  'In Progress': ['Resolved'],
  Resolved: ['Closed'],
  Closed: [],
};
const STATUS_GROUPS = {
  pending: ['Submitted', 'Under Review'],
  active: ['Assigned', 'In Progress'],
  resolved: ['Resolved', 'Closed'],
};
const DEFAULT_CATEGORIES = [
  'Technical Issues', 'Infrastructure', 'Maintenance', 'Electricity', 'Water Supply',
  'Internet', 'Cleanliness', 'Security', 'Administrative Issues', 'Other',
];
module.exports = { STATUSES, PRIORITIES, PRIORITY_RANK, TRANSITIONS, STATUS_GROUPS, DEFAULT_CATEGORIES };
