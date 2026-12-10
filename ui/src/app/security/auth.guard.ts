import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from './auth.service';

// Protege as rotas: exige login e, opcionalmente, uma permissão declarada
// na propriedade "data" da rota.
export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.isAccessTokenInvalid()) {
    auth.clearAccessToken();
    router.navigate(['/login']);
    return false;
  }

  const permission = route.data?.['permission'];
  if (permission && !auth.hasPermission(permission)) {
    router.navigate(['/animais']);
    return false;
  }

  return true;
};
