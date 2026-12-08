import { PermissionCode, RoleCode, SessionUser } from '@/lib/types';

export const ROLE_PERMISSIONS: Record<RoleCode, PermissionCode[]> = {
  super_admin: [
    'crm.leads.read_all', 'crm.leads.read_assigned', 'crm.leads.create', 'crm.leads.update', 'crm.leads.assign', 'crm.leads.export', 'crm.pipeline.manage',
    'visits.read', 'visits.manage', 'visits.complete',
    'students.read_all', 'students.read_assigned', 'students.write', 'students.promote', 'students.medical.read',
    'academics.attendance.write', 'academics.homework.write', 'academics.marks.write', 'academics.timetable.manage',
    'finance.read', 'finance.write', 'finance.collect', 'finance.refund', 'finance.reports',
    'cms.read', 'cms.write', 'cms.publish', 'cms.migration.review',
    'admin.users.manage', 'admin.roles.manage', 'admin.campuses.manage', 'admin.settings.manage', 'admin.audit.read',
    'parent.portal.read', 'parent.requests.write', 'student.portal.read',
  ],
  school_admin: [
    'crm.leads.read_all', 'crm.leads.create', 'crm.leads.update', 'crm.leads.assign', 'crm.leads.export',
    'visits.read', 'visits.manage', 'visits.complete',
    'students.read_all', 'students.write', 'students.promote', 'students.medical.read',
    'academics.attendance.write', 'academics.homework.write', 'academics.marks.write', 'academics.timetable.manage',
    'finance.read', 'finance.write', 'finance.collect', 'finance.reports',
    'cms.read', 'cms.write', 'cms.publish',
    'admin.users.manage', 'admin.settings.manage', 'admin.audit.read',
  ],
  principal: [
    'crm.leads.read_all', 'visits.read',
    'students.read_all', 'students.promote', 'students.medical.read',
    'academics.attendance.write', 'academics.marks.write', 'academics.timetable.manage',
    'finance.read', 'finance.reports',
    'cms.read', 'admin.audit.read',
  ],
  manager: [
    'crm.leads.read_all', 'crm.leads.create', 'crm.leads.update', 'crm.leads.assign', 'crm.leads.export',
    'visits.read', 'visits.manage', 'visits.complete',
    'students.read_all', 'finance.read', 'finance.reports',
  ],
  admissions_manager: [
    'crm.leads.read_all', 'crm.leads.create', 'crm.leads.update', 'crm.leads.assign', 'crm.leads.export', 'crm.pipeline.manage',
    'visits.read', 'visits.manage', 'visits.complete',
    'students.read_all', 'students.write',
  ],
  sales_executive: [
    'crm.leads.read_assigned', 'crm.leads.create', 'crm.leads.update',
    'visits.read', 'visits.manage',
  ],
  counsellor: [
    'crm.leads.read_assigned', 'crm.leads.update',
    'visits.read', 'visits.manage', 'visits.complete',
  ],
  teacher: [
    'students.read_assigned',
    'academics.attendance.write', 'academics.homework.write', 'academics.marks.write',
  ],
  accountant: [
    'students.read_all',
    'finance.read', 'finance.write', 'finance.collect', 'finance.refund', 'finance.reports',
  ],
  parent: [
    'parent.portal.read', 'parent.requests.write',
  ],
  student: [
    'student.portal.read',
  ],
  content_editor: [
    'cms.read', 'cms.write', 'cms.publish', 'cms.migration.review',
  ],
  hr_manager: [
    'admin.users.manage', 'students.read_all',
  ],
};

export function resolvePermissions(roles: RoleCode[]): PermissionCode[] {
  const set = new Set<PermissionCode>();
  for (const r of roles) {
    for (const p of ROLE_PERMISSIONS[r] || []) {
      set.add(p);
    }
  }
  return [...set];
}

export function hasPermission(user: SessionUser | null, perm: PermissionCode): boolean {
  if (!user) return false;
  if (user.roles.includes('super_admin')) return true;
  return user.permissions.includes(perm);
}

export function hasAnyRole(user: SessionUser | null, roles: RoleCode[]): boolean {
  if (!user) return false;
  if (user.roles.includes('super_admin')) return true;
  return user.roles.some((r) => roles.includes(r));
}

export function canAccessCampus(user: SessionUser | null, campusId: string): boolean {
  if (!user) return false;
  if (user.roles.includes('super_admin')) return true;
  return user.campusIds.includes(campusId);
}

export function defaultPortalForRoles(roles: RoleCode[]): string {
  if (roles.includes('super_admin') || roles.includes('school_admin') || roles.includes('content_editor') || roles.includes('hr_manager')) return '/admin';
  if (roles.includes('principal') || roles.includes('manager')) return '/manager';
  if (roles.includes('admissions_manager') || roles.includes('sales_executive') || roles.includes('counsellor')) return '/crm';
  if (roles.includes('accountant')) return '/finance';
  if (roles.includes('teacher')) return '/teacher';
  if (roles.includes('parent')) return '/parent';
  if (roles.includes('student')) return '/student';
  return '/';
}
