export type Participant = {
  id: string;
  first_name: string;
  last_name: string;
  gender: 'H' | 'M';
  phone: string | null;
  is_active: boolean;
  is_minor: boolean;
  notes: string | null;
};

export type NamedRef = { id: string; name: string };

// Row shape when we want participant with privileges relation
export type ParticipantRowPrivileges = Participant & {
  privileges: NamedRef[];
};

// Row shape when we want participant with assignment types relation
export type ParticipantRowAssignmentTypes = Participant & {
  assignment_types: NamedRef[];
};
