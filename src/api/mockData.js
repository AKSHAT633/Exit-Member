// src/api/mockData.js

export const users = [
  { id: 'u1', name: 'Alice Employee', email: 'alice@pakka.com', role: 'Employee', password: 'password', managerId: 'u2' },
  { id: 'u2', name: 'Bob Manager', email: 'bob@pakka.com', role: 'Manager', password: 'password' },
  { id: 'u3', name: 'Carol HR', email: 'carol@pakka.com', role: 'HR', password: 'password' },
];

export const exitRequests = [
  {
    id: 'req1',
    employeeId: 'u1',
    employeeName: 'Alice Employee',
    managerId: 'u2',
    managerName: 'Bob Manager',
    reason: 'Pursuing higher studies',
    status: 'Pending',
    submittedAt: '2026-05-10T10:00:00Z',
    lastWorkingDate: '2026-06-10T18:00:00Z',
    tasks: [
      { id: 't1', title: 'Handover documents', assignedTo: 'u1', status: 'Pending' },
      { id: 't2', title: 'Revoke IT Access', assignedTo: 'IT', status: 'Pending' }
    ]
  }
];

export const checklists = [
  { id: 'c1', role: 'IT', task: 'Revoke laptop and access cards' }
];
