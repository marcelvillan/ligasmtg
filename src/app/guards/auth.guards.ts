import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { AuthGuardData, createAuthGuard } from 'keycloak-angular';
import Keycloak from 'keycloak-js';

const isAccessAllowed = async (
  route: ActivatedRouteSnapshot,
  state: RouterStateSnapshot,
  authData: AuthGuardData
): Promise<boolean | UrlTree> => {
  const { authenticated, grantedRoles } = authData;
  const router = inject(Router);

  if (!authenticated) {
    const keycloak = inject(Keycloak);
    await keycloak.login({
      idpHint: 'google',
      redirectUri: window.location.origin + state.url
    });
    return false;
  }

  const requiredRole = route.data['role'];
  if (!requiredRole) return true;

  // Ahora 'realmRoles' contendrá el 'admin-liga' que acabas de crear
  const hasRequiredRole = grantedRoles.realmRoles.includes(requiredRole);

  if (hasRequiredRole) {
    return true;
  }

  // Si aún no lo tienes, ahora sí te mandará a /forbidden de forma limpia
  return router.parseUrl('/forbidden');
};

export const canActivateAuth = createAuthGuard<CanActivateFn>(isAccessAllowed);