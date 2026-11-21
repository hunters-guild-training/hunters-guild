import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';
import { adminGuard } from './guards/admin.guard';
import { LoginComponent } from './components/login/login.component';
import { LayoutComponent } from './components/layout/layout.component';
import { HunterListComponent } from './components/hunters/hunter-list/hunter-list.component';
import { HunterDetailComponent } from './components/hunters/hunter-detail/hunter-detail.component';
import { HunterFormComponent } from './components/hunters/hunter-form/hunter-form.component';
import { QuestListComponent } from './components/quests/quest-list/quest-list.component';
import { AdminComponent } from './components/admin/admin.component';
import {QuestFormComponent} from "./components/quests/quest-form/quest-form.component";

export const routes: Routes = [

  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      {
        path: '',
        redirectTo: 'hunters',
        pathMatch: 'full'
      },
      {
        path: 'hunters',
        component: HunterListComponent
      },
      {
        path: 'hunters/create',
        component: HunterFormComponent
      },
      {
        path: 'hunters/:id',
        component: HunterDetailComponent
      },
      {
        path: 'hunters/edit/:id',
        component: HunterFormComponent
      },
      {
        path: 'quests',
        component: QuestListComponent
      },
    {
        path: 'quests/create',
        component: QuestFormComponent
    },
      {
        path: 'admin',
        component: AdminComponent,
        canActivate: [adminGuard]
      },
        {
            path: 'login',
            component: LoginComponent
        }
    ]
  },
  {
    path: '**',
    redirectTo: 'hunters'
  }
];
