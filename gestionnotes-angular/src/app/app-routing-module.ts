import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// 1. Guards
import { AuthGuard } from './core/guards/auth.guard';
import { RoleGuard } from './core/guards/role.guard';

// 2. Composants partagés (importation pour le routage direct)
import { AccessDeniedComponent } from './shared/access-denied/access-denied.component';
import { ProfileComponent } from './shared/profile/profile.component';


const routes: Routes = [
    // Routes de modules chargées paresseusement
    {
        path: 'student',
        loadChildren: () => import('./student/student.module').then(m => m.StudentModule),
        canActivateChild: [AuthGuard, RoleGuard],
        data: { roles: ['STUDENT', 'ADMIN'] }
    },
    {
        path: 'teacher',
        loadChildren: () => import('./teacher/teacher.module').then(m => m.TeacherModule),
        canActivateChild: [AuthGuard, RoleGuard],
        data: { roles: ['TEACHER', 'ADMIN'] }
    },
    {
        path: 'admin',
        loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
        canLoad: [RoleGuard],
        canActivateChild: [AuthGuard, RoleGuard],
        data: { roles: ['ADMIN'] }
    },
    {
        path: 'auth',
        loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule)
    },

    // 🔸 Routes du SharedModule (CORRECTION : Utilisation de 'component' au lieu de 'loadChildren')
    {
        path: 'access-denied',
        component: AccessDeniedComponent
    },

    // La route 'Mon profil' est centrale et protégée par les guards
    {
        path: 'profile',
        component: ProfileComponent,
        canActivate: [AuthGuard, RoleGuard],
        data : { roles:['STUDENT', 'TEACHER', 'ADMIN'] }
    },

    // Routes de redirection
    { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
    { path: '**', redirectTo: 'auth/login' }
];

@NgModule({
  // CORRECTION : SharedModule supprimé des imports ici.
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}







// import { NgModule } from '@angular/core';
// import { RouterModule, Routes } from '@angular/router';
// import { AuthGuard } from './core/guards/auth.guard';
// import { RoleGuard } from './core/guards/role.guard';
// import { SharedModule } from './shared/shared.module';
//
// const routes: Routes = [
//     {
//         path: 'student',
//         loadChildren: () => import('./student/student.module').then(m => m.StudentModule),
//         canActivateChild: [AuthGuard, RoleGuard],
//         data: { roles: ['STUDENT', 'ADMIN'] }
//     },
//     {
//         path: 'teacher',
//         loadChildren: () => import('./teacher/teacher.module').then(m => m.TeacherModule),
//         canActivateChild: [AuthGuard, RoleGuard],
//         data: { roles: ['TEACHER', 'ADMIN'] }
//     },
//     {
//         path: 'admin',
//         loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
//         canLoad: [RoleGuard],
//         canActivateChild: [AuthGuard, RoleGuard],
//         data: { roles: ['ADMIN'] }
//     },
//     {
//         path: 'auth',
//         loadChildren: () => import('./auth/auth.module').then(m => m.AuthModule)
//     },
//
//     // 🔸 Routes du SharedModule
//     { path: 'access-denied',
//       loadChildren: () => import('./shared/shared.module').then(m => m.SharedModule)
//     },
//
// //     // La route 'Mon profil' est centrale et protégée par le AuthGuard
// //     { path: '/profile',
// //       loadChildren: () => import('./shared/shared.module').then(m => m.SharedModule),
// //       canActivateChild: [AuthGuard, RoleGuard],
// //       data : { roles:['STUDENT', 'TEACHER', 'ADMIN'] }
// //     },
//
//     { path: '', redirectTo: 'auth/login', pathMatch: 'full' },
//     { path: '**', redirectTo: 'auth/login' }
// ];
//
// @NgModule({
//   imports: [RouterModule.forRoot(routes), SharedModule],
//   exports: [RouterModule]
// })
// export class AppRoutingModule {}
//








