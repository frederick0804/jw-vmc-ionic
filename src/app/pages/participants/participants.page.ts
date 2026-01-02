import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonButtons,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonBadge,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  IonSpinner,
  IonText,
  IonGrid,
  IonRow,
  IonCol,
  IonCheckbox
} from '@ionic/angular/standalone';
import { SupabaseService } from 'src/app/core/supabase/supabase.service';
import { ParticipantRowPrivileges } from 'src/app/core/models/participants';

@Component({
  selector: 'app-participants',
  templateUrl: './participants.page.html',
  styleUrls: ['./participants.page.scss'],
  standalone: true,
  imports: [
  CommonModule,
  IonContent,
  IonGrid,
  IonButtons,
  IonButton,
  IonIcon,
  IonSearchbar,
  IonBadge,
  IonChip,
  IonRefresher,
  IonRefresherContent,
  IonText,
  IonRow,
  IonCol,
  IonSpinner,
]
})
export class ParticipantsPage{
 loading = false;
  errorMsg = '';
  search = '';

  all: ParticipantRowPrivileges[] = [];
  view: ParticipantRowPrivileges[] = [];

  constructor(private sb: SupabaseService, private router: Router) {}

  async ionViewWillEnter() {
    await this.load();
  }

  async load() {
    this.loading = true;
    this.errorMsg = '';

    // Traemos participante + tabla puente + privileges (join anidado)
    const { data, error } = await this.sb.client
      .from('participants')
      .select(`
        id,
        first_name,
        last_name,
        gender,
        phone,
        is_active,
        is_minor,
        notes,
        participant_privileges (
          privileges (
            id,
            name
          )
        )
      `)
      .order('last_name', { ascending: true })
      .order('first_name', { ascending: true });

    if (error) {
      this.errorMsg = error.message;
      this.all = [];
      this.view = [];
      this.loading = false;
      return;
    }

    // Normalizamos: participant_privileges -> privileges[]
    const normalized: ParticipantRowPrivileges[] = (data ?? []).map((row: any) => {
      const privileges =
        (row.participant_privileges ?? [])
          .map((pp: any) => pp.privileges)
          .filter(Boolean) ?? [];

      return { ...row, privileges } as ParticipantRowPrivileges;
    });

    this.all = normalized;
    this.applyFilter();
    this.loading = false;
  }

  onSearchChange(ev: any) {
    this.search = (ev?.detail?.value ?? '').toString();
    this.applyFilter();
  }

  applyFilter() {
    const q = this.search.trim().toLowerCase();
    if (!q) {
      this.view = [...this.all];
      return;
    }

    this.view = this.all.filter((p) => {
      const full = `${p.first_name} ${p.last_name}`.toLowerCase();
      const phone = (p.phone ?? '').toLowerCase();
      const privs = (p.privileges ?? []).map(x => x.name.toLowerCase()).join(' ');
      return full.includes(q) || phone.includes(q) || privs.includes(q);
    });
  }

  async doRefresh(ev: any) {
    await this.load();
    ev?.target?.complete();
  }

  addParticipant() {
    this.router.navigate(['/participants/add']);
  }

}
