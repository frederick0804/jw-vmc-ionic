export type ParticipantRow = {
  id: string;
  first_name: string;
  last_name: string;
  gender: string;
  phone: string | null;
  is_active: boolean;
  is_minor: boolean;
  notes: string | null;
  privileges?: Privileges[];
};

export type Privileges = {
  id: string;
  name: string;
}
