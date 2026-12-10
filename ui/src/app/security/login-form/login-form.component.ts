import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { Title } from '@angular/platform-browser';
import { Router, RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { IconComponent } from '../../shared/icon/icon.component';
import { MessageComponent } from '../../shared/message/message.component';
import { showErrorsAndFocusFirst } from '../../shared/form-utils';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    InputTextModule,
    ButtonModule,
    RouterModule,
    MessageComponent,
    IconComponent
  ],
  templateUrl: './login-form.component.html',
  styleUrl: './login-form.component.css'
})
export class LoginFormComponent implements OnInit {

  msg!: string;

  constructor(
    private auth: AuthService,
    private router: Router,
    private title: Title
  ) { }

  ngOnInit(): void {
    this.title.setTitle('AdotaPet - Login');
  }

  submit(form: NgForm, user: HTMLInputElement, password: HTMLInputElement): void {
    if (form.invalid) {
      showErrorsAndFocusFirst(form, user.closest('form'));
      return;
    }
    this.login(user.value, password.value);
  }

  login(user: string, password: string): void {
    this.msg = '';
    this.auth.login(user, password)
      .then(() => {
        this.router.navigate(['/animais']);
      })
      .catch(() => {
        this.msg = 'Usuário e/ou senha inválida!';
      });
  }
}
