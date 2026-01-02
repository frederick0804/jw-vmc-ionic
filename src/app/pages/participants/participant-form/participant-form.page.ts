import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonButton,
  IonIcon,
  IonInput,
  IonCheckbox,
  IonSelect,
  IonSelectOption,
  IonTextarea,
  IonToggle,
  IonText,
  IonGrid,
  IonRow,
  IonCol
} from '@ionic/angular/standalone';
import { SupabaseService } from 'src/app/core/supabase/supabase.service';

@Component({
  selector: 'app-participant-form',
  templateUrl: './participant-form.page.html',
  styleUrls: ['./participant-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    IonContent,
    IonButton,
    IonIcon,
    IonInput,
    IonCheckbox,
    IonSelect,
    IonSelectOption,
    IonTextarea,
    IonToggle,
    IonText,
    IonGrid,
    IonRow,
    IonCol
  ]
})
export class ParticipantFormPage implements OnInit {
  form!: FormGroup;
  loading = false;
  errorMsg = '';

  assignmentTypes = [
    { id: 'lectura', label: 'Lectura de la Biblia' },
    { id: 'primera', label: 'Primera conversación' },
    { id: 'revisita', label: 'Revisita' },
    { id: 'curso', label: 'Curso bíblico' },
    { id: 'discurso', label: 'Discurso' },
    { id: 'oracion', label: 'Oración' },
    { id: 'presidencia', label: 'Presidencia' }
  ];

  constructor(
    private fb: FormBuilder,
    private sb: SupabaseService,
    private router: Router
  ) {}

  ngOnInit() {
    this.form = this.fb.group({
      first_name: ['', [Validators.required, Validators.minLength(2)]],
      last_name: ['', [Validators.required, Validators.minLength(2)]],
      gender: ['', Validators.required],
      phone: ['', Validators.required],
      is_adult: [true],
      has_notes: [false],
      notes: [''],
      assignment_types: [[], Validators.required]
    });
  }

  get firstNameError() {
    const control = this.form.get('first_name');
    if (control?.hasError('required')) return 'El nombre es requerido';
    if (control?.hasError('minlength')) return 'El nombre debe tener al menos 2 caracteres';
    return '';
  }

  get lastNameError() {
    const control = this.form.get('last_name');
    if (control?.hasError('required')) return 'El apellido es requerido';
    if (control?.hasError('minlength')) return 'El apellido debe tener al menos 2 caracteres';
    return '';
  }

  get genderError() {
    const control = this.form.get('gender');
    return control?.hasError('required') ? 'Selecciona un género' : '';
  }

  get phoneError() {
    const control = this.form.get('phone');
    return control?.hasError('required') ? 'El teléfono es requerido' : '';
  }

  get assignmentTypesError() {
    const control = this.form.get('assignment_types');
    return control?.hasError('required') ? 'Selecciona al menos un tipo de asignación' : '';
  }

  onAssignmentChange(typeId: string, event: any) {
    const checked = event.detail.checked;
    const current = this.form.get('assignment_types')?.value || [];

    if (checked) {
      this.form.patchValue({
        assignment_types: [...current, typeId]
      });
    } else {
      this.form.patchValue({
        assignment_types: current.filter((id: string) => id !== typeId)
      });
    }
  }

  isAssignmentChecked(typeId: string): boolean {
    const current = this.form.get('assignment_types')?.value || [];
    return current.includes(typeId);
  }

  async onSubmit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.errorMsg = '';

    const formValue = this.form.value;

    try {
      // 1. Insertar participante
      const { data: participant, error: participantError } = await this.sb.client
        .from('participants')
        .insert({
          first_name: formValue.first_name,
          last_name: formValue.last_name,
          gender: formValue.gender,
          phone: formValue.phone || null,
          is_minor: !formValue.is_adult,
          notes: formValue.has_notes ? formValue.notes || null : null,
          is_active: true
        })
        .select()
        .single();

      if (participantError) throw participantError;

      // 2. Insertar relaciones de tipos de asignación (si existen)
      if (formValue.assignment_types.length > 0) {
        // Necesitarás crear la tabla de privilegios/asignaciones si aún no existe
        // Por ahora dejamos este placeholder
        console.log('Assignment types to save:', formValue.assignment_types);
      }

      this.router.navigate(['/participants']);
    } catch (error: any) {
      this.errorMsg = error.message || 'Error al guardar el participante';
      this.loading = false;
    }
  }

  onCancel() {
    this.router.navigate(['/participants']);
  }
}
