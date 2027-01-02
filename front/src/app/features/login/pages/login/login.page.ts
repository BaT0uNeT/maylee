import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { IonContent, IonIcon, IonSpinner, NavController, isPlatform } from '@ionic/angular';
import { addIcons } from 'ionicons';
import { checkmarkOutline, downloadOutline, eyeOffOutline, eyeOutline, keyOutline, lockClosedOutline, personOutline } from 'ionicons/icons';
import { Subscription } from 'rxjs';

import { INSTALLER_URL } from '@core/constants/update.constants';
import { AuthService } from '@core/services/auth.service';
import { SheetService } from '@core/services/sheet.service';
import { fadeIn } from '@core/utils/page-fade.utils';
import { PixelDancerComponent } from '../../components/pixel-dancer/pixel-dancer.component';
import { LEAVE_DURATION } from '../../constants/login.constants';
import { LoginError } from '../../model/login.model';
import { InstallSheetComponent } from '../../sheets/install/install-sheet.component';
import { toLoginError } from '../../utils/login-error.utils';

// Connexion et inscription, dans deux onglets du même écran
@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrl: 'login.page.scss',
  imports: [IonContent, IonIcon, IonSpinner, PixelDancerComponent, ReactiveFormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginPage {
  private readonly auth = inject(AuthService);
  private readonly nav = inject(NavController);
  private readonly sheets = inject(SheetService);

  // Navigateur d'un téléphone seulement : ni dans l'APK, ni dans l'appli web déjà installée
  protected readonly canInstall = (isPlatform('android') || isPlatform('ios')) && !isPlatform('hybrid') && !isPlatform('pwa');

  protected readonly registering = signal(false);
  protected readonly passwordVisible = signal(false);
  protected readonly status = signal<'idle' | 'sending' | 'done'>('idle');
  protected readonly error = signal<LoginError | undefined>(undefined);

  private sending?: Subscription;

  protected readonly submitLabel = computed(() => (this.registering() ? 'Créer mon compte' : 'Se connecter'));
  protected readonly errorField = computed(() => this.error()?.field);
  // L'API ne dit pas lequel des deux est faux : ils passent en rouge ensemble
  protected readonly usernameInvalid = computed(() => ['username', 'password'].includes(this.errorField() ?? ''));

  // Le code d'invitation, désactivé, ne bloque pas la connexion
  protected readonly form = inject(NonNullableFormBuilder).group({
    username: ['', [Validators.required, Validators.pattern(/\S/)]],
    password: ['', Validators.required],
    invitationCode: [{ value: '', disabled: true }, [Validators.required, Validators.pattern(/\S/)]],
  });

  constructor() {
    addIcons({ checkmarkOutline, downloadOutline, eyeOffOutline, eyeOutline, keyOutline, lockClosedOutline, personOutline });
    this.form.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => this.error.set(undefined));
  }

  protected install(): void {
    if (isPlatform('ios')) void this.sheets.open(InstallSheetComponent);
    else window.location.href = INSTALLER_URL;
  }

  protected showLogin(): void {
    if (!this.registering()) return;
    this.cancelSending();
    const { password, invitationCode } = this.form.controls;
    this.registering.set(false);
    invitationCode.disable();
    password.setValidators(Validators.required);
    password.updateValueAndValidity();
  }

  protected showRegister(): void {
    if (this.registering()) return;
    this.cancelSending();
    const { password, invitationCode } = this.form.controls;
    this.registering.set(true);
    invitationCode.enable();
    password.setValidators([Validators.required, Validators.minLength(8)]);
    password.updateValueAndValidity();
  }

  protected togglePassword(): void {
    this.passwordVisible.update((visible) => !visible);
  }

  protected submit(): void {
    if (this.form.invalid || this.status() !== 'idle') return;
    const { username, password, invitationCode } = this.form.getRawValue();
    this.error.set(undefined);
    this.status.set('sending');
    const request = this.registering()
      ? this.auth.register({ username, password, invitationCode })
      : this.auth.login({ username, password });
    this.sending = request.subscribe({
      next: () => void this.leave(),
      error: (error: unknown) => {
        this.error.set(toLoginError(error));
        this.status.set('idle');
      },
    });
  }

  private cancelSending(): void {
    if (this.status() !== 'sending') return;
    this.sending?.unsubscribe();
    this.status.set('idle');
  }

  private async leave(): Promise<void> {
    this.status.set('done');
    await new Promise((resolve) => setTimeout(resolve, LEAVE_DURATION));
    await this.nav.navigateRoot('/shopping', { animated: true, animation: fadeIn });
  }
}
