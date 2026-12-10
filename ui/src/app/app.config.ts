import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { ApplicationConfig, importProvidersFrom, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideRouter } from '@angular/router';
import { JwtHelperService, JwtModule } from '@auth0/angular-jwt';
import { definePreset } from '@primeng/themes';
import Aura from '@primeng/themes/aura';
import { ConfirmationService, MessageService } from 'primeng/api';
import { providePrimeNG } from 'primeng/config';
import { environment } from '../environments/environment';
import { routes } from './app.routes';

// Host da API quando ela fica em outro endereço (desenvolvimento: "localhost:8080").
// Em produção apiUrl é relativo ("/api") e não há host a liberar.
const apiHost = environment.apiUrl.startsWith('http') ? new URL(environment.apiUrl).host : null;

// Token expirado não é enviado: a API rejeitaria até as rotas públicas (ex.: cadastro)
export function tokenGetter(): any {
  const token = localStorage.getItem('token');
  return token && !new JwtHelperService().isTokenExpired(token) ? token : null;
}

// Tema Aura ajustado à identidade do AdotaPet, com cores que passam no contraste mínimo
// da WCAG AA (4,5:1 para texto). Os tons padrão do Aura (primário #10b981, laranja #f97316,
// azul #0ea5e9, vermelho #ef4444) ficam entre 2,5:1 e 3,8:1 com texto branco/sobre branco.
const AdotaPetPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: '#f0fdfa', 100: '#ccfbf1', 200: '#99f6e4', 300: '#5eead4', 400: '#2dd4bf',
      500: '#0f766e', 600: '#115e59', 700: '#134e4a', 800: '#134e4a', 900: '#042f2e', 950: '#022c22'
    },
    focusRing: { width: '3px', style: 'solid', color: '#1d4ed8', offset: '2px' }
  },
  components: {
    button: {
      colorScheme: {
        light: {
          root: {
            warn: {
              background: '#c2410c', hoverBackground: '#9a3412', activeBackground: '#7c2d12',
              borderColor: '#c2410c', hoverBorderColor: '#9a3412', activeBorderColor: '#7c2d12',
              color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff'
            },
            info: {
              background: '#1d4ed8', hoverBackground: '#1e40af', activeBackground: '#1e3a8a',
              borderColor: '#1d4ed8', hoverBorderColor: '#1e40af', activeBorderColor: '#1e3a8a',
              color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff'
            },
            danger: {
              background: '#b91c1c', hoverBackground: '#991b1b', activeBackground: '#7f1d1d',
              borderColor: '#b91c1c', hoverBorderColor: '#991b1b', activeBorderColor: '#7f1d1d',
              color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff'
            },
            secondary: {
              background: '#475569', hoverBackground: '#334155', activeBackground: '#1e293b',
              borderColor: '#475569', hoverBorderColor: '#334155', activeBorderColor: '#1e293b',
              color: '#ffffff', hoverColor: '#ffffff', activeColor: '#ffffff'
            }
          },
          outlined: {
            danger: {
              hoverBackground: '#fef2f2', activeBackground: '#fee2e2',
              borderColor: '#b91c1c', color: '#b91c1c'
            }
          }
        }
      }
    }
  }
});

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideHttpClient(
      withInterceptorsFromDi() // Importante para que os interceptores do JwtModule funcionem
    ),
    provideRouter(routes),
    importProvidersFrom(
      JwtModule.forRoot({
        config: {
          tokenGetter: tokenGetter,
          // Em desenvolvimento a API está em outro endereço (localhost:8080) e precisa
          // ser liberada aqui. Em produção ela é chamada pelo caminho relativo /api, no
          // próprio site, e o JwtModule envia o token para o mesmo endereço sem configuração.
          allowedDomains: apiHost ? [apiHost] : [],
          // Rotas públicas: não recebem o cabeçalho Authorization.
          // /usuarios não entra aqui: o GET da gestão de usuários exige o token
          // (o POST do cadastro é público e aceita a requisição com ou sem ele).
          disallowedRoutes: [
            `${environment.apiUrl}/auth/login`,
            `${environment.apiUrl}/auth/logout`
          ]
        }
      })
    ),
    JwtHelperService,
    MessageService,
    ConfirmationService,
    provideAnimationsAsync(),
    providePrimeNG({
      theme: {
        preset: AdotaPetPreset,
        options: {
          // O AdotaPet usa apenas o tema claro
          darkModeSelector: false
        }
      }
    })
  ]
};
