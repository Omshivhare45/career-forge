import roles from '../../../server/shared/practiceRoles.json' with { type: 'json' };

export const learnerRoles = Object.freeze(roles);

// Administrative access is limited to the existing online placement routes.
export const onlinePlacementRoles = Object.freeze([...roles, 'admin']);
export const isLearner = (role) => roles.includes(role);
