import { Injectable } from '@angular/core';
import { SupabaseService } from '../supabase/supabase.service';

export type Participant = {
  id: string;
  first_name: string;
  last_name: string;
  gender: 'H' | 'M';
  phone: string | null;
  is_active: boolean;
  is_minor: boolean;
  restriction: string | null;
};

export type ParticipantRow = Participant & {
  assignment_types: { id: string; name: string }[];
};

@Injectable({ providedIn: 'root' })
export class ParticipantsService {
  constructor(private sb: SupabaseService) {}

  async listParticipants(): Promise<ParticipantRow[]> {
    // join many-to-many
    const { data, error } = await this.sb.client
      .from('participants')
      .select(`
        id, first_name, last_name, gender, phone, is_active, is_minor, restriction,
        participant_assignment_types (
          assignment_types ( id, name )
        )
      `)
      .order('last_name', { ascending: true })
      .order('first_name', { ascending: true });

    if (error) throw error;

    // Normalizamos el shape para que sea fácil en UI
    return (data ?? []).map((p: any) => ({
      id: p.id,
      first_name: p.first_name,
      last_name: p.last_name,
      gender: p.gender,
      phone: p.phone,
      is_active: p.is_active,
      is_minor: p.is_minor,
      restriction: p.restriction,
      assignment_types: (p.participant_assignment_types ?? [])
        .map((x: any) => x.assignment_types)
        .filter(Boolean),
    }));
  }
}
