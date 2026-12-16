export enum EventType {
  // Auth
  USER_REGISTERED = 'user.registered',

  // Organizations
  ORGANIZATION_CREATED = 'organization.created',

  // Members
  MEMBER_INVITED = 'member.invited',
  MEMBER_JOINED = 'member.joined',
  MEMBER_ROLE_UPDATED = 'member.role_updated',
  MEMBER_REMOVED = 'member.removed',

  // Invites
  INVITE_CREATED = 'invite.created',

  // Projects
  PROJECT_CREATED = 'project.created',
  PROJECT_UPDATED = 'project.updated',
  PROJECT_DELETED = 'project.deleted',

  // Tasks
  TASK_CREATED = 'task.created',
  TASK_UPDATED = 'task.updated',
  TASK_DELETED = 'task.deleted',

  // Billing / Subscriptions
  SUBSCRIPTION_CREATED = 'subscription.created',
  SUBSCRIPTION_UPDATED = 'subscription.updated',
  SUBSCRIPTION_CANCELED = 'subscription.canceled',
  INVOICE_PAID = 'invoice.paid',
  INVOICE_FAILED = 'invoice.failed',
}
